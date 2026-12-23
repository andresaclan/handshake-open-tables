import { useEffect, useMemo, useState } from 'react';
import { CalendarX2, RotateCcw, SlidersHorizontal, Users } from 'lucide-react';
import {
  FORMAT_OPTIONS,
  OPEN_TABLES_EVENTS,
  TRACK_OPTIONS,
} from './data/events';
import {
  createInitialEventsState,
  deriveTableView,
  loadEventsState,
  saveEventsState,
} from './state/eventsState';
import { EventFormat, EventTrack, OpenTablesState, RoundId } from './types/events';
import { Navbar } from './components/Navbar';
import { EventCard } from './components/EventCard';
import { ReservationPanel } from './components/ReservationPanel';

export default function App() {
  const [state, setState] = useState<OpenTablesState>(() => loadEventsState());
  const [focusedPeerId, setFocusedPeerId] = useState<string | null>(null);

  useEffect(() => {
    saveEventsState(state);
  }, [state]);

  const reservedCount = Object.values(state.reservations).filter(
    (r) => r.status === 'reserved' || r.status === 'waitlist',
  ).length;

  const filteredEvents = useMemo(() => {
    return OPEN_TABLES_EVENTS.filter((event) => {
      if (state.tab === 'mine') {
        const res = state.reservations[event.id];
        if (!res) return false;
      }
      if (state.trackFilter !== 'All tracks' && event.track !== state.trackFilter) {
        return false;
      }
      if (state.formatFilter !== 'All formats' && event.format !== state.formatFilter) {
        return false;
      }
      if (state.hiringOnly && event.hiringSignal === 'exploration') {
        return false;
      }
      return true;
    });
  }, [state.tab, state.trackFilter, state.formatFilter, state.hiringOnly, state.reservations]);

  const selectedEvent = useMemo(() => {
    return (
      filteredEvents.find((e) => e.id === state.selectedEventId) ??
      filteredEvents[0] ??
      OPEN_TABLES_EVENTS.find((e) => e.id === state.selectedEventId) ??
      OPEN_TABLES_EVENTS[0]
    );
  }, [filteredEvents, state.selectedEventId]);

  const tableView = useMemo(
    () =>
      deriveTableView(
        selectedEvent,
        state.selectedRoundId,
        state.reservations[selectedEvent.id],
      ),
    [selectedEvent, state.selectedRoundId, state.reservations],
  );

  function handleSelectEvent(eventId: string) {
    setFocusedPeerId(null);
    setState((prev) => ({
      ...prev,
      selectedEventId: eventId,
      selectedRoundId: 'intern',
    }));
  }

  function handleSelectRound(roundId: RoundId) {
    setFocusedPeerId(null);
    setState((prev) => ({ ...prev, selectedRoundId: roundId }));
  }

  function handleReserve() {
    const isWaitlist =
      tableView.seatsRemaining === 0 || Boolean(selectedEvent.isWaitlist);
    setState((prev) => ({
      ...prev,
      reservations: {
        ...prev.reservations,
        [selectedEvent.id]: {
          eventId: selectedEvent.id,
          status: isWaitlist ? 'waitlist' : 'reserved',
          reservedAt: new Date().toISOString(),
          walkInStatus: 'none',
          connectedPeerIds:
            prev.reservations[selectedEvent.id]?.connectedPeerIds ?? [],
        },
      },
    }));
  }

  function handleCancelReservation() {
    setState((prev) => {
      const next = { ...prev.reservations };
      delete next[selectedEvent.id];
      return { ...prev, reservations: next };
    });
  }

  function handleWalkInResponse(choice: 'interested' | 'later') {
    setState((prev) => {
      const current = prev.reservations[selectedEvent.id];
      if (!current) return prev;
      return {
        ...prev,
        reservations: {
          ...prev.reservations,
          [selectedEvent.id]: {
            ...current,
            walkInStatus: choice,
          },
        },
      };
    });
  }

  function handleToggleConnectPeer(peerId: string) {
    setState((prev) => {
      const current = prev.reservations[selectedEvent.id] ?? {
        eventId: selectedEvent.id,
        status: 'reserved' as const,
        reservedAt: new Date().toISOString(),
        walkInStatus: 'none' as const,
        connectedPeerIds: [],
      };
      const exists = current.connectedPeerIds.includes(peerId);
      const nextConnected = exists
        ? current.connectedPeerIds.filter((id) => id !== peerId)
        : [...current.connectedPeerIds, peerId];

      return {
        ...prev,
        reservations: {
          ...prev.reservations,
          [selectedEvent.id]: {
            ...current,
            connectedPeerIds: nextConnected,
          },
        },
      };
    });
  }

  function handleReset() {
    setFocusedPeerId(null);
    setState(createInitialEventsState());
  }

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#202321]">
      <Navbar
        onReset={handleReset}
        reservedCount={reservedCount}
        onGoToMine={() => setState((prev) => ({ ...prev, tab: 'mine' }))}
      />

      <main className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6 sm:py-8">
        {/* Page Heading */}
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[30px] font-semibold tracking-[-0.025em] text-[#202321] sm:text-[36px] sm:leading-[1.1]">
              Events
            </h1>
            <p className="mt-1 text-[15px] text-[#626862]">
              Meet the people behind the jobs — 6 students, 1 former intern, 1 guest.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E5DF] bg-white px-3 py-1.5 text-[12px] font-medium text-[#626862] transition-colors hover:bg-[#EEF0EA] hover:text-[#202321]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset demo
          </button>
        </div>

        {/* Primary Tabs + Filter Row */}
        <div className="mb-6 space-y-3 border-b border-[#E2E5DF] pb-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'open', label: 'Open tables' },
                { id: 'all', label: 'All events' },
                {
                  id: 'mine',
                  label: reservedCount > 0 ? `My tables (${reservedCount})` : 'My tables',
                },
              ] as const
            ).map((tab) => {
              const active = state.tab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, tab: tab.id }))}
                  className={`rounded-full px-4 py-1.5 text-[13.5px] font-medium transition-colors ${
                    active
                      ? 'bg-[#202321] text-white'
                      : 'text-[#626862] hover:bg-[#ECEFE9] hover:text-[#202321]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by track"
              value={state.trackFilter}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  trackFilter: e.target.value as EventTrack,
                }))
              }
              className="rounded-full border border-[#D8DCD3] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#202321] focus:border-[#202321] focus:outline-none"
            >
              {TRACK_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by format"
              value={state.formatFilter}
              onChange={(e) =>
                setState((prev) => ({
                  ...prev,
                  formatFilter: e.target.value as EventFormat,
                }))
              }
              className="rounded-full border border-[#D8DCD3] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#202321] focus:border-[#202321] focus:outline-none"
            >
              {FORMAT_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            <button
              type="button"
              aria-pressed={state.hiringOnly}
              onClick={() =>
                setState((prev) => ({ ...prev, hiringOnly: !prev.hiringOnly }))
              }
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                state.hiringOnly
                  ? 'border-[#202321] bg-[#F3FBD9] text-[#202321]'
                  : 'border-[#D8DCD3] bg-white text-[#202321] hover:border-[#202321]'
              }`}
            >
              <SlidersHorizontal className="h-3 w-3" />
              Active roles only
            </button>
          </div>
        </div>

        {/* 55 / 45 Master-Detail Split */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] lg:items-start">
          {/* Left: Event Cards */}
          <section className="space-y-3" aria-label="Available open tables">
            {filteredEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-[18px] border border-dashed border-[#D3D7CE] bg-white px-6 py-14 text-center">
                <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#F3FBD9] text-[#202321]">
                  {state.tab === 'mine' ? (
                    <Users className="h-5 w-5" />
                  ) : (
                    <CalendarX2 className="h-5 w-5" />
                  )}
                </span>
                <h2 className="text-[16px] font-semibold text-[#202321]">
                  {state.tab === 'mine'
                    ? 'No tables saved yet'
                    : 'No tables match these filters'}
                </h2>
                <p className="mt-1 max-w-sm text-[13.5px] text-[#626862]">
                  {state.tab === 'mine'
                    ? 'Pick an Open Table and reserve a seat to see it here.'
                    : 'Try clearing a filter to see more small-group conversations this week.'}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      tab: 'open',
                      trackFilter: 'All tracks',
                      formatFilter: 'All formats',
                      hiringOnly: false,
                    }))
                  }
                  className="mt-4 rounded-[10px] bg-[#D3FB52] px-4 py-2 text-[13px] font-semibold text-[#202321] hover:bg-[#C6F042]"
                >
                  Browse open tables
                </button>
              </div>
            ) : (
              filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  selected={event.id === selectedEvent.id}
                  reservation={state.reservations[event.id]}
                  onSelect={() => handleSelectEvent(event.id)}
                />
              ))
            )}
          </section>

          {/* Right: Sticky Rotating Table Preview */}
          <ReservationPanel
            view={tableView}
            selectedRoundId={state.selectedRoundId}
            onSelectRound={handleSelectRound}
            focusedPeerId={focusedPeerId}
            onFocusPeer={setFocusedPeerId}
            onReserve={handleReserve}
            onCancelReservation={handleCancelReservation}
            onWalkInResponse={handleWalkInResponse}
            onToggleConnectPeer={handleToggleConnectPeer}
          />
        </div>
      </main>
    </div>
  );
}
