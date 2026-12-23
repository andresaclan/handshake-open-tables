import { useEffect, useMemo, useReducer, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Lightbulb,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  AI_USAGE_OPTIONS,
  INITIAL_METRICS,
  JOB_FIXTURE,
  PROJECT_FIXTURE,
  SCENARIO_FIXTURE,
  STUDENT_FIXTURE,
} from './data/fixtures';
import {
  getOptionLabel,
  loadPersistedState,
  proofReducer,
  savePersistedState,
} from './state/proofReducer';
import { computeAttendance, selectProofArtifact } from './state/selectors';
import { Navbar } from './components/Navbar';
import { ComparisonChart } from './components/ComparisonChart';
import { ApplicationSidebar } from './components/ApplicationSidebar';
import { ProjectDrawer } from './components/ProjectDrawer';
import { ProofCard } from './components/ProofCard';

const STEPS = [
  { id: 1 as const, code: '01', label: 'Decide' },
  { id: 2 as const, code: '02', label: 'Reconsider' },
  { id: 3 as const, code: '03', label: 'Share' },
];

export default function App() {
  const [state, dispatch] = useReducer(proofReducer, undefined, loadPersistedState);
  const [projectDrawerOpen, setProjectDrawerOpen] = useState(false);

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  const attendance = useMemo(
    () => computeAttendance(state.recoveredRecords),
    [state.recoveredRecords],
  );
  const artifact = useMemo(() => selectProofArtifact(state), [state]);

  const canContinueStep1 = Boolean(state.initialRecommendation);
  const canContinueStep2 = Boolean(state.reconsiderMode);

  const sliderProgress =
    (state.recoveredRecords / SCENARIO_FIXTURE.newEvidence.maxMissingRecords) * 100;
  const thresholdMarkerPercent =
    (attendance.crossoverTieAt / SCENARIO_FIXTURE.newEvidence.maxMissingRecords) * 100;

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#202321]">
      <Navbar onReset={() => dispatch({ type: 'RESET' })} />

      <main className="mx-auto max-w-[1160px] px-4 py-6 sm:px-6 sm:py-8">
        {/* Back link & Step Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <button
              type="button"
              onClick={() => {
                if (state.isAttached) {
                  dispatch({ type: 'EDIT_RESPONSE' });
                } else if (state.step > 1) {
                  dispatch({ type: 'SET_STEP', step: (state.step - 1) as 1 | 2 });
                }
              }}
              className="mb-3 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#626862] transition-colors hover:text-[#202321]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {state.step > 1 && !state.isAttached
                ? `Back to Step ${state.step - 1}`
                : 'Back to application'}
            </button>
            <h1 className="text-[30px] font-semibold tracking-[-0.025em] text-[#202321] sm:text-[36px] sm:leading-[1.12]">
              {state.isAttached ? 'Proof attached to your application' : 'Show how you think'}
            </h1>
            <p className="mt-1.5 text-[15px] text-[#626862]">
              {state.isAttached
                ? `${JOB_FIXTURE.employer} can now inspect your reasoning alongside your résumé.`
                : 'Give employers a reason to look beyond your résumé.'}
            </p>
          </div>

          {!state.isAttached && (
            <nav
              aria-label="Progress"
              className="flex items-center gap-1.5 sm:gap-2"
            >
              {STEPS.map((item, idx) => {
                const isActive = state.step === item.id;
                const isComplete = state.step > item.id;
                const canJump =
                  item.id === 1 ||
                  (item.id === 2 && state.evidenceRevealed) ||
                  (item.id === 3 && state.evidenceRevealed && Boolean(state.reconsiderMode));

                return (
                  <div key={item.id} className="flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      disabled={!canJump}
                      onClick={() => {
                        if (canJump) dispatch({ type: 'SET_STEP', step: item.id });
                      }}
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-medium transition-all ${
                        isActive
                          ? 'border-[#202321] bg-[#202321] text-white'
                          : isComplete
                            ? 'border-[#B9DC45] bg-[#F3FBD9] text-[#202321]'
                            : 'border-[#E2E5DF] bg-white text-[#626862]'
                      } ${canJump ? 'cursor-pointer' : 'cursor-default opacity-75'}`}
                    >
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          isActive
                            ? 'text-[#D3FB52]'
                            : isComplete
                              ? 'text-[#19754D]'
                              : 'text-[#626862]'
                        }`}
                      >
                        {isComplete ? '✓' : item.code}
                      </span>
                      <span>{item.label}</span>
                    </button>
                    {idx < STEPS.length - 1 && (
                      <span className="h-[1px] w-4 bg-[#D4D8CF]" aria-hidden="true" />
                    )}
                  </div>
                );
              })}
            </nav>
          )}
        </div>

        {/* 70 / 30 Workspace Split */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
          {/* Main Workspace */}
          <div>
            <AnimatePresence mode="wait">
              {state.isAttached ? (
                <motion.section
                  key="attached-summary"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="space-y-6 rounded-[20px] border border-[#E2E5DF] bg-white p-6 sm:p-8"
                >
                  <div className="flex items-start gap-4 rounded-2xl border border-[#B9DC45] bg-[#F3FBD9] p-5">
                    <motion.div
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#202321] text-[#D3FB52]"
                    >
                      <CheckCircle2 className="h-6 w-6" />
                    </motion.div>
                    <div>
                      <h2 className="text-[18px] font-semibold text-[#202321]">
                        Ready to submit to {JOB_FIXTURE.employer}
                      </h2>
                      <p className="mt-1 text-[14px] text-[#434943]">
                        Your <strong>{PROJECT_FIXTURE.title}</strong> Proof card is attached alongside your résumé for <strong>{JOB_FIXTURE.title}</strong>.
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#626862]">
                      Attached materials
                    </p>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between rounded-xl border border-[#E2E5DF] bg-[#FBFCFA] px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF0EC] text-[#626862]">
                            <FileText className="h-4.5 w-4.5" />
                          </span>
                          <div>
                            <p className="text-[14px] font-semibold text-[#202321]">
                              Jordan_Davis_Resume_2026.pdf
                            </p>
                            <p className="text-[12px] text-[#626862]">
                              Standard application résumé
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full bg-[#EEF0EC] px-2.5 py-1 text-[11.5px] font-medium text-[#626862]">
                          Included
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-[#B9DC45] bg-[#F3FBD9]/60 px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#202321] text-[13px] font-bold text-[#D3FB52]">
                            h
                          </span>
                          <div>
                            <p className="text-[14px] font-semibold text-[#202321]">
                              Handshake Proof · {PROJECT_FIXTURE.title}
                            </p>
                            <p className="text-[12px] text-[#434943]">
                              Decision: {artifact.finalDecisionLabel}
                              {artifact.didChangeDecision
                                ? ` (changed from ${artifact.initialDecisionLabel})`
                                : ''}{' '}
                              · AI disclosed
                            </p>
                          </div>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#D3FB52] px-2.5 py-1 text-[11.5px] font-semibold text-[#202321]">
                          <Check className="h-3 w-3 stroke-[2.5]" />
                          Attached
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#E2E5DF] bg-[#F7F8F5] p-4 text-[13px] text-[#626862]">
                    <p className="font-medium text-[#202321]">
                      Want to explore a different decision path?
                    </p>
                    <p className="mt-0.5">
                      You can return to Step 2 to edit your reasoning, or reset the entire scenario from the beginning.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E5DF] pt-5">
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'RESET' })}
                      className="inline-flex items-center gap-2 rounded-[11px] border border-[#E2E5DF] bg-white px-4 py-2.5 text-[14px] font-medium text-[#202321] transition-colors hover:bg-[#F7F8F5]"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Try again
                    </button>

                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'EDIT_RESPONSE' })}
                      className="inline-flex items-center gap-2 rounded-[11px] bg-[#202321] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#313632]"
                    >
                      Edit Proof
                    </button>
                  </div>
                </motion.section>
              ) : state.step === 1 ? (
                <motion.section
                  key="step-1"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6 rounded-[20px] border border-[#E2E5DF] bg-white p-6 sm:p-8"
                >
                  {/* Project context header */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="mb-1.5 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#626862]">
                        <span>Your project</span>
                        <span className="h-1 w-1 rounded-full bg-[#C5CBC0]" />
                        <span className="text-[#19754D]">{PROJECT_FIXTURE.course}</span>
                      </div>
                      <h2 className="text-[22px] font-semibold tracking-tight text-[#202321] sm:text-[24px]">
                        {SCENARIO_FIXTURE.headline}
                      </h2>
                      <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#626862]">
                        {SCENARIO_FIXTURE.subheadline}
                      </p>
                      <p className="mt-1 text-[13px] font-medium text-[#202321]">
                        {SCENARIO_FIXTURE.objective}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setProjectDrawerOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E5DF] bg-[#F7F8F5] px-3 py-1.5 text-[12px] font-medium text-[#202321] transition-colors hover:bg-[#EEF0EA]"
                    >
                      <FileSpreadsheet className="h-3.5 w-3.5 text-[#19754D]" />
                      {PROJECT_FIXTURE.artifactName}
                    </button>
                  </div>

                  {/* Interactive Comparison Chart */}
                  <ComparisonChart
                    viewMode={state.viewMode}
                    onViewModeChange={(viewMode) =>
                      dispatch({ type: 'SET_VIEW_MODE', viewMode })
                    }
                    citedMetricIds={state.citedMetricIds}
                    onToggleMetric={(metricId, label) =>
                      dispatch({ type: 'TOGGLE_CITED_METRIC', metricId, label })
                    }
                    computation={attendance}
                    showAdjusted={false}
                    interactiveMetrics
                  />

                  {/* Recommendation Picker */}
                  <div>
                    <h3 className="mb-3 text-[15px] font-semibold text-[#202321]">
                      What would you recommend?
                    </h3>
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      {SCENARIO_FIXTURE.options.map((opt) => {
                        const selected = state.initialRecommendation === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              dispatch({
                                type: 'SELECT_INITIAL_RECOMMENDATION',
                                recommendation: opt.id,
                              })
                            }
                            aria-pressed={selected}
                            className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#202321] ${
                              selected
                                ? 'border-[#202321] bg-[#F3FBD9]'
                                : 'border-[#E2E5DF] bg-white hover:border-[#BFC5BB]'
                            }`}
                          >
                            <div className="mb-2 flex items-center justify-between">
                              <span
                                className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                                  selected
                                    ? 'border-[#202321] bg-[#202321] text-[#D3FB52]'
                                    : 'border-[#C5CBC0] bg-white'
                                }`}
                              >
                                {selected && <Check className="h-3 w-3 stroke-[3]" />}
                              </span>
                            </div>
                            <p className="text-[14px] font-semibold text-[#202321]">
                              {opt.label}
                            </p>
                            <p className="mt-1 text-[12.5px] leading-snug text-[#626862]">
                              {opt.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Cited Evidence Chips */}
                    {state.citedMetricIds.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="text-[12px] font-medium text-[#626862]">
                          Cited evidence:
                        </span>
                        {state.citedMetricIds.map((id) => {
                          const metric = INITIAL_METRICS.find((m) => m.id === id);
                          return (
                            <span
                              key={id}
                              className="inline-flex items-center gap-1 rounded-full border border-[#B9DC45] bg-[#F3FBD9] px-2.5 py-0.5 text-[12px] font-medium text-[#202321]"
                            >
                              {metric?.shortLabel ?? id}
                              {metric && (
                                <span className="text-[#626862]">
                                  ({metric.deltaLabel})
                                </span>
                              )}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Optional sentence in own words */}
                  <div>
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="initial-reasoning"
                        className="text-[13.5px] font-semibold text-[#202321]"
                      >
                        Why? <span className="font-normal text-[#626862]">(Optional)</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          if (!state.initialRecommendation) {
                            dispatch({
                              type: 'SELECT_INITIAL_RECOMMENDATION',
                              recommendation: 'hold',
                            });
                          }
                          if (!state.citedMetricIds.includes('rsvps')) {
                            dispatch({
                              type: 'TOGGLE_CITED_METRIC',
                              metricId: 'rsvps',
                              label: 'RSVPs',
                            });
                          }
                          if (!state.citedMetricIds.includes('attendees')) {
                            dispatch({
                              type: 'TOGGLE_CITED_METRIC',
                              metricId: 'attendees',
                              label: 'Attendees',
                            });
                          }
                          dispatch({
                            type: 'SET_INITIAL_REASONING',
                            text: SCENARIO_FIXTURE.sampleResponses.initialReasoning,
                            isSample: true,
                          });
                        }}
                        className="inline-flex items-center gap-1 text-[12px] font-medium text-[#19754D] hover:underline"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Use sample response
                      </button>
                    </div>
                    <textarea
                      id="initial-reasoning"
                      rows={2}
                      value={state.initialReasoning}
                      onChange={(e) =>
                        dispatch({
                          type: 'SET_INITIAL_REASONING',
                          text: e.target.value,
                          isSample: false,
                        })
                      }
                      placeholder="Write one sentence explaining your tradeoff..."
                      className="w-full rounded-xl border border-[#E2E5DF] bg-[#FBFCFA] px-3.5 py-2.5 text-[14px] text-[#202321] placeholder:text-[#8E948E] focus:border-[#202321] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D3FB52]/60"
                    />
                    {state.usedInitialSample && (
                      <p className="mt-1 text-[11.5px] text-[#626862]">
                        Sample demo text loaded — edit freely to try your own words.
                      </p>
                    )}
                  </div>

                  {/* Step 1 Footer CTA */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E5DF] pt-5">
                    <p className="text-[12.5px] text-[#626862]">
                      {canContinueStep1
                        ? `Committed to: ${getOptionLabel(state.initialRecommendation)}`
                        : 'Select a recommendation to continue.'}
                    </p>
                    <button
                      type="button"
                      disabled={!canContinueStep1}
                      onClick={() => dispatch({ type: 'REVEAL_NEW_EVIDENCE' })}
                      className="inline-flex items-center gap-2 rounded-[11px] bg-[#D3FB52] px-5 py-2.5 text-[14px] font-semibold text-[#202321] transition-all hover:bg-[#C6F042] disabled:cursor-not-allowed disabled:bg-[#EAECE7] disabled:text-[#8E948E]"
                    >
                      Continue
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.section>
              ) : state.step === 2 ? (
                <motion.section
                  key="step-2"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-6 rounded-[20px] border border-[#E2E5DF] bg-white p-6 sm:p-8"
                >
                  {/* New Information From Engineering Reveal */}
                  <motion.div
                    initial={{ opacity: 0, y: -12, scale: 0.99 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 24 }}
                    className="rounded-2xl border border-[#E7C2B9] bg-[#FCEEEB] p-5"
                    role="alert"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#B94A38] text-white">
                        <AlertCircle className="h-4.5 w-4.5" />
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#B94A38]">
                            {SCENARIO_FIXTURE.newEvidence.source}
                          </span>
                          <span className="text-[11px] text-[#8A473C]">
                            · {SCENARIO_FIXTURE.newEvidence.timestamp}
                          </span>
                        </div>
                        <h2 className="mt-0.5 text-[18px] font-semibold text-[#202321]">
                          {SCENARIO_FIXTURE.newEvidence.title}
                        </h2>
                        <p className="mt-1 text-[14px] leading-relaxed text-[#4E312B]">
                          {SCENARIO_FIXTURE.newEvidence.body}
                        </p>
                      </div>
                    </div>
                  </motion.div>

                  {/* Interactive Threshold Slider */}
                  <div className="rounded-2xl border border-[#E2E5DF] bg-[#FBFCFA] p-5">
                    <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <label
                          htmlFor="recovered-slider"
                          className="text-[15px] font-semibold text-[#202321]"
                        >
                          How many missing check-ins were real attendees?
                        </label>
                        <p className="mt-0.5 text-[12.5px] text-[#626862]">
                          Drag to test your assumption and watch attendance update live.
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-[12.5px] font-semibold tabular-nums ${
                          attendance.outcome === 'one_tap_ahead'
                            ? 'bg-[#EAF5EF] text-[#19754D]'
                            : attendance.outcome === 'tie'
                              ? 'bg-[#F3FBD9] text-[#202321]'
                              : 'bg-[#EEF0EC] text-[#202321]'
                        }`}
                      >
                        {attendance.outcomeLabel}
                      </span>
                    </div>

                    {/* Slider track with subtle break-even marker */}
                    <div className="relative pt-4 pb-2">
                      <div
                        className="pointer-events-none absolute top-0 flex -translate-x-1/2 flex-col items-center"
                        style={{ left: `${thresholdMarkerPercent}%` }}
                      >
                        <span className="rounded bg-[#202321] px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                          Tie: {attendance.crossoverTieAt}
                        </span>
                        <span className="mt-0.5 h-3 w-[1.5px] border-l border-dashed border-[#202321]" />
                      </div>

                      <div className="relative flex items-center">
                        <div className="pointer-events-none absolute inset-x-0 h-2 overflow-hidden rounded-full bg-[#E2E5DF]">
                          <div
                            className="h-full rounded-full transition-all duration-75"
                            style={{
                              width: `${sliderProgress}%`,
                              backgroundColor:
                                attendance.outcome === 'one_tap_ahead'
                                  ? '#19754D'
                                  : '#D3FB52',
                            }}
                          />
                        </div>
                        <input
                          id="recovered-slider"
                          type="range"
                          min={0}
                          max={SCENARIO_FIXTURE.newEvidence.maxMissingRecords}
                          step={1}
                          value={state.recoveredRecords}
                          onChange={(e) =>
                            dispatch({
                              type: 'SET_RECOVERED_RECORDS',
                              value: Number(e.target.value),
                            })
                          }
                          className="proof-slider relative z-10"
                          aria-valuetext={`${state.recoveredRecords} recovered check-ins, ${attendance.oneTapAdjustedAttendees} adjusted attendees versus 210 in current flow`}
                        />
                      </div>

                      <div className="mt-2 flex items-center justify-between text-[12px] font-medium text-[#626862] tabular-nums">
                        <span>0 recovered</span>
                        <span className="rounded-md bg-[#202321] px-2.5 py-0.5 text-[13px] font-semibold text-[#D3FB52]">
                          {state.recoveredRecords} recovered
                        </span>
                        <span>36 max</span>
                      </div>
                    </div>

                    {/* Live math readout */}
                    <div className="mt-4 grid grid-cols-3 gap-2.5 rounded-xl border border-[#E2E5DF] bg-white p-3.5 text-center tabular-nums">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#626862]">
                          Current flow
                        </p>
                        <p className="mt-0.5 text-[20px] font-semibold text-[#202321]">
                          {attendance.currentAttendees}
                        </p>
                      </div>
                      <div className="border-x border-[#E2E5DF] px-2">
                        <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#626862]">
                          Recorded + recovered
                        </p>
                        <p className="mt-0.5 text-[15px] font-semibold text-[#626862] sm:text-[17px]">
                          189 <span className="text-[#19754D]">+{state.recoveredRecords}</span>
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#626862]">
                          Adjusted one-tap
                        </p>
                        <p
                          className={`mt-0.5 text-[20px] font-semibold ${
                            attendance.outcome === 'one_tap_ahead'
                              ? 'text-[#19754D]'
                              : 'text-[#202321]'
                          }`}
                        >
                          {attendance.oneTapAdjustedAttendees}
                        </p>
                      </div>
                    </div>

                    {/* Threshold Insight Discovery */}
                    <AnimatePresence>
                      {state.discoveredThreshold && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-3.5 flex items-start gap-2.5 rounded-xl border border-[#B9DC45] bg-[#F3FBD9] px-3.5 py-2.5 text-[13px] text-[#202321]"
                        >
                          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#19754D]" />
                          <p>
                            <strong>Key threshold discovered:</strong> One-tap RSVP pulls ahead if at least{' '}
                            <strong>{attendance.crossoverAheadAt} of the 36</strong> missing check-ins are valid.
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Updated Live Comparison Chart */}
                  <ComparisonChart
                    viewMode={state.viewMode}
                    onViewModeChange={(viewMode) =>
                      dispatch({ type: 'SET_VIEW_MODE', viewMode })
                    }
                    citedMetricIds={state.citedMetricIds}
                    onToggleMetric={(metricId, label) =>
                      dispatch({ type: 'TOGGLE_CITED_METRIC', metricId, label })
                    }
                    computation={attendance}
                    showAdjusted
                    interactiveMetrics={false}
                  />

                  {/* Keep / Change Decision */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-[15px] font-semibold text-[#202321]">
                        What would you do now?
                      </h3>
                      <p className="text-[12.5px] text-[#626862]">
                        Original call:{' '}
                        <strong className="text-[#202321]">
                          {getOptionLabel(state.initialRecommendation)}
                        </strong>
                      </p>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({ type: 'SET_RECONSIDER_MODE', mode: 'keep' })
                        }
                        aria-pressed={state.reconsiderMode === 'keep'}
                        className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
                          state.reconsiderMode === 'keep'
                            ? 'border-[#202321] bg-[#F3FBD9]'
                            : 'border-[#E2E5DF] bg-white hover:border-[#BFC5BB]'
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            state.reconsiderMode === 'keep'
                              ? 'border-[#202321] bg-[#202321] text-[#D3FB52]'
                              : 'border-[#C5CBC0]'
                          }`}
                        >
                          {state.reconsiderMode === 'keep' && (
                            <Check className="h-3 w-3 stroke-[3]" />
                          )}
                        </span>
                        <div>
                          <p className="text-[14px] font-semibold text-[#202321]">
                            Keep my recommendation
                          </p>
                          <p className="text-[12px] text-[#626862]">
                            Stick with &ldquo;{getOptionLabel(state.initialRecommendation)}&rdquo;
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          dispatch({ type: 'SET_RECONSIDER_MODE', mode: 'change' })
                        }
                        aria-pressed={state.reconsiderMode === 'change'}
                        className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${
                          state.reconsiderMode === 'change'
                            ? 'border-[#202321] bg-[#F3FBD9]'
                            : 'border-[#E2E5DF] bg-white hover:border-[#BFC5BB]'
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            state.reconsiderMode === 'change'
                              ? 'border-[#202321] bg-[#202321] text-[#D3FB52]'
                              : 'border-[#C5CBC0]'
                          }`}
                        >
                          {state.reconsiderMode === 'change' && (
                            <Check className="h-3 w-3 stroke-[3]" />
                          )}
                        </span>
                        <div>
                          <p className="text-[14px] font-semibold text-[#202321]">
                            Change my recommendation
                          </p>
                          <p className="text-[12px] text-[#626862]">
                            Pick a new call while keeping history
                          </p>
                        </div>
                      </button>
                    </div>

                    {state.reconsiderMode === 'change' && (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {SCENARIO_FIXTURE.options
                          .filter((o) => o.id !== state.initialRecommendation)
                          .map((opt) => {
                            const selected = state.revisedRecommendation === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  dispatch({
                                    type: 'SELECT_REVISED_RECOMMENDATION',
                                    recommendation: opt.id,
                                  })
                                }
                                className={`rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-all ${
                                  selected
                                    ? 'border-[#202321] bg-[#202321] text-[#D3FB52]'
                                    : 'border-[#E2E5DF] bg-white text-[#202321] hover:border-[#202321]'
                                }`}
                              >
                                {opt.shortLabel}
                              </button>
                            );
                          })}
                      </div>
                    )}
                  </div>

                  {/* Follow-up reflection */}
                  <div>
                    <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor="final-explanation"
                        className="text-[13.5px] font-semibold text-[#202321]"
                      >
                        What would you want to know before making the final call?
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          if (!state.reconsiderMode) {
                            dispatch({ type: 'SET_RECONSIDER_MODE', mode: 'keep' });
                          }
                          dispatch({
                            type: 'SET_FINAL_EXPLANATION',
                            text: SCENARIO_FIXTURE.sampleResponses.revisedReasoning,
                            isSample: true,
                          });
                        }}
                        className="inline-flex items-center gap-1 text-[12px] font-medium text-[#19754D] hover:underline"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Use sample answer
                      </button>
                    </div>
                    <textarea
                      id="final-explanation"
                      rows={3}
                      value={state.finalExplanation}
                      onChange={(e) =>
                        dispatch({
                          type: 'SET_FINAL_EXPLANATION',
                          text: e.target.value,
                          isSample: false,
                        })
                      }
                      placeholder="Explain what you'd verify next and why it matters..."
                      className="w-full rounded-xl border border-[#E2E5DF] bg-[#FBFCFA] px-3.5 py-2.5 text-[14px] text-[#202321] placeholder:text-[#8E948E] focus:border-[#202321] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D3FB52]/60"
                    />
                    {state.usedFinalSample && (
                      <p className="mt-1 text-[11.5px] text-[#626862]">
                        Sample demo answer loaded — clearly labeled on your Proof preview.
                      </p>
                    )}
                  </div>

                  {/* Step 2 Footer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E5DF] pt-5">
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'SET_STEP', step: 1 })}
                      className="rounded-[11px] border border-[#E2E5DF] bg-white px-4 py-2.5 text-[14px] font-medium text-[#202321] hover:bg-[#F7F8F5]"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={!canContinueStep2}
                      onClick={() => dispatch({ type: 'SET_STEP', step: 3 })}
                      className="inline-flex items-center gap-2 rounded-[11px] bg-[#D3FB52] px-5 py-2.5 text-[14px] font-semibold text-[#202321] transition-all hover:bg-[#C6F042] disabled:cursor-not-allowed disabled:bg-[#EAECE7] disabled:text-[#8E948E]"
                    >
                      Preview Proof card
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.section>
              ) : (
                <motion.section
                  key="step-3"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  {/* Résumé vs Proof Card */}
                  <ProofCard
                    artifact={artifact}
                    events={state.events}
                    previewTab={state.previewTab}
                    onPreviewTabChange={(tab) =>
                      dispatch({ type: 'SET_PREVIEW_TAB', tab })
                    }
                    onOpenProjectDrawer={() => setProjectDrawerOpen(true)}
                  />

                  {/* Transparent AI Disclosure */}
                  <div className="rounded-[20px] border border-[#E2E5DF] bg-white p-6">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-[15px] font-semibold text-[#202321]">
                          How did you use AI on this project?
                        </h3>
                        <p className="text-[12.5px] text-[#626862]">
                          Optional self-report — helps employers ask better interview questions.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({
                            type: 'SET_AI_NOTE',
                            note: SCENARIO_FIXTURE.sampleResponses.aiDisclosureNote,
                            isSample: true,
                          })
                        }
                        className="text-[12px] font-medium text-[#19754D] hover:underline"
                      >
                        Use sample note
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {AI_USAGE_OPTIONS.map((opt) => {
                        const selected = state.aiDisclosure.choice === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              dispatch({ type: 'SET_AI_CHOICE', choice: opt.id })
                            }
                            aria-pressed={selected}
                            className={`rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-all ${
                              selected
                                ? 'border-[#202321] bg-[#F3FBD9] text-[#202321]'
                                : 'border-[#E2E5DF] bg-white text-[#626862] hover:border-[#BFC5BB] hover:text-[#202321]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    <input
                      type="text"
                      value={state.aiDisclosure.note}
                      onChange={(e) =>
                        dispatch({ type: 'SET_AI_NOTE', note: e.target.value })
                      }
                      placeholder="Short note (e.g., AI helped clean the CSV; I picked the metric and recommendation)"
                      className="mt-3 w-full rounded-xl border border-[#E2E5DF] bg-[#FBFCFA] px-3.5 py-2.5 text-[13.5px] text-[#202321] placeholder:text-[#8E948E] focus:border-[#202321] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D3FB52]/60"
                    />
                  </div>

                  {/* Step 3 Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[#E2E5DF] bg-white px-6 py-4">
                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'EDIT_RESPONSE' })}
                      className="rounded-[11px] border border-[#E2E5DF] bg-white px-4 py-2.5 text-[14px] font-medium text-[#202321] transition-colors hover:bg-[#F7F8F5]"
                    >
                      Edit response
                    </button>

                    <button
                      type="button"
                      onClick={() => dispatch({ type: 'ATTACH_PROOF' })}
                      className="inline-flex items-center gap-2 rounded-[11px] bg-[#D3FB52] px-5 py-2.5 text-[14px] font-semibold text-[#202321] transition-all hover:bg-[#C6F042]"
                    >
                      Attach to application
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.section>
              )}
            </AnimatePresence>

            <p className="mt-5 text-center text-[12px] text-[#626862]">
              Demo persona: {STUDENT_FIXTURE.name} ({STUDENT_FIXTURE.experienceNote}) · Prototype with made-up data saved locally in your browser.
            </p>
          </div>

          {/* Sticky Right Application Context */}
          <ApplicationSidebar
            state={state}
            onOpenProjectDrawer={() => setProjectDrawerOpen(true)}
          />
        </div>
      </main>

      <ProjectDrawer
        open={projectDrawerOpen}
        onClose={() => setProjectDrawerOpen(false)}
      />
    </div>
  );
}
