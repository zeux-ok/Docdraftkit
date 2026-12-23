import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ToolSeoContent } from '../data/seoContent';

interface GuideAndFaqProps {
  content: ToolSeoContent;
}

export function GuideAndFaq({ content }: GuideAndFaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      aria-label={`${content.shortTitle} Formatting Guide and FAQs`}
      className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-10 space-y-12"
    >
      {/* 250-word Editorial Formatting Guide */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 border-t border-slate-200 pt-10">
        <div className="lg:col-span-8 space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 text-balance">
            {content.guideHeading}
          </h2>
          <div className="space-y-3.5 text-[15px] leading-[1.7] text-slate-700 max-w-[70ch]">
            {content.guideParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4 space-y-3 lg:pt-1">
          <h3 className="text-sm font-semibold text-slate-900 pb-2 border-b border-slate-200">
            {content.guideChecklistTitle}
          </h3>
          <ul className="space-y-3 text-sm leading-relaxed text-slate-700">
            {content.guideChecklist.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-semibold text-indigo-700 mt-0.5 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {/* Collapsible FAQ Accordion */}
      <div className="border-t border-slate-200 pt-10">
        <div className="max-w-3xl">
          <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-5">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {content.faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full min-h-[54px] py-4 flex items-center justify-between gap-4 text-left text-[15px] font-medium text-slate-900 hover:text-indigo-800 transition-colors"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-indigo-700' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-4 pr-8 text-sm leading-relaxed text-slate-600">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
