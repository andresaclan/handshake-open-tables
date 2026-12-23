import { describe, expect, it } from 'vitest';
import { createInitialState, proofReducer } from './proofReducer';
import { computeAttendance, selectProofArtifact } from './selectors';

describe('computeAttendance threshold math', () => {
  it('produces 189 attendees when 0 records are recovered', () => {
    const result = computeAttendance(0);
    expect(result.oneTapAdjustedAttendees).toBe(189);
    expect(result.outcome).toBe('current_ahead');
    expect(result.diffAttendees).toBe(-21);
  });

  it('produces a tie at 21 recovered records (210 vs 210)', () => {
    const result = computeAttendance(21);
    expect(result.oneTapAdjustedAttendees).toBe(210);
    expect(result.outcome).toBe('tie');
    expect(result.diffAttendees).toBe(0);
    expect(result.crossoverTieAt).toBe(21);
    expect(result.crossoverAheadAt).toBe(22);
  });

  it('puts one-tap RSVP ahead at 22 recovered records (211 vs 210)', () => {
    const result = computeAttendance(22);
    expect(result.oneTapAdjustedAttendees).toBe(211);
    expect(result.outcome).toBe('one_tap_ahead');
    expect(result.diffAttendees).toBe(1);
  });

  it('produces 225 attendees when all 36 records are recovered', () => {
    const result = computeAttendance(36);
    expect(result.oneTapAdjustedAttendees).toBe(225);
    expect(result.outcome).toBe('one_tap_ahead');
    expect(result.diffAttendees).toBe(15);
  });

  it('clamps recovered records to the 0..36 range', () => {
    expect(computeAttendance(-10).oneTapAdjustedAttendees).toBe(189);
    expect(computeAttendance(99).oneTapAdjustedAttendees).toBe(225);
  });
});

describe('proofReducer decision history', () => {
  it('preserves the original decision when the student changes their recommendation', () => {
    let state = createInitialState();
    state = proofReducer(state, {
      type: 'SELECT_INITIAL_RECOMMENDATION',
      recommendation: 'hold',
    });
    state = proofReducer(state, { type: 'REVEAL_NEW_EVIDENCE' });
    state = proofReducer(state, { type: 'SET_RECOVERED_RECORDS', value: 26 });
    state = proofReducer(state, { type: 'SET_RECONSIDER_MODE', mode: 'change' });
    state = proofReducer(state, {
      type: 'SELECT_REVISED_RECOMMENDATION',
      recommendation: 'experiment',
    });

    expect(state.initialRecommendation).toBe('hold');
    expect(state.revisedRecommendation).toBe('experiment');
    expect(state.discoveredThreshold).toBe(true);

    const artifact = selectProofArtifact(state);
    expect(artifact.didChangeDecision).toBe(true);
    expect(artifact.initialDecisionLabel).toBe('Hold the rollout');
    expect(artifact.finalDecisionLabel).toBe('Run another experiment');
    expect(artifact.signals).toContain('Threshold thinking');
    expect(artifact.signals).toContain('Adaptability');
  });

  it('builds the final Proof artifact accurately from student selections and AI disclosure', () => {
    let state = createInitialState();
    state = proofReducer(state, {
      type: 'SELECT_INITIAL_RECOMMENDATION',
      recommendation: 'hold',
    });
    state = proofReducer(state, {
      type: 'TOGGLE_CITED_METRIC',
      metricId: 'rsvps',
      label: 'RSVPs',
    });
    state = proofReducer(state, {
      type: 'TOGGLE_CITED_METRIC',
      metricId: 'attendees',
      label: 'Attendees',
    });
    state = proofReducer(state, { type: 'REVEAL_NEW_EVIDENCE' });
    state = proofReducer(state, { type: 'SET_RECOVERED_RECORDS', value: 22 });
    state = proofReducer(state, { type: 'SET_RECONSIDER_MODE', mode: 'keep' });
    state = proofReducer(state, {
      type: 'SET_FINAL_EXPLANATION',
      text: 'Wait until engineering validates the 36 flagged records.',
      isSample: false,
    });
    state = proofReducer(state, { type: 'SET_AI_CHOICE', choice: 'both' });
    state = proofReducer(state, {
      type: 'SET_AI_NOTE',
      note: 'AI helped draft the cleaning script; I picked the metric.',
    });
    state = proofReducer(state, { type: 'ATTACH_PROOF' });

    const artifact = selectProofArtifact(state);
    expect(state.isAttached).toBe(true);
    expect(artifact.didChangeDecision).toBe(false);
    expect(artifact.citedMetricLabels).toEqual(['RSVPs', 'Attendees']);
    expect(artifact.responseQuote).toBe(
      'Wait until engineering validates the 36 flagged records.',
    );
    expect(artifact.aiDisclosureLabel).toBe('Both analysis and writing');
    expect(artifact.aiDisclosureNote).toBe(
      'AI helped draft the cleaning script; I picked the metric.',
    );
    expect(artifact.attendanceAtCommit.oneTapAdjustedAttendees).toBe(211);
    expect(state.events.some((e) => e.type === 'PROOF_ATTACHED')).toBe(true);
  });
});
