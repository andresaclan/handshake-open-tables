import { SCENARIO_FIXTURE } from '../data/fixtures';
import {
  AiUsageChoice,
  DecisionEvent,
  DecisionEventType,
  MetricId,
  ProofState,
  ProofStep,
  RecommendationId,
} from '../types/proof';

export const STORAGE_KEY = 'handshake-proof-state-v1';

let eventSequence = 0;

function makeEvent(
  type: DecisionEventType,
  summary: string,
  detail?: string,
): DecisionEvent {
  eventSequence += 1;
  return {
    id: `evt-${Date.now()}-${eventSequence}`,
    type,
    timestamp: new Date().toISOString(),
    summary,
    detail,
  };
}

export function getOptionLabel(id: RecommendationId | null): string {
  if (!id) return 'No decision yet';
  return (
    SCENARIO_FIXTURE.options.find((opt) => opt.id === id)?.shortLabel ?? id
  );
}

export function createInitialState(): ProofState {
  return {
    step: 1,
    viewMode: 'counts',
    previewTab: 'proof',
    initialRecommendation: null,
    citedMetricIds: [],
    initialReasoning: '',
    usedInitialSample: false,
    evidenceRevealed: false,
    recoveredRecords: 0,
    exploredMinRecovered: 0,
    exploredMaxRecovered: 0,
    discoveredThreshold: false,
    reconsiderMode: null,
    revisedRecommendation: null,
    finalExplanation: '',
    usedFinalSample: false,
    aiDisclosure: {
      choice: 'analysis',
      note: '',
      usedSampleInDemo: false,
    },
    isAttached: false,
    attachedAt: null,
    events: [],
  };
}

export type ProofAction =
  | { type: 'SET_STEP'; step: ProofStep }
  | { type: 'SET_VIEW_MODE'; viewMode: 'counts' | 'rates' }
  | { type: 'SET_PREVIEW_TAB'; tab: 'proof' | 'resume' }
  | { type: 'SELECT_INITIAL_RECOMMENDATION'; recommendation: RecommendationId }
  | { type: 'TOGGLE_CITED_METRIC'; metricId: MetricId; label: string }
  | { type: 'SET_INITIAL_REASONING'; text: string; isSample?: boolean }
  | { type: 'REVEAL_NEW_EVIDENCE' }
  | { type: 'SET_RECOVERED_RECORDS'; value: number }
  | { type: 'SET_RECONSIDER_MODE'; mode: 'keep' | 'change' }
  | { type: 'SELECT_REVISED_RECOMMENDATION'; recommendation: RecommendationId }
  | { type: 'SET_FINAL_EXPLANATION'; text: string; isSample?: boolean }
  | { type: 'SET_AI_CHOICE'; choice: AiUsageChoice }
  | { type: 'SET_AI_NOTE'; note: string; isSample?: boolean }
  | { type: 'ATTACH_PROOF' }
  | { type: 'EDIT_RESPONSE' }
  | { type: 'RESET' };

function clampRecovered(value: number): number {
  const max = SCENARIO_FIXTURE.newEvidence.maxMissingRecords;
  return Math.max(0, Math.min(max, Math.round(value)));
}

function appendOrUpdateLast(
  events: DecisionEvent[],
  type: DecisionEventType,
  summary: string,
  detail?: string,
  coalesce = false,
): DecisionEvent[] {
  const nextEvent = makeEvent(type, summary, detail);
  if (coalesce && events.length > 0 && events[events.length - 1].type === type) {
    return [...events.slice(0, -1), nextEvent];
  }
  return [...events, nextEvent];
}

