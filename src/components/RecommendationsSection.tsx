import React from 'react';
import { CheckCircle2, Target } from 'lucide-react';
import { PriorityRecommendation } from '../types/hr';

interface RecommendationsSectionProps {
  recommendations: PriorityRecommendation[];
}

export function RecommendationsSection({ recommendations }: RecommendationsSectionProps) {
  return (
    <section aria-labelledby="recommendations-heading" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="recommendations-heading"
            className="font-display text-[20px] sm:text-[21px] font-bold tracking-tight text-[#181818]"
          >
            Priority HR Retention Recommendations
          </h2>
          <p className="text-[13px] text-[#6E6D68] mt-0.5">
            Evidence-backed action plans and measurable KPIs derived from the active cohort
          </p>
        </div>
        <span className="text-[12.5px] font-semibold text-[#181818] bg-[#FFF4C2] px-3 py-1 rounded-lg tabular-nums">
          {recommendations.length} priority {recommendations.length === 1 ? 'initiative' : 'initiatives'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {recommendations.map((rec) => (
          <article
            key={rec.rank}
            className="card-surface card-surface-interactive rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-[12px]">
                <span className="font-bold text-[#181818] bg-[#FFF4C2] px-2.5 py-1 rounded-lg">
                  {rec.priorityLabel}
                </span>
              </div>

              <h3 className="mt-3 font-display text-[17px] font-bold leading-snug text-[#181818]">
                {rec.title}
              </h3>

              <div className="mt-1 text-[12.5px] text-[#6E6D68]">
                Focus: <span className="font-semibold text-[#181818]">{rec.targetSegment}</span>
              </div>

              {/* Data Evidence */}
              <div className="mt-4 py-3.5 border-y border-[#F1ECDC] text-[13px] leading-relaxed text-[#44423D]">
                <span className="font-bold text-[#181818]">Data signal: </span>
                {rec.dataEvidence}
              </div>

              {/* Suggested Actions */}
              <div className="mt-4">
                <div className="text-[12px] font-bold text-[#6E6D68] mb-2.5">
                  Suggested HR Actions
                </div>
                <ul className="space-y-2.5">
                  {rec.suggestedActions.map((act, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[13px] leading-snug text-[#181818]">
                      <CheckCircle2 className="h-4 w-4 text-[#5E8C6A] shrink-0 mt-0.5" />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Measurable Success KPIs */}
            <div className="mt-5 pt-4 border-t border-[#EBE4D0]">
              <div className="flex items-center gap-1.5 text-[12px] font-bold text-[#181818] mb-2.5">
                <Target className="h-3.5 w-3.5 text-[#D9A418]" />
                <span>Measurable Success KPIs</span>
              </div>
              <div className="space-y-2.5">
                {rec.successKpis.map((kpi, idx) => (
                  <div
                    key={idx}
                    className="bg-[#FFFDF5] border border-[#EFE9D6] rounded-xl px-3.5 py-2.5 text-[12px]"
                  >
                    <div className="font-semibold text-[#181818]">{kpi.metric}</div>
                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 tabular-nums text-[#6E6D68]">
                      <span>
                        Baseline: <strong className="text-[#181818]">{kpi.baseline}</strong>
                      </span>
                      <span>
                        Target: <strong className="text-[#5E8C6A]">{kpi.target}</strong>
                      </span>
                      <span>{kpi.timeline}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
