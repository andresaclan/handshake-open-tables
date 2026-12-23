export type HiringSignal =
  | 'hiring_manager'
  | 'recruiter'
  | 'exploration';

export type EventTrack =
  | 'All tracks'
  | 'Software engineering'
  | 'Product design'
  | 'Product management'
  | 'Infrastructure';

export type EventFormat = 'All formats' | 'In person' | 'Virtual';

export type RoundId = 'intern' | 'hiring' | 'students';

export interface Participant {
  id: string;
  name: string;
  firstName: string;
  initials: string;
  roleLabel: string;
  schoolOrTeam: string;
  /** Subtle warm neutral portrait badge color */
  avatarBg: string;
  avatarText: string;
  /** Honest intro or conversation prompt */
  note: string;
  /** Optional opt-in peer match prompt */
  walkInPrompt?: string;
  /** Optional tags shown in student round */
  tags?: string[];
  /** Whether the peer opted into introductions */
  openToConnect?: boolean;
}

export interface TableRound {
  id: RoundId;
  timeLabel: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  guestId: string | null;
  topics: string[];
  promptNote: string;
}

export interface OpenTableEvent {
  id: string;
  company: string;
  companyMark: string;
  companyBg: string;
  companyText: string;
  title: string;
  track: Exclude<EventTrack, 'All tracks'>;
  whenLabel: string;
  dayGroup: 'This week' | 'Next week';
  timeShort: string;
  format: Exclude<EventFormat, 'All formats'>;
  location: string;
  tableNumber: string;
  capacity: number;
  /** Honest hiring distinction */
  hiringSignal: HiringSignal;
  hiringSignalLabel: string;
  activeRole?: string;
  schoolCountLabel: string;
  /** Guest who speaks in Round 1 (former intern / recent alum) */
  insiderGuest: Participant;
  /** Guest who speaks in Round 2 (hiring manager / recruiter / lead) */
  hiringGuest: Participant;
  /** Students already seated at the table */
  students: Participant[];
  /** Three structured rounds */
  rounds: TableRound[];
  /** Optional peer offering to walk in together */
  walkInBuddyId?: string;
  /** Full/waitlist state */
  isWaitlist?: boolean;
  waitlistCount?: number;
}

export interface ReservationRecord {
  eventId: string;
  status: 'reserved' | 'waitlist';
  reservedAt: string;
  walkInStatus: 'none' | 'interested' | 'later';
  connectedPeerIds: string[];
}

export interface OpenTablesState {
  tab: 'open' | 'all' | 'mine';
  selectedEventId: string;
  selectedRoundId: RoundId;
  trackFilter: EventTrack;
  formatFilter: EventFormat;
  hiringOnly: boolean;
  reservations: Record<string, ReservationRecord>;
}