export function proofReducer(
  state: ProofState,
  action: ProofAction,
): ProofState {
  switch (action.type) {
    case 'SET_STEP': {
      return { ...state, step: action.step };
    }

    case 'SET_VIEW_MODE': {
      return { ...state, viewMode: action.viewMode };
    }

    case 'SET_PREVIEW_TAB': {
      return { ...state, previewTab: action.tab };
    }

    case 'SELECT_INITIAL_RECOMMENDATION': {
      const label = getOptionLabel(action.recommendation);
      return {
        ...state,
        initialRecommendation: action.recommendation,
        // If student hasn't explicitly changed in Step 2, keep revised aligned with initial
        revisedRecommendation:
          state.reconsiderMode === 'change'
            ? state.revisedRecommendation
            : action.recommendation,
        events: appendOrUpdateLast(
          state.events,
          'RECOMMENDATION_SELECTED',
          `Initial recommendation: ${label}`,
          undefined,
          true,
        ),
      };
    }

    case 'TOGGLE_CITED_METRIC': {
      const exists = state.citedMetricIds.includes(action.metricId);
      const nextCited = exists
        ? state.citedMetricIds.filter((id) => id !== action.metricId)
        : [...state.citedMetricIds, action.metricId];

      return {
        ...state,
        citedMetricIds: nextCited,
        events: appendOrUpdateLast(
          state.events,
          'EVIDENCE_CITED',
          exists
            ? `Removed evidence: ${action.label}`
            : `Cited evidence: ${action.label}`,
          `${nextCited.length} metric${nextCited.length === 1 ? '' : 's'} cited`,
        ),
      };
    }

    case 'SET_INITIAL_REASONING': {
      const isSample = Boolean(action.isSample);
      return {
        ...state,
        initialReasoning: action.text,
        usedInitialSample: isSample ? true : false,
        aiDisclosure: {
          ...state.aiDisclosure,
          usedSampleInDemo: isSample
            ? true
            : state.usedFinalSample || state.aiDisclosure.usedSampleInDemo,
        },
        events:
          action.text.trim().length > 0
            ? appendOrUpdateLast(
                state.events,
                'INITIAL_REASONING_UPDATED',
                isSample
                  ? 'Loaded sample initial reasoning'
                  : 'Updated initial reasoning',
                undefined,
                true,
              )
            : state.events,
      };
    }

    case 'REVEAL_NEW_EVIDENCE': {
      if (state.evidenceRevealed) {
        return { ...state, step: 2 };
      }
      return {
        ...state,
        step: 2,
        evidenceRevealed: true,
        events: [
          ...state.events,
          makeEvent(
            'NEW_EVIDENCE_REVEALED',
            'Engineering update arrived',
            '36 potentially missing one-tap RSVP check-ins discovered.',
          ),
        ],
      };
    }

    case 'SET_RECOVERED_RECORDS': {
      const value = clampRecovered(action.value);
      const crossesThreshold = value >= SCENARIO_FIXTURE.newEvidence.crossoverThreshold;
      const adjusted = SCENARIO_FIXTURE.metrics.oneTap.recordedAttendees + value;
      const outcomeText =
        adjusted < SCENARIO_FIXTURE.metrics.current.attendees
          ? 'Current flow ahead'
          : adjusted === SCENARIO_FIXTURE.metrics.current.attendees
            ? 'Tie (210 vs 210)'
            : 'One-tap RSVP ahead';

      return {
        ...state,
        recoveredRecords: value,
        exploredMinRecovered: Math.min(state.exploredMinRecovered, value),
        exploredMaxRecovered: Math.max(state.exploredMaxRecovered, value),
        discoveredThreshold: state.discoveredThreshold || crossesThreshold,
        events: appendOrUpdateLast(
          state.events,
          'ASSUMPTION_EXPLORED',
          `Explored ${value} valid check-in${value === 1 ? '' : 's'} (${adjusted} vs 210)`,
          outcomeText,
          true,
        ),
      };
    }

    case 'SET_RECONSIDER_MODE': {
      if (action.mode === 'keep') {
        const initial = state.initialRecommendation;
        return {
          ...state,
          reconsiderMode: 'keep',
          revisedRecommendation: initial,
          events: appendOrUpdateLast(
            state.events,
            'RECOMMENDATION_RECONSIDERED',
            `Kept original decision: ${getOptionLabel(initial)}`,
            `Tested ${state.recoveredRecords} recovered check-ins`,
            true,
          ),
        };
      }

      // Change mode: default to a different option than initial if not yet changed
      const fallbackAlternative =
        SCENARIO_FIXTURE.options.find((o) => o.id !== state.initialRecommendation)
          ?.id ?? 'hold';
      const nextRevised =
        state.revisedRecommendation &&
        state.revisedRecommendation !== state.initialRecommendation
          ? state.revisedRecommendation
          : fallbackAlternative;

      return {
        ...state,
        reconsiderMode: 'change',
        revisedRecommendation: nextRevised,
        events: appendOrUpdateLast(
          state.events,
          'RECOMMENDATION_RECONSIDERED',
          `Changed decision to: ${getOptionLabel(nextRevised)}`,
          `Original decision preserved: ${getOptionLabel(state.initialRecommendation)}`,
          true,
        ),
      };
    }

    case 'SELECT_REVISED_RECOMMENDATION': {
      const changed = action.recommendation !== state.initialRecommendation;
      return {
        ...state,
        reconsiderMode: changed ? 'change' : 'keep',
        revisedRecommendation: action.recommendation,
        events: appendOrUpdateLast(
          state.events,
          'RECOMMENDATION_RECONSIDERED',
          changed
            ? `Changed decision to: ${getOptionLabel(action.recommendation)}`
            : `Kept original decision: ${getOptionLabel(action.recommendation)}`,
          changed
            ? `Original decision preserved: ${getOptionLabel(state.initialRecommendation)}`
            : undefined,
          true,
        ),
      };
    }

    case 'SET_FINAL_EXPLANATION': {
      const isSample = Boolean(action.isSample);
      return {
        ...state,
        finalExplanation: action.text,
        usedFinalSample: isSample ? true : false,
        aiDisclosure: {
          ...state.aiDisclosure,
          usedSampleInDemo: isSample
            ? true
            : state.usedInitialSample || state.aiDisclosure.usedSampleInDemo,
        },
        events:
          action.text.trim().length > 0
            ? appendOrUpdateLast(
                state.events,
                'FINAL_EXPLANATION_SUBMITTED',
                isSample
                  ? 'Loaded sample follow-up reasoning'
                  : 'Updated follow-up reasoning',
                undefined,
                true,
              )
            : state.events,
      };
    }

    case 'SET_AI_CHOICE': {
      return {
        ...state,
        aiDisclosure: {
          ...state.aiDisclosure,
          choice: action.choice,
        },
        events: appendOrUpdateLast(
          state.events,
          'AI_DISCLOSURE_UPDATED',
          `AI disclosure set: ${action.choice}`,
          undefined,
          true,
        ),
      };
    }

    case 'SET_AI_NOTE': {
      return {
        ...state,
        aiDisclosure: {
          ...state.aiDisclosure,
          note: action.note,
          usedSampleInDemo: action.isSample
            ? true
            : state.aiDisclosure.usedSampleInDemo,
        },
      };
    }

    case 'ATTACH_PROOF': {
      const now = new Date().toISOString();
      return {
        ...state,
        isAttached: true,
        attachedAt: now,
        step: 3,
        events: [
          ...state.events,
          makeEvent(
            'PROOF_ATTACHED',
            'Proof attached to Juniper application',
            `Final decision: ${getOptionLabel(state.revisedRecommendation ?? state.initialRecommendation)}`,
          ),
        ],
      };
    }

    case 'EDIT_RESPONSE': {
      return {
        ...state,
        isAttached: false,
        step: 2,
      };
    }

    case 'RESET': {
      return createInitialState();
    }

    default:
      return state;
  }
}

export function loadPersistedState(): ProofState {
  if (typeof window === 'undefined') return createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<ProofState>;
    return {
      ...createInitialState(),
      ...parsed,
      aiDisclosure: {
        ...createInitialState().aiDisclosure,
        ...(parsed.aiDisclosure ?? {}),
      },
      events: Array.isArray(parsed.events) ? parsed.events : [],
    };
  } catch {
    return createInitialState();
  }
}

export function savePersistedState(state: ProofState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}
