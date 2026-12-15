import { Icon } from './icon.tsx';

interface AccordionProps {
  items: { question: string; answer: string }[];
}

/** Questions with answers. The first one starts open to show how it works. */
export function Accordion({ items }: AccordionProps) {
  return (
    <div className="border-t border-line">
      {items.map(({ question, answer }, index) => (
        <details key={question} open={index === 0} className="group border-b border-line">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 font-semibold [&::-webkit-details-marker]:hidden">
            {question}
            <Icon
              name="keyboard_arrow_down"
              className="size-6 text-primary transition-transform group-open:rotate-180"
            />
          </summary>
          <p className="max-w-3xl pb-5 text-muted">{answer}</p>
        </details>
      ))}
    </div>
  );
}
