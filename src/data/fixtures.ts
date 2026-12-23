import { Job, MetricDefinition, Project, Scenario, Student } from '../types/proof';

export const STUDENT_FIXTURE: Student = {
  id: 'stu-jordan-davis',
  name: 'Jordan Davis',
  initials: 'JD',
  school: 'University of California, Davis',
  major: 'Statistics',
  graduation: 'Class of 2027',
  experienceNote: 'No previous internships',
  resumeBullet:
    'Analyzed student engagement data and conducted A/B testing to inform product recommendations.',
};

export const JOB_FIXTURE: Job = {
  id: 'job-juniper-pa',
  employer: 'Juniper',
  employerMark: 'J',
  employerTagline: 'Event technology platform',
  title: 'Product Analyst Intern',
  location: 'San Francisco, CA · Hybrid',
  compensation: '$32–$38/hr',
  requirementQuote:
    'Use data to make product decisions and communicate tradeoffs.',
  applicationStatus: 'In progress',
};

export const PROJECT_FIXTURE: Project = {
  id: 'proj-campus-events',
  title: 'Campus Events Redesign',
  course: 'Applied Product Analytics',
  term: 'Spring 2026',
  artifactName: 'campus_events_experiment.csv',
  summary:
    'Evaluated whether replacing the multi-step campus event RSVP form with a one-tap RSVP button increased actual event attendance across 2,000 exposed students.',
  contribution: [
    'Defined actual check-in attendance (not raw RSVPs) as the primary success metric before viewing final results.',
    'Verified random assignment across two equal cohorts of 1,000 students over four campus event weeks.',
    'Flagged the drop in RSVP-to-attendance conversion and partnered with the student engineering lead to audit missing check-ins.',
  ],
  datasetPreview: [
    {
      variant: 'Current flow',
      cohortWeek: 'Week 1',
      exposed: 250,
      rsvps: 74,
      recordedAttendees: 52,
      missingCheckInsFlagged: 0,
    },
    {
      variant: 'Current flow',
      cohortWeek: 'Week 2',
      exposed: 250,
      rsvps: 78,
      recordedAttendees: 55,
      missingCheckInsFlagged: 0,
    },
    {
      variant: 'Current flow',
      cohortWeek: 'Week 3',
      exposed: 250,
      rsvps: 72,
      recordedAttendees: 50,
      missingCheckInsFlagged: 0,
    },
    {
      variant: 'Current flow',
      cohortWeek: 'Week 4',
      exposed: 250,
      rsvps: 76,
      recordedAttendees: 53,
      missingCheckInsFlagged: 0,
    },
    {
      variant: 'One-tap RSVP',
      cohortWeek: 'Week 1',
      exposed: 250,
      rsvps: 102,
      recordedAttendees: 47,
      missingCheckInsFlagged: 8,
    },
    {
      variant: 'One-tap RSVP',
      cohortWeek: 'Week 2',
      exposed: 250,
      rsvps: 108,
      recordedAttendees: 48,
      missingCheckInsFlagged: 11,
    },
    {
      variant: 'One-tap RSVP',
      cohortWeek: 'Week 3',
      exposed: 250,
      rsvps: 104,
      recordedAttendees: 46,
      missingCheckInsFlagged: 9,
    },
    {
      variant: 'One-tap RSVP',
      cohortWeek: 'Week 4',
      exposed: 250,
      rsvps: 106,
      recordedAttendees: 48,
      missingCheckInsFlagged: 8,
    },
  ],
};

export const SCENARIO_FIXTURE: Scenario = {
  id: 'scen-one-tap-rsvp',
  headline: 'Should we launch one-tap RSVP?',
  subheadline:
    'The new flow increased RSVPs by 40%. Your team wants to roll it out before fall orientation.',
  objective: 'Goal: increase actual event attendance per exposed student.',
  options: [
    {
      id: 'launch',
      label: 'Launch the new experience',
      shortLabel: 'Launch one-tap RSVP',
      description: 'Roll out one-tap RSVP to all campus events now.',
    },
    {
      id: 'hold',
      label: 'Hold the rollout',
      shortLabel: 'Hold the rollout',
      description: 'Keep the current flow until the attendance drop is explained.',
    },
    {
      id: 'experiment',
      label: 'Run another experiment',
      shortLabel: 'Run another experiment',
      description: 'Test a reminder step or smaller slice before committing.',
    },
  ],
  metrics: {
    current: {
      exposed: 1000,
      rsvps: 300,
      attendees: 210,
    },
    oneTap: {
      exposed: 1000,
      rsvps: 420,
      recordedAttendees: 189,
    },
  },
  newEvidence: {
    source: 'Engineering update',
    timestamp: 'Just received',
    title: 'A check-in bug affected one-tap RSVP',
    body: 'A bug affected check-ins for students using one-tap RSVP. We found 36 potentially missing attendance records. We are still checking how many represent real attendees.',
    maxMissingRecords: 36,
    crossoverThreshold: 21,
  },
  sampleResponses: {
    initialReasoning:
      'RSVPs jumped 40%, but actual recorded attendance dropped from 210 to 189. Since attendance is the goal, I would hold the rollout until we know why fewer RSVPs showed up.',
    revisedReasoning:
      "I'd pause the rollout until engineering reconciles the missing records. We need at least 22 valid check-ins to beat the current flow, and I'd want to confirm the difference holds in a larger test.",
    aiDisclosureNote:
      'I used AI to help write the data-cleaning script. I selected the success metric and made the final recommendation.',
  },
};

export const INITIAL_METRICS: MetricDefinition[] = [
  {
    id: 'exposed',
    label: 'Students exposed',
    shortLabel: 'Exposed',
    currentValue: 1000,
    oneTapValue: 1000,
    unit: 'count',
    deltaLabel: 'Even split',
    isPositiveDelta: null,
  },
  {
    id: 'rsvps',
    label: 'RSVPs',
    shortLabel: 'RSVPs',
    currentValue: 300,
    oneTapValue: 420,
    unit: 'count',
    deltaLabel: '+40%',
    isPositiveDelta: true,
  },
  {
    id: 'attendees',
    label: 'Recorded attendees',
    shortLabel: 'Attendees',
    currentValue: 210,
    oneTapValue: 189,
    unit: 'count',
    deltaLabel: '−10%',
    isPositiveDelta: false,
  },
  {
    id: 'rsvpRate',
    label: 'RSVP-to-attendance rate',
    shortLabel: 'Show-up rate',
    currentValue: 70,
    oneTapValue: 45,
    unit: 'percent',
    deltaLabel: '−25 pp',
    isPositiveDelta: false,
  },
];

export const AI_USAGE_OPTIONS = [
  { id: 'none', label: "I didn't use AI" },
  { id: 'writing', label: 'Writing or editing' },
  { id: 'analysis', label: 'Analysis or coding' },
  { id: 'both', label: 'Both analysis and writing' },
] as const;
