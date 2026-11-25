import type { Category } from './shared';
export const COLUMNS: Record<Category, Record<string, string>> = {
  photovoltaik: {
    roofType: 'dachtyp',
    roofMaterial: 'dacheindeckung',
    roofDirection: 'ausrichtung',
    roofArea: 'dachflaeche',
    annualConsumption: 'jahresverbrauch',
    storage: 'batteriespeicher',
    electricCar: 'elektroauto',
    installationTime: 'zeitplan',
    ownHome: 'eigenheim',
  },
  waermepumpe: {
    currentHeating: 'aktuelle_heizung',
    houseType: 'hausart',
    buildingYear: 'baujahr',
    heatedArea: 'beheizungsflaeche',
    hotWater: 'warmwasser',
    heatingSystem: 'heizsystem',
    installationTime: 'zeitplan',
    ownHome: 'eigenheim',
  },
  energieberatung: {
    buildingType: 'gebaeudetyp',
    buildingYear: 'baujahr',
    renovationStatus: 'sanierungsstatus',
    consultingGoal: 'beratungsziel',
    subsidyConsulting: 'foerderberatung',
    ownHome: 'eigenheim',
  },
};
