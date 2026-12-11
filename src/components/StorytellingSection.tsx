import React from 'react';
import { BookOpen } from 'lucide-react';
import { StorytellingNarrative } from '../types/hr';

interface StorytellingSectionProps {
  narrative: StorytellingNarrative;
}

export function StorytellingSection({ narrative }: StorytellingSectionProps) {
  return (
    <section
      aria-labelledby="storytelling-heading"
      className="card-surface rounded-2xl overflow-hidden"
    >
      {/* Warm Cream Story Desk Header */}
      <div className="bg-[#FFF9E2] border-b border-[#EFE3B8] px-5 sm:px-7 py-6">
        <div className="flex items-center gap-2 text-[12px] font-bold text-[#6E6D68]">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#F4C542] text-[#181818]">
            <BookOpen className="h-3.5 w-3.5" />
          </span>
          <span>Executive Story Desk</span>
        </div>
        <h2
          id="storytelling-heading"
          className="mt-2 font-display text-[20px] sm:text-[22px] font-bold tracking-tight text-[#181818]"
        >
          What is happening in our workforce?
        </h2>
        <p className="mt-2.5 text-[15px] sm:text-[16px] font-bold leading-snug text-[#181818] max-w-4xl">
          {narrative.headline}
        </p>

        {/* Key Evidence Strip */}
        {narrative.evidencePoints.length > 0 && (
          <div className="mt-4 pt-4 border-t border-[#EFE3B8] flex flex-wrap items-center gap-x-6 gap-y-2.5 text-[12.5px]">
            {narrative.evidencePoints.map((pt) => (
              <div key={pt.label} className="flex items-center gap-1.5">
                <span className="text-[#6E6D68]">{pt.label}:</span>
                <span className="font-bold text-[#181818] bg-[#FFFFFF] border border-[#EAE0BD] px-2 py-0.5 rounded-md tabular-nums">
                  {pt.value}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Three-Part Narrative Grid separated by hairline dividers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#EBE4D0]">
        <div className="p-5 sm:p-7">
          <div className="text-[12px] font-bold text-[#D9A418]">01 · Context</div>
          <h3 className="mt-1 font-display text-[15.5px] font-bold text-[#181818]">
            What happened?
          </h3>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#44423D]">
            {narrative.context}
          </p>
        </div>

        <div className="p-5 sm:p-7">
          <div className="text-[12px] font-bold text-[#E88438]">02 · Insight</div>
          <h3 className="mt-1 font-display text-[15.5px] font-bold text-[#181818]">
            What patterns are visible in the data?
          </h3>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#44423D]">
            {narrative.insight}
          </p>
        </div>

        <div className="p-5 sm:p-7 bg-[#FFFDF7]">
          <div className="text-[12px] font-bold text-[#5E8C6A]">03 · Action</div>
          <h3 className="mt-1 font-display text-[15.5px] font-bold text-[#181818]">
            What should HR do next?
          </h3>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[#181818] font-medium">
            {narrative.action}
          </p>
        </div>
      </div>
    </section>
  );
}
