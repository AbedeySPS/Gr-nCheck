import { useState } from 'react';

interface FAQItem {
  question: string;
  answer: string;
}

const DEFAULT_ITEMS: FAQItem[] = [
  {
    question: 'Wie funktioniert GrünCheck?',
    answer:
      'GrünCheck ist ein kostenloses Vergleichsportal: Sie wählen die gewünschte Kategorie (Solar, Wärmepumpe oder Energieberatung), geben Ihre Postleitzahl ein und erhalten innerhalb kurzer Zeit passende, geprüfte Anbieter aus Ihrer Region.',
  },
  {
    question: 'Was kostet der Vergleich auf GrünCheck?',
    answer:
      'Unser Service ist für Verbraucher vollständig kostenlos und unverbindlich. Sie zahlen nichts für den Vergleich und sind zu nichts verpflichtet. Die Finanzierung erfolgt durch Provisionen der Anbieter, wenn ein Vertrag zustande kommt.',
  },
  {
    question: 'Wie werden die Anbieter auf GrünCheck geprüft?',
    answer:
      'Wir prüfen jeden Anbieter sorgfältig: Gewerbeschein, Fachbetrieb-Zertifizierungen, Bewertungen, Versicherungsschutz und Referenzprojekte. Nur geprüfte Betriebe werden in unserer Datenbank gelistet.',
  },
  {
    question: 'Welche Regionen werden abgedeckt?',
    answer:
      'GrünCheck arbeitet deutschlandweit mit geprüften Fachbetrieben und Energieberatern. Geben Sie einfach Ihre Postleitzahl ein, damit wir passende Anbieter in Ihrer Region finden.',
  },
  {
    question: 'Wie hoch ist die staatliche Förderung für Wärmepumpen?',
    answer:
      'Über das Bundesförderungsprogramm für effiziente Gebäude (BEG) erhalten Sie bis zu 70% der Investitionskosten gefördert. Die genaue Höhe hängt von Ihrer Einkommenssituation, dem Gebäudetyp und der Art der Wärmepumpe ab. Unsere Anbieter beraten Sie kostenfrei.',
  },
  {
    question: 'Lohnt sich eine Solaranlage in Deutschland?',
    answer:
      'Ja — Photovoltaik lohnt sich in vielen Regionen Deutschlands. Entscheidend sind Dachausrichtung, Verschattung, Stromverbrauch und Eigenverbrauchsanteil. Eine typische 10-kWp-Anlage amortisiert sich häufig innerhalb weniger Jahre und liefert danach langfristig günstigen Strom.',
  },
  {
    question: 'Was ist ein individueller Sanierungsfahrplan (iSFP)?',
    answer:
      'Der iSFP ist ein staatlich geförderter Beratungsbericht, der Ihnen Schritt für Schritt zeigt, wie Sie Ihr Gebäude energetisch sanieren können. Die Energieberatung mit iSFP kann über das BAFA mit 50% Zuschuss bis zu den geltenden Höchstbeträgen gefördert werden, wenn sie durch einen Energieeffizienz-Experten aus der dena-Expertenliste erfolgt.',
  },
];

function FAQItem({ item, isOpen, onToggle }: { item: FAQItem; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className="border-b border-zinc-100 last:border-0">
      <button
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-6 py-5 text-left group"
      >
        <span className="text-sm font-semibold text-zinc-800 group-hover:text-zinc-900 transition-colors leading-snug">
          {item.question}
        </span>
        <span
          className={`shrink-0 w-7 h-7 rounded-full border-2 border-zinc-200 flex items-center justify-center transition-all duration-200 ${
            isOpen ? 'bg-emerald-600 border-emerald-600 rotate-45' : 'group-hover:border-zinc-400'
          }`}
          aria-hidden="true"
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke={isOpen ? 'white' : 'currentColor'}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-zinc-400"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
      </button>

      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
        aria-hidden={!isOpen}
      >
        <div className="overflow-hidden">
          <p className={`text-sm text-zinc-500 leading-relaxed pb-5 max-w-[60ch] transition-opacity duration-200 ${isOpen ? 'opacity-100 delay-100' : 'opacity-0 delay-0'}`}>
            {item.answer}
          </p>
        </div>
      </div>
    </div>
  );
}

interface FAQProps {
  items?: FAQItem[];
}

export default function FAQ({ items = DEFAULT_ITEMS }: FAQProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="divide-y-0">
      {items.map((item, index) => (
        <FAQItem
          key={index}
          item={item}
          isOpen={openIndex === index}
          onToggle={() => toggle(index)}
        />
      ))}
    </div>
  );
}
