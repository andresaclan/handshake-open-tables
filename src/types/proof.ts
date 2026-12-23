export interface Student {
  id: string;
  name: string;
  initials: string;
  school: string;
  major: string;
  graduation: string;
  experienceNote: string;
  resumeBullet: string;
}

export interface Job {
  id: string;
  employer: string;
  employerMark: string;
  employerTagline: string;
  title: string;
  location: string;
  compensation: string;
  requirementQuote: string;
  applicationStatus: string;
}

export interface DatasetRow {
  variant: 'Current flow' | 'One-tap RSVP';
  cohortWeek: string;
  exposed: number;
  rsvps: number;
  recordedAttendees: number;
  missingCheckInsFlagged: number;
}

export interface Project {
  id: string;
  title: string;
  course: string;
  term: string;
  artifactName: string;
  summary: string;
  contribution: string[];
  datasetPreview: DatasetRow[];
}

export type RecommendationId = 'launch' | 'hold' | 'experiment';

export interface RecommendationOption {
  id: RecommendationId;
  label: string;
  shortLabel: string;
  description: string;
}

export type MetricId = 'exposed' | 'rsvps' | 'attendees' | 'rsvpRate';

export interface MetricDefinition {
  id: MetricId;
  label: string;
  shortLabel: string;
  currentValue: number;
  oneTapValue: number;
  unit: 'count' | 'percent';
  deltaLabel: string;
  isPositiveDelta: boolean | null;
}

export interface Scenario {
  id: string;
  headline: string;
  subheadline: string;
  objective: string;
  options: RecommendationOption[];
  metrics: {
    current: {
      exposed: number;
      rsvps: number;
      attendees: number;
    };
    oneTap: {
      exposed: number;
      rsvps: number;
      recordedAttendees: number;
    };
  };
  newEvidence: {
    source: string;
    timestamp: string;
    title: string;
    body: string;
    maxMissingRecords: number;
    crossoverThreshold: number;
  };
  sampleResponses: {
    initialReasoning: string;
    revisedReasoning: string;
    aiDisclosureNote: string;
  };
}

export type AiUsageChoice = 'none' | 'writing' | 'analysis' | 'both';

export interface AiDisclosure {
  choice: AiUsageChoice;
  note: string;
  usedSampleInDemo: boolean;
}

export type ProofStep = 1 | 2 | 3;

export type DecisionEventType =
  | 'RECOMMENDATION_SELECTED'
  | 'EVIDENCE_CITED'
  | 'INITIAL_REASONING_UPDATED'
  | 'NEW_EVIDENCE_REVEALED'
  | 'ASSUMPTION_EXPLORED'
  | 'RECOMMENDATION_RECONSIDERED'
  | 'FINAL_EXPLANATION_SUBMITTED'
  | 'AI_DISCLOSURE_UPDATED'
  | 'PROOF_ATTACHED'
  | 'PROOF_RESET';

export interface DecisionEvent {
  id: string;
  type: DecisionEventType;
  timestamp: string;
  summary: string;
  detail?: string;
}

export interface ProofState {
  step: ProofStep;
  viewMode: 'counts' | 'rates';
  previewTab: 'proof' | 'resume';
  /** Original committed decision from Step 1 — preserved even after reconsideration */
  initialRecommendation: RecommendationId | null;
  citedMetricIds: MetricId[];
  initialReasoning: string;
  usedInitialSample: boolean;
  /** Step 2: New evidence reveal & slider exploration */
  evidenceRevealed: boolean;
  recoveredRecords: number;
  exploredMinRecovered: number;
  exploredMaxRecovered: number;
  discoveredThreshold: boolean;
  /** Whether student chose to keep or change their initial recommendation */
  reconsiderMode: 'keep' | 'change' | null;
  revisedRecommendation: RecommendationId | null;
  finalExplanation: string;
  usedFinalSample: boolean;
  /** Step 3: Transparent AI disclosure & attachment */
  aiDisclosure: AiDisclosure;
  isAttached: boolean;
  attachedAt: string | null;
  /** Typed, append-only history driving traceability & engineering story */
  events: DecisionEvent[];
}
