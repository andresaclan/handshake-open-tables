import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { INITIAL_METRICS } from '../data/fixtures';
import { AttendanceComputation } from '../state/selectors';
import { MetricId } from '../types/proof';

interface ComparisonChartProps {
  viewMode: 'counts' | 'rates';
  onViewModeChange: (mode: 'counts' | 'rates') => void;
  citedMetricIds: MetricId[];
  onToggleMetric: (id: MetricId, label: string) => void;
  computation: AttendanceComputation;
  showAdjusted?: boolean;
  interactiveMetrics?: boolean;
}

export function ComparisonChart({
  viewMode,
  onViewModeChange,
  citedMetricIds,
  onToggleMetric,
  computation,
  showAdjusted = false,
  interactiveMetrics = true,
}: ComparisonChartProps) {
  const adjustedAttendees = showAdjusted
    ? computation.oneTapAdjustedAttendees
    : computation.oneTapRecordedAttendees;

  const adjustedRate = showAdjusted
    ? computation.oneTapAdjustedShowUpRate
    : Math.round((computation.oneTapRecordedAttendees / computation.oneTapRsvps) * 100);

  const attendeesDeltaPct = Math.round(
    ((adjustedAttendees - computation.currentAttendees) / computation.currentAttendees) *
      100,
  );
  const attendeesDeltaLabel =
    attendeesDeltaPct === 0
      ? 'Tie'
      : attendeesDeltaPct > 0
        ? `+${attendeesDeltaPct}%`
        : `−${Math.abs(attendeesDeltaPct)}%`;

  const rateDeltaPp = adjustedRate - computation.currentShowUpRate;
  const rateDeltaLabel =
    rateDeltaPp === 0
      ? 'Tie'
      : rateDeltaPp > 0
        ? `+${rateDeltaPp} pp`
        : `−${Math.abs(rateDeltaPp)} pp`;

  const rows =
    viewMode === 'counts'
      ? [
          {
            id: 'exposed' as MetricId,
            label: 'Students exposed',
            current: computation.currentExposed,
            oneTapBase: computation.oneTapExposed,
            oneTapRecovered: 0,
            max: 1000,
            unit: '',
            deltaLabel: 'Even split',
            deltaTone: 'neutral' as const,
            showThreshold: false,
          },
          {
            id: 'rsvps' as MetricId,
            label: 'RSVPs',
            current: computation.currentRsvps,
            oneTapBase: computation.oneTapRsvps,
            oneTapRecovered: 0,
            max: 500,
            unit: '',
            deltaLabel: '+40%',
            deltaTone: 'positive' as const,
            showThreshold: false,
          },
          {
            id: 'attendees' as MetricId,
            label: showAdjusted ? 'Adjusted attendance' : 'Actual attendees',
            current: computation.currentAttendees,
            oneTapBase: computation.oneTapRecordedAttendees,
            oneTapRecovered: showAdjusted ? computation.recoveredRecords : 0,
            max: 260,
            unit: '',
            deltaLabel: attendeesDeltaLabel,
            deltaTone:
              attendeesDeltaPct > 0
                ? ('positive' as const)
                : attendeesDeltaPct < 0
                  ? ('negative' as const)
                  : ('neutral' as const),
            showThreshold: showAdjusted,
          },
        ]
      : [
          {
            id: 'rsvps' as MetricId,
            label: 'RSVP rate (of exposed)',
            current: Math.round(
              (computation.currentRsvps / computation.currentExposed) * 100,
            ),
            oneTapBase: Math.round(
              (computation.oneTapRsvps / computation.oneTapExposed) * 100,
            ),
            oneTapRecovered: 0,
            max: 100,
            unit: '%',
            deltaLabel: '+12 pp',
            deltaTone: 'positive' as const,
            showThreshold: false,
          },
          {
            id: 'rsvpRate' as MetricId,
            label: 'RSVP-to-attendance rate',
            current: computation.currentShowUpRate,
            oneTapBase: Math.round(
              (computation.oneTapRecordedAttendees / computation.oneTapRsvps) * 100,
            ),
            oneTapRecovered: showAdjusted
              ? adjustedRate -
                Math.round(
                  (computation.oneTapRecordedAttendees / computation.oneTapRsvps) * 100,
                )
              : 0,
            max: 100,
            unit: '%',
            deltaLabel: rateDeltaLabel,
            deltaTone:
              rateDeltaPp > 0
                ? ('positive' as const)
                : rateDeltaPp < 0
                  ? ('negative' as const)
                  : ('neutral' as const),
            showThreshold: false,
          },
          {
            id: 'attendees' as MetricId,
            label: 'Attendance rate (of exposed)',
            current: Number(
              ((computation.currentAttendees / computation.currentExposed) * 100).toFixed(
                1,
              ),
            ),
            oneTapBase: Number(
              (
                (computation.oneTapRecordedAttendees / computation.oneTapExposed) *
                100
              ).toFixed(1),
            ),
            oneTapRecovered: showAdjusted
              ? Number(
                  ((computation.recoveredRecords / computation.oneTapExposed) * 100).toFixed(
                    1,
                  ),
                )
              : 0,
            max: 30,
            unit: '%',
            deltaLabel: attendeesDeltaLabel,
            deltaTone:
              attendeesDeltaPct > 0
                ? ('positive' as const)
                : attendeesDeltaPct < 0
                  ? ('negative' as const)
                  : ('neutral' as const),
            showThreshold: showAdjusted,
          },
        ];

  const barTrackWidth = 340;

  return (
    <div className="rounded-2xl border border-[#E2E5DF] bg-[#FBFCFA] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-[12px] font-medium text-[#626862]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#202321]" />
            Current flow
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#D3FB52] ring-1 ring-[#9DC322]" />
            One-tap RSVP
          </span>
          {showAdjusted && computation.recoveredRecords > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#19754D]/80" />
              Recovered (+{computation.recoveredRecords})
            </span>
          )}
        </div>

        <div
          className="inline-flex rounded-[10px] border border-[#E2E5DF] bg-white p-0.5 text-[12px] font-medium"
          role="group"
          aria-label="Chart display mode"
        >
          <button
            type="button"
            onClick={() => onViewModeChange('counts')}
            className={`rounded-[8px] px-2.5 py-1 transition-colors ${
              viewMode === 'counts'
                ? 'bg-[#202321] text-white'
                : 'text-[#626862] hover:text-[#202321]'
            }`}
          >
            Counts
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('rates')}
            className={`rounded-[8px] px-2.5 py-1 transition-colors ${
              viewMode === 'rates'
                ? 'bg-[#202321] text-white'
                : 'text-[#626862] hover:text-[#202321]'
            }`}
          >
            Rates
          </button>
        </div>
      </div>

      {interactiveMetrics && (
        <p className="mb-3 text-[12px] text-[#626862]">
          Click any metric row to cite it as evidence behind your recommendation.
        </p>
      )}

      <div className="space-y-2.5">
        {rows.map((row) => {
          const metricDef = INITIAL_METRICS.find((m) => m.id === row.id);
          const isCited = citedMetricIds.includes(row.id);
          const currentW = Math.max(4, (row.current / row.max) * barTrackWidth);
          const oneTapBaseW = Math.max(4, (row.oneTapBase / row.max) * barTrackWidth);
          const recoveredW =
            row.oneTapRecovered > 0
              ? (row.oneTapRecovered / row.max) * barTrackWidth
              : 0;
          const totalOneTap = Number((row.oneTapBase + row.oneTapRecovered).toFixed(1));

          const deltaBadgeClasses =
            row.deltaTone === 'positive'
              ? 'bg-[#EAF5EF] text-[#19754D]'
              : row.deltaTone === 'negative'
                ? 'bg-[#FCEEEB] text-[#B94A38]'
                : 'bg-[#EEF0EC] text-[#626862]';

          const content = (
            <>
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-semibold text-[#202321]">
                    {row.label}
                  </span>
                  {isCited && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#D3FB52] px-2 py-0.5 text-[11px] font-semibold text-[#202321]">
                      <Check className="h-3 w-3" />
                      Cited
                    </span>
                  )}
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${deltaBadgeClasses}`}
                >
                  {row.deltaLabel}
                </span>
              </div>

              <svg
                viewBox={`0 0 ${barTrackWidth + 68} 48`}
                className="h-12 w-full overflow-visible"
                role="img"
                aria-label={`${row.label}: Current flow ${row.current}${row.unit}, One-tap RSVP ${totalOneTap}${row.unit}`}
              >
                {/* Subtle vertical gridlines */}
                {[0.25, 0.5, 0.75, 1].map((t) => (
                  <line
                    key={t}
                    x1={barTrackWidth * t}
                    y1={0}
                    x2={barTrackWidth * t}
                    y2={46}
                    stroke="#EAECE7"
                    strokeWidth={1}
                  />
                ))}

                {/* Current flow bar */}
                <rect
                  x={0}
                  y={4}
                  width={barTrackWidth}
                  height={14}
                  rx={4}
                  fill="#F1F3EE"
                />
                <motion.rect
                  x={0}
                  y={4}
                  height={14}
                  rx={4}
                  fill="#202321"
                  initial={false}
                  animate={{ width: currentW }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                />
                <text
                  x={barTrackWidth + 10}
                  y={15}
                  fontSize={12}
                  fontWeight={600}
                  fill="#202321"
                  className="tabular-nums"
                >
                  {row.current.toLocaleString()}
                  {row.unit}
                </text>

                {/* One-tap RSVP bar */}
                <rect
                  x={0}
                  y={26}
                  width={barTrackWidth}
                  height={14}
                  rx={4}
                  fill="#F1F3EE"
                />
                <motion.rect
                  x={0}
                  y={26}
                  height={14}
                  rx={4}
                  fill="#D3FB52"
                  stroke="#A8CB34"
                  strokeWidth={0.75}
                  initial={false}
                  animate={{ width: oneTapBaseW }}
                  transition={{ type: 'spring', stiffness: 260, damping: 28 }}
                />
                {recoveredW > 0 && (
                  <motion.rect
                    x={Math.max(0, oneTapBaseW - 2)}
                    y={26}
                    height={14}
                    rx={3}
                    fill="#19754D"
                    initial={false}
                    animate={{ width: recoveredW + 2 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 26 }}
                  />
                )}
                <text
                  x={barTrackWidth + 10}
                  y={37}
                  fontSize={12}
                  fontWeight={600}
                  fill={row.oneTapRecovered > 0 ? '#19754D' : '#202321'}
                  className="tabular-nums"
                >
                  {totalOneTap.toLocaleString()}
                  {row.unit}
                </text>

                {/* Crossover dotted threshold line aligned with Current flow */}
                {row.showThreshold && (
                  <g>
                    <line
                      x1={currentW}
                      y1={-2}
                      x2={currentW}
                      y2={47}
                      stroke="#202321"
                      strokeWidth={1.5}
                      strokeDasharray="3 3"
                    />
                    <text
                      x={currentW}
                      y={-6}
                      textAnchor="middle"
                      fontSize={9.5}
                      fontWeight={600}
                      fill="#626862"
                    >
                      Break-even ({row.current}
                      {row.unit})
                    </text>
                  </g>
                )}
              </svg>
            </>
          );

          if (!interactiveMetrics) {
            return (
              <div
                key={row.id}
                className="rounded-xl border border-transparent bg-white px-3.5 py-3"
              >
                {content}
              </div>
            );
          }

          return (
            <button
              key={row.id}
              type="button"
              onClick={() =>
                onToggleMetric(row.id, metricDef?.shortLabel ?? row.label)
              }
              aria-pressed={isCited}
              className={`w-full rounded-xl border px-3.5 py-3 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#202321] ${
                isCited
                  ? 'border-[#B9DC45] bg-[#F3FBD9]'
                  : 'border-[#EAECE7] bg-white hover:border-[#C8CDC4]'
              }`}
            >
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
}
