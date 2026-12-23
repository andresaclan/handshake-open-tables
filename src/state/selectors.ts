import { AI_USAGE_OPTIONS, INITIAL_METRICS, SCENARIO_FIXTURE } from '../data/fixtures';
import { ProofState, RecommendationId } from '../types/proof';
import { getOptionLabel } from './proofReducer';

export type ComparisonOutcome = 'current_ahead' | 'tie' | 'one_tap_ahead';

export interface AttendanceComputation {
  currentExposed: number;
  currentRsvps: number;
  currentAttendees: number;
  currentShowUpRate: number;
  oneTapExposed: number;
  oneTapRsvps: number;
  oneTapRecordedAttendees: number;
  recoveredRecords: number;
  oneTapAdjustedAttendees: number;
  oneTapAdjustedShowUpRate: number;
  diffAttendees: number;
  diffPercent: number;
  crossoverTieAt: number;
  crossoverAheadAt: number;
  outcome: ComparisonOutcome;
  outcomeLabel: string;
}

export function computeAttendance(recoveredRecords: number): AttendanceComputation {
  const { current, oneTap } = SCENARIO_FIXTURE.metrics;
  const maxMissing = SCENARIO_FIXTURE.newEvidence.maxMissingRecords;
  const clampedRecovered = Math.max(0, Math.min(maxMissing, Math.round(recoveredRecords)));

  const oneTapAdjustedAttendees = oneTap.recordedAttendees + clampedRecovered;
  const diffAttendees = oneTapAdjustedAttendees - current.attendees;
  const diffPercent = Math.round((diffAttendees / current.attendees) * 100);

  const currentShowUpRate = Math.round((current.attendees / current.rsvps) * 100);
  const oneTapAdjustedShowUpRate = Math.round(
    (oneTapAdjustedAttendees / oneTap.rsvps) * 100,
  );

  const crossoverTieAt = current.attendees - oneTap.recordedAttendees; // 210 - 189 = 21
  const crossoverAheadAt = crossoverTieAt + 1; // 22

  let outcome: ComparisonOutcome = 'current_ahead';
  let outcomeLabel = `Current flow leads by ${Math.abs(diffAttendees)}`;

  if (diffAttendees === 0) {
    outcome = 'tie';
    outcomeLabel = 'Tie at 210 attendees';
  } else if (diffAttendees > 0) {
    outcome = 'one_tap_ahead';
    outcomeLabel = `One-tap RSVP leads by ${diffAttendees}`;
  }

  return {
    currentExposed: current.exposed,
    currentRsvps: current.rsvps,
    currentAttendees: current.attendees,
    currentShowUpRate,
    oneTapExposed: oneTap.exposed,
    oneTapRsvps: oneTap.rsvps,
    oneTapRecordedAttendees: oneTap.recordedAttendees,
    recoveredRecords: clampedRecovered,
    oneTapAdjustedAttendees,
    oneTapAdjustedShowUpRate,
    diffAttendees,
    diffPercent,
    crossoverTieAt,
    crossoverAheadAt,
    outcome,
    outcomeLabel,
  };
}

export interface ProofArtifact {
  initialDecisionId: RecommendationId | null;
  initialDecisionLabel: string;
  finalDecisionId: RecommendationId | null;
  finalDecisionLabel: string;
  didChangeDecision: boolean;
  decisionSummary: string;
  citedMetricLabels: string[];
  whatChangedSummary: string;
  responseQuote: string;
  usedSampleResponse: boolean;
  exploredRangeLabel: string;
  attendanceAtCommit: AttendanceComputation;
  aiDisclosureLabel: string;
  aiDisclosureNote: string;
  signals: string[];
}

export function selectProofArtifact(state: ProofState): ProofArtifact {
  const initialId = state.initialRecommendation;
  const finalId = state.revisedRecommendation ?? state.initialRecommendation;
  const didChangeDecision = Boolean(
    initialId && finalId && initialId !== finalId,
  );

  const citedMetricLabels = state.citedMetricIds.map(
    (id) => INITIAL_METRICS.find((m) => m.id === id)?.shortLabel ?? id,
  );

  const attendanceAtCommit = computeAttendance(state.recoveredRecords);

  const aiDisclosureLabel =
    AI_USAGE_OPTIONS.find((opt) => opt.id === state.aiDisclosure.choice)?.label ??
    'Self-reported';

  const defaultSummary =
    state.citedMetricIds.includes('rsvps') && state.citedMetricIds.includes('attendees')
      ? 'RSVPs increased 40%, but recorded attendance fell 10%.'
      : state.citedMetricIds.includes('rsvpRate')
        ? 'RSVP-to-attendance rate dropped 25 percentage points (70% to 45%).'
        : 'RSVPs rose from 300 to 420, while recorded attendance dropped from 210 to 189.';

  const responseQuote =
    state.finalExplanation.trim() ||
    state.initialReasoning.trim() ||
    'Wait for reconciled check-in logs before making the final call on fall orientation.';

  const signals = ['Product judgment', 'Data interpretation'];
  if (state.discoveredThreshold) {
    signals.push('Threshold thinking');
  } else {
    signals.push('Uncertainty awareness');
  }
  if (didChangeDecision) {
    signals.push('Adaptability');
  } else {
    signals.push('Evidence discipline');
  }

  return {
    initialDecisionId: initialId,
    initialDecisionLabel: getOptionLabel(initialId),
    finalDecisionId: finalId,
    finalDecisionLabel: getOptionLabel(finalId),
    didChangeDecision,
    decisionSummary: state.initialReasoning.trim() || defaultSummary,
    citedMetricLabels,
    whatChangedSummary: `A tracking bug put 36 attendance records in question. At ${attendanceAtCommit.crossoverAheadAt}+ valid check-ins, one-tap RSVP pulls ahead of the current flow.`,
    responseQuote,
    usedSampleResponse: state.usedFinalSample || state.usedInitialSample,
    exploredRangeLabel:
      state.exploredMaxRecovered > state.exploredMinRecovered
        ? `Explored ${state.exploredMinRecovered}–${state.exploredMaxRecovered} recovered records`
        : `Checked ${state.recoveredRecords} recovered records`,
    attendanceAtCommit,
    aiDisclosureLabel,
    aiDisclosureNote: state.aiDisclosure.note.trim(),
    signals,
  };
}
