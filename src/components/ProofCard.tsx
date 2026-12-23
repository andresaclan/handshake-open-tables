import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronDown,
  FileText,
  History,
  Info,
  Sparkles,
} from 'lucide-react';
import { PROJECT_FIXTURE, STUDENT_FIXTURE } from '../data/fixtures';
import { ProofArtifact } from '../state/selectors';
import { DecisionEvent } from '../types/proof';

interface ProofCardProps {
  artifact: ProofArtifact;
  events: DecisionEvent[];
  previewTab: 'proof' | 'resume';
  onPreviewTabChange: (tab: 'proof' | 'resume') => void;
  onOpenProjectDrawer: () => void;
}

export function ProofCard({
  artifact,
  events,
  previewTab,
  onPreviewTabChange,
  onOpenProjectDrawer,
}: ProofCardProps) {
  const [showAiDetails, setShowAiDetails] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex rounded-xl border border-[#E2E5DF] bg-[#EEF0EC] p-1 text-[13px] font-medium"
          role="tablist"
          aria-label="Compare résumé vs Proof"
        >
          <button
            type="button"
            role="tab"
            aria-selected={previewTab === 'resume'}
            onClick={() => onPreviewTabChange('resume')}
            className={`rounded-[9px] px-3.5 py-1.5 transition-all ${
              previewTab === 'resume'
                ? 'bg-white text-[#202321] shadow-xs'
                : 'text-[#626862] hover:text-[#202321]'
            }`}
          >
            Résumé bullet
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={previewTab === 'proof'}
            onClick={() => onPreviewTabChange('proof')}
            className={`rounded-[9px] px-3.5 py-1.5 transition-all ${
              previewTab === 'proof'
                ? 'bg-white text-[#202321] shadow-xs'
                : 'text-[#626862] hover:text-[#202321]'
            }`}
          >
            Handshake Proof
          </button>
        </div>

        <p className="text-[12.5px] text-[#626862]">
          {previewTab === 'resume'
            ? 'What employers usually see'
            : 'What employers see with Proof attached'}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {previewTab === 'resume' ? (
          <motion.div
            key="resume-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="rounded-[20px] border border-[#E2E5DF] bg-white p-6 sm:p-8"
          >
            <div className="mb-4 flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#626862]">
              <FileText className="h-4 w-4" />
              Traditional résumé line
            </div>

            <div className="rounded-xl border border-dashed border-[#D3D7CE] bg-[#F7F8F5] p-5">
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-[15px] font-semibold text-[#202321]">
                  {PROJECT_FIXTURE.title}
                </p>
                <p className="text-[12.5px] text-[#626862]">
                  {PROJECT_FIXTURE.term}
                </p>
              </div>
              <p className="mb-3 text-[12.5px] text-[#626862]">
                {PROJECT_FIXTURE.course} · {STUDENT_FIXTURE.school}
              </p>
              <ul className="list-disc pl-5 text-[14.5px] leading-relaxed text-[#202321]">
                <li>{STUDENT_FIXTURE.resumeBullet}</li>
              </ul>
            </div>

            <p className="mt-4 text-[13px] text-[#626862]">
              Anyone can generate this sentence in ten seconds. It hides the actual tradeoff, the bug discovery, and how {STUDENT_FIXTURE.name.split(' ')[0]} reasoned under uncertainty.
            </p>
          </motion.div>
        ) : (
          <motion.article
            key="proof-view"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden rounded-[20px] border border-[#D4D8CF] bg-white shadow-[0_8px_30px_rgba(32,35,33,0.06)]"
          >
            {/* Card header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E5DF] bg-[#FBFCFA] px-6 py-5 sm:px-8">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#202321] text-[14px] font-semibold text-[#D3FB52]">
                  {STUDENT_FIXTURE.initials}
                </div>
                <div>
                  <p className="text-[15.5px] font-semibold text-[#202321]">
                    {STUDENT_FIXTURE.name}
                  </p>
                  <p className="text-[12.5px] text-[#626862]">
                    {STUDENT_FIXTURE.school} · {STUDENT_FIXTURE.major} ·{' '}
                    {STUDENT_FIXTURE.graduation}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D3FB52] px-3 py-1 text-[12px] font-semibold text-[#202321]">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#202321] text-[10px] font-bold text-[#D3FB52]">
                  h
                </span>
                Handshake Proof
              </span>
            </div>

            {/* Card body */}
            <div className="space-y-6 px-6 py-6 sm:px-8 sm:py-7">
              <div>
                <h3 className="text-[20px] font-semibold tracking-tight text-[#202321]">
                  Making a product decision with incomplete data
                </h3>
                <p className="mt-1 text-[13px] text-[#626862]">
                  {PROJECT_FIXTURE.title} · {PROJECT_FIXTURE.course}
                </p>
              </div>

              <div className="grid gap-5 border-y border-[#E2E5DF] py-5 sm:grid-cols-2">
                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#626862]">
                    The decision
                  </p>
                  <p className="text-[17px] font-semibold text-[#202321]">
                    {artifact.finalDecisionLabel}
                  </p>
                  {artifact.didChangeDecision && (
                    <p className="mt-1 inline-flex items-center rounded-md bg-[#F3FBD9] px-2 py-0.5 text-[11.5px] font-medium text-[#202321]">
                      Changed from: {artifact.initialDecisionLabel}
                    </p>
                  )}
                  <p className="mt-2 text-[13.5px] leading-relaxed text-[#626862]">
                    {artifact.decisionSummary}
                  </p>
                </div>

                <div>
                  <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#626862]">
                    What changed
                  </p>
                  <p className="text-[13.5px] leading-relaxed text-[#202321]">
                    {artifact.whatChangedSummary}
                  </p>
                  <p className="mt-2 text-[12px] font-medium text-[#19754D] tabular-nums">
                    {artifact.exploredRangeLabel} · Break-even at{' '}
                    {artifact.attendanceAtCommit.crossoverTieAt} valid check-ins
                  </p>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#626862]">
                    How I responded
                  </p>
                  {artifact.usedSampleResponse && (
                    <span className="rounded-full bg-[#EEF0EC] px-2 py-0.5 text-[10.5px] font-medium text-[#626862]">
                      Includes sample demo response
                    </span>
                  )}
                </div>
                <blockquote className="rounded-xl border border-[#E2E5DF] bg-[#F7F8F5] px-4 py-3.5 text-[14.5px] leading-relaxed text-[#202321]">
                  &ldquo;{artifact.responseQuote}&rdquo;
                </blockquote>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {artifact.signals.map((signal) => (
                    <span
                      key={signal}
                      className="rounded-full border border-[#E2E5DF] bg-white px-3 py-1 text-[12px] font-medium text-[#202321]"
                    >
                      {signal}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onOpenProjectDrawer}
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#202321] underline decoration-[#C5CBC0] underline-offset-4 transition-colors hover:decoration-[#202321]"
                >
                  View supporting data
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Footer: AI Disclosure + Trace */}
            <div className="border-t border-[#E2E5DF] bg-[#FBFCFA] px-6 py-3.5 sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px] text-[#626862]">
                <button
                  type="button"
                  onClick={() => setShowAiDetails((v) => !v)}
                  className="inline-flex items-center gap-1.5 font-medium text-[#202321] hover:underline"
                >
                  <Info className="h-3.5 w-3.5 text-[#19754D]" />
                  AI assistance disclosed: {artifact.aiDisclosureLabel}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      showAiDetails ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setShowHistory((v) => !v)}
                  className="inline-flex items-center gap-1.5 font-medium text-[#626862] hover:text-[#202321]"
                >
                  <History className="h-3.5 w-3.5" />
                  Decision log ({events.length})
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      showHistory ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>

              <AnimatePresence>
                {showAiDetails && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 rounded-xl border border-[#E2E5DF] bg-white p-3.5 text-[12.5px] text-[#626862]">
                      <p className="font-medium text-[#202321]">
                        Self-reported AI usage
                      </p>
                      <p className="mt-1">
                        {artifact.aiDisclosureNote ||
                          'No additional note provided.'}
                      </p>
                      <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-[#626862]">
                        <Sparkles className="h-3 w-3 shrink-0" />
                        Handshake does not claim to verify AI detection. This disclosure supports an honest interview conversation.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {showHistory && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <ol className="mt-3 max-h-48 space-y-1.5 overflow-y-auto rounded-xl border border-[#E2E5DF] bg-white p-3.5 text-[12px]">
                      {events.length === 0 ? (
                        <li className="text-[#626862]">No events recorded yet.</li>
                      ) : (
                        events.map((evt, idx) => (
                          <li
                            key={evt.id}
                            className="flex items-start justify-between gap-3 border-b border-[#F1F3EE] pb-1.5 last:border-b-0 last:pb-0"
                          >
                            <div>
                              <span className="mr-2 font-mono text-[10.5px] text-[#626862]">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              <span className="font-medium text-[#202321]">
                                {evt.summary}
                              </span>
                              {evt.detail && (
                                <span className="ml-1.5 text-[#626862]">
                                  — {evt.detail}
                                </span>
                              )}
                            </div>
                          </li>
                        ))
                      )}
                    </ol>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  );
}
