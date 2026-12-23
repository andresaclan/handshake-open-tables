import { Check, ChevronDown, Circle, FileSpreadsheet, Lock } from 'lucide-react';
import { useState } from 'react';
import { JOB_FIXTURE, PROJECT_FIXTURE } from '../data/fixtures';
import { ProofState } from '../types/proof';

interface ApplicationSidebarProps {
  state: ProofState;
  onOpenProjectDrawer: () => void;
}

export function ApplicationSidebar({
  state,
  onOpenProjectDrawer,
}: ApplicationSidebarProps) {
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const checklist = [
    {
      label: 'Project selected',
      done: true,
    },
    {
      label: 'Make a decision',
      done: Boolean(state.initialRecommendation),
    },
    {
      label: 'Respond to new evidence',
      done: state.evidenceRevealed && Boolean(state.reconsiderMode),
    },
    {
      label: 'Attach to application',
      done: state.isAttached,
    },
  ];

  const cardBody = (
    <div className="space-y-5">
      <div>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#626862]">
          Your application
        </p>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#202321] text-[15px] font-bold text-[#D3FB52]">
            {JOB_FIXTURE.employerMark}
          </div>
          <div>
            <p className="text-[14px] font-semibold text-[#202321]">
              {JOB_FIXTURE.employer}
            </p>
            <p className="text-[13px] font-medium text-[#202321]">
              {JOB_FIXTURE.title}
            </p>
            <p className="mt-0.5 text-[12px] text-[#626862]">
              {JOB_FIXTURE.location}
            </p>
            <p className="text-[12px] text-[#626862]">{JOB_FIXTURE.compensation}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-[#E2E5DF] pt-4">
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#626862]">
          What they&apos;re looking for
        </p>
        <p className="text-[13px] leading-relaxed text-[#202321]">
          &ldquo;{JOB_FIXTURE.requirementQuote}&rdquo;
        </p>
      </div>

      <div className="border-t border-[#E2E5DF] pt-4">
        <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#626862]">
          Your Proof
        </p>
        <ul className="space-y-2">
          {checklist.map((item) => (
            <li
              key={item.label}
              className="flex items-center gap-2.5 text-[13px]"
            >
              {item.done ? (
                <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#D3FB52] text-[#202321]">
                  <Check className="h-3 w-3 stroke-[2.5]" />
                </span>
              ) : (
                <Circle className="h-4.5 w-4.5 text-[#C5CBC0]" />
              )}
              <span
                className={
                  item.done
                    ? 'font-medium text-[#202321]'
                    : 'text-[#626862]'
                }
              >
                {item.label}
              </span>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={onOpenProjectDrawer}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-[#E2E5DF] bg-[#F7F8F5] px-3 py-2 text-[12.5px] font-medium text-[#202321] transition-colors hover:bg-[#EEF0EA]"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-[#626862]" />
          View original project ({PROJECT_FIXTURE.title})
        </button>

        <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-[#626862]">
          <Lock className="h-3 w-3 shrink-0" />
          Only shared if you choose to attach it.
        </p>
      </div>
    </div>
  );

  return (
    <aside className="lg:sticky lg:top-[92px]">
      {/* Mobile collapsible header */}
      <div className="rounded-2xl border border-[#E2E5DF] bg-white lg:hidden">
        <button
          type="button"
          onClick={() => setMobileExpanded((v) => !v)}
          className="flex w-full items-center justify-between px-4 py-3 text-left"
          aria-expanded={mobileExpanded}
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#202321] text-[12px] font-bold text-[#D3FB52]">
              {JOB_FIXTURE.employerMark}
            </span>
            <div>
              <p className="text-[13px] font-semibold text-[#202321]">
                {JOB_FIXTURE.employer} · {JOB_FIXTURE.title}
              </p>
              <p className="text-[11.5px] text-[#626862]">
                {checklist.filter((c) => c.done).length} of {checklist.length} Proof steps done
              </p>
            </div>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-[#626862] transition-transform ${
              mobileExpanded ? 'rotate-180' : ''
            }`}
          />
        </button>
        {mobileExpanded && <div className="border-t border-[#E2E5DF] p-4">{cardBody}</div>}
      </div>

      {/* Desktop persistent card */}
      <div className="hidden rounded-[20px] border border-[#E2E5DF] bg-white p-6 lg:block">
        {cardBody}
      </div>
    </aside>
  );
}
