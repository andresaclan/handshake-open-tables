import { CURRENT_USER, OPEN_TABLES_EVENTS } from '../data/events';
import {
  OpenTableEvent,
  OpenTablesState,
  Participant,
  ReservationRecord,
  RoundId,
  TableRound,
} from '../types/events';

export const EVENTS_STORAGE_KEY = 'handshake-open-tables-v1';

export interface DerivedTableView {
  event: OpenTableEvent;
  round: TableRound;
  activeGuest: Participant | null;
  seatedStudents: Participant[];
  isReserved: boolean;
  isWaitlisted: boolean;
  seatsTaken: number;
  seatsRemaining: number;
  walkInBuddy: Participant | null;
  walkInStatus: 'none' | 'interested' | 'later';
  connectedPeerIds: string[];
  openPeers: Participant[];
}

export function deriveTableView(
  event: OpenTableEvent,
  roundId: RoundId,
  reservation?: ReservationRecord,
): DerivedTableView {
  const round = event.rounds.find((r) => r.id === roundId) ?? event.rounds[0];

  let activeGuest: Participant | null = null;
  if (round.guestId === event.insiderGuest.id) {
    activeGuest = event.insiderGuest;
  } else if (round.guestId === event.hiringGuest.id) {
    activeGuest = event.hiringGuest;
  }

  const isReserved = reservation?.status === 'reserved';
  const isWaitlisted = reservation?.status === 'waitlist';

  const seatedStudents = isReserved
    ? [...event.students, CURRENT_USER]
    : event.students;

  const seatsTaken = Math.min(event.capacity, seatedStudents.length);
  const seatsRemaining = Math.max(0, event.capacity - seatsTaken);

  const walkInBuddy =
    event.walkInBuddyId
      ? event.students.find((s) => s.id === event.walkInBuddyId) ?? null
      : null;

  const openPeers = event.students.filter((s) => s.openToConnect);

  return {
    event,
    round,
    activeGuest,
    seatedStudents,
    isReserved,
    isWaitlisted,
    seatsTaken,
    seatsRemaining,
    walkInBuddy,
    walkInStatus: reservation?.walkInStatus ?? 'none',
    connectedPeerIds: reservation?.connectedPeerIds ?? [],
    openPeers,
  };
}

export function getSeatLabel(view: DerivedTableView): string {
  if (view.isReserved) {
    return view.seatsRemaining === 0
      ? "You're in · Table full"
      : `You're in · ${view.seatsRemaining} ${view.seatsRemaining === 1 ? 'seat' : 'seats'} left`;
  }
  if (view.isWaitlisted) {
    return 'On waitlist';
  }
  if (view.seatsRemaining === 0 || view.event.isWaitlist) {
    return 'Waitlist';
  }
  return `${view.seatsRemaining} ${view.seatsRemaining === 1 ? 'seat' : 'seats'} left`;
}

export function createInitialEventsState(): OpenTablesState {
  return {
    tab: 'open',
    selectedEventId: OPEN_TABLES_EVENTS[0].id,
    selectedRoundId: 'intern',
    trackFilter: 'All tracks',
    formatFilter: 'All formats',
    hiringOnly: false,
    reservations: {},
  };
}

export function loadEventsState(): OpenTablesState {
  if (typeof window === 'undefined') return createInitialEventsState();
  try {
    const raw = window.localStorage.getItem(EVENTS_STORAGE_KEY);
    if (!raw) return createInitialEventsState();
    const parsed = JSON.parse(raw) as Partial<OpenTablesState>;
    const exists = OPEN_TABLES_EVENTS.some((e) => e.id === parsed.selectedEventId);
    return {
      ...createInitialEventsState(),
      ...parsed,
      selectedEventId: exists
        ? (parsed.selectedEventId as string)
        : OPEN_TABLES_EVENTS[0].id,
      reservations: parsed.reservations ?? {},
    };
  } catch {
    return createInitialEventsState();
  }
}

export function saveEventsState(state: OpenTablesState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or private-mode errors
  }
}
