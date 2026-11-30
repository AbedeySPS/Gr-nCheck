import { useId, useState } from 'react';
import { FAQ_ITEMS } from '../../lib/constants';
import Icon from './Icon';

interface FAQEntry {
  question: string;
  answer: string;
}

interface FAQItemProps {
  item: FAQEntry;
  isOpen: boolean;
  onToggle: () => void;
  id: string;
}

function FAQItem({ item, isOpen, onToggle, id }: FAQItemProps) {
  return (
    <div className="border-b border-zinc-200">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={`${id}-panel`}
          id={`${id}-button`}
          className="group flex w-full items-center justify-between gap-4 py-6 text-left md:gap-6"
        >
          <span className="min-w-0 text-lg font-semibold leading-snug text-ink transition-colors group-hover:text-brand md:text-xl">
            {item.question}
          </span>
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,border-color,color] duration-200 ease-snappy ${
              isOpen ? 'rotate-45 border-signal bg-signal text-white' : 'border-zinc-300 text-ink group-hover:border-brand'
            }`}
            aria-hidden="true"
          >
            <Icon name="plus" className="h-5 w-5" strokeWidth={2.75} />
          </span>
        </button>
      </h3>

      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-button`}
        className={`grid transition-[grid-template-rows] duration-200 ease-snappy motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
        aria-hidden={!isOpen}
      >
        <div className="overflow-hidden">
          <p
            className={`max-w-[68ch] pb-7 text-lg leading-relaxed text-zinc-600 transition-opacity duration-200 ease-snappy ${
              isOpen ? 'opacity-100 delay-75' : 'opacity-0 delay-0'
            }`}
          >
            {item.answer}
          </p>
        </div>
      </div>
    </div>
  );
}

interface FAQProps {
  items?: readonly FAQEntry[];
}

export default function FAQ({ items = FAQ_ITEMS }: FAQProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const uid = useId();

  return (
    <div className="border-t border-zinc-200 lg:border-t-0">
      {items.map((item, index) => (
        <FAQItem
          key={item.question}
          id={`${uid}-${index}`}
          item={item}
          isOpen={openIndex === index}
          onToggle={() => setOpenIndex(openIndex === index ? null : index)}
        />
      ))}
    </div>
  );
}
