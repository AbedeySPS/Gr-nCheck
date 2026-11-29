import { useState } from 'react';
import { FAQ_ITEMS } from '../../lib/constants';

interface FAQItem {
  question: string;
  answer: string;
}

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
  items?: readonly FAQItem[];
}

export default function FAQ({ items = FAQ_ITEMS }: FAQProps) {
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
