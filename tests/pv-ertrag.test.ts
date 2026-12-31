import { describe, it, expect } from 'vitest';
import { berechnePv, dachFaktor, ertragRegion, istPlz, type PvEingaben } from '../src/lib/pvErtrag';

const basis: PvEingaben = {
  plz: '',
  haushaltKwh: 4000,
  dachart: 'normal',
  richtung: 'sued',
  eAuto: null,
  waermepumpe: false,
  speicher: false,
  kwp: 10,
  strompreis: 0.373,
};
const rechne = (e: Partial<PvEingaben>) => berechnePv({ ...basis, ...e });
const autarkie = (e: Partial<PvEingaben>) => {
  const r = rechne(e);
  return (r.solarKwh / r.verbrauchKwh) * 100;
};

describe('PV-Ertrag', () => {
  it('rechnet Größe × Region × Dach', () => {
    expect(rechne({}).ertragKwh).toBeCloseTo(10250);
    expect(rechne({ richtung: 'ost' }).ertragKwh).toBeCloseTo(8200);
    expect(rechne({ dachart: 'flachdach', richtung: 'nord' }).ertragKwh).toBeCloseTo(9225);
    expect(dachFaktor('steil', 'nord')).toBe(0.4);
  });

  it('kennt die Regionen', () => {
    expect(ertragRegion('90402')).toBeGreaterThan(ertragRegion('24103'));
    expect(ertragRegion('90402') / ertragRegion('24103')).toBeCloseTo(1123 / 983, 2);
    expect(istPlz('90402')).toBe(true);
    for (const falsch of ['00000', '05123', '9040', 'abcde']) expect(istPlz(falsch)).toBe(false);
  });
});

describe('Abgleich mit Studien (Anteil Solarstrom am Verbrauch, ± 6 Punkte)', () => {
  const nah = (ist: number, soll: number) => expect(Math.abs(ist - soll)).toBeLessThanOrEqual(6);

  it('HTW Berlin, 110 Haushalte: 40 % ohne, 70 % mit Speicher', () => {
    nah(autarkie({ kwp: 8.4, haushaltKwh: 4882 }), 40);
    nah(autarkie({ kwp: 8.4, haushaltKwh: 4882, speicher: true }), 70);
  });

  it('HTW Berlin, Simulation 5 kWp und 4.700 kWh: 30 % ohne, 60 % mit Speicher', () => {
    nah(autarkie({ kwp: 5, haushaltKwh: 4700 }), 30);
    nah(autarkie({ kwp: 5, haushaltKwh: 4700, speicher: true }), 60);
  });

  it('Verbraucherzentrale RLP, 10 kWp mit Wärmepumpe: 28 % ohne, 45 % mit Speicher', () => {
    nah(autarkie({ waermepumpe: true }), 28);
    nah(autarkie({ waermepumpe: true, speicher: true }), 45);
  });

  it('HTW Berlin, E-Auto lädt im Mittel etwa zur Hälfte mit Solarstrom', () => {
    const anteile = ([false, true] as const).flatMap((speicher) =>
      (['1-2', '3-4'] as const).map((ladetage) => {
        const auto = rechne({ eAuto: { kmProJahr: 11000, ladetage }, speicher }).eAuto!;
        return (auto.solarKwh / auto.verbrauchKwh) * 100;
      })
    );
    nah(anteile.reduce((a, b) => a + b, 0) / anteile.length, 48);
  });
});

describe('Plausibilität', () => {
  it('jede Kilowattstunde wird genau einmal gezählt', () => {
    const r = rechne({ eAuto: { kmProJahr: 15000, ladetage: '3-4' }, waermepumpe: true });
    expect(r.solarKwh + r.einspeisungKwh).toBeCloseTo(r.ertragKwh, 3);
    expect(r.ersparnis).toBeCloseTo(r.haushalt.ersparnis + r.eAuto!.ersparnis + r.waermepumpe!.ersparnis);
  });

  it('deckt nie den ganzen Verbrauch und wächst mit Speicher, Größe und Ladetagen', () => {
    for (const haushaltKwh of [500, 1800, 4500, 20000]) {
      for (const kwp of [6, 15]) {
        const ohne = autarkie({ haushaltKwh, kwp });
        const mit = autarkie({ haushaltKwh, kwp, speicher: true });
        expect(mit).toBeGreaterThan(ohne);
        expect(mit).toBeLessThan(95);
      }
    }
    const auto = (ladetage: '1-2' | '3-4') => rechne({ eAuto: { kmProJahr: 10000, ladetage } }).eAuto!.solarKwh;
    expect(auto('3-4')).toBeGreaterThan(auto('1-2'));
    expect(rechne({ kwp: 15 }).ersparnis).toBeGreaterThan(rechne({ kwp: 6 }).ersparnis);
  });
});
