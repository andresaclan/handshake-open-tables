import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Clock,
  Footprints,
  MapPin,
  Video,
} from 'lucide-react';
import { DerivedTableView, getSeatLabel } from '../state/eventsState';
import { RoundId } from '../types/events';
import { TablePreview } from './TablePreview';
import { ConversationTimeline } from './ConversationTimeline';

interface ReservationPanelProps {
  view: DerivedTableView;
  selectedRoundId: RoundId;
  onSelectRound: (roundId: RoundId) => void;
  focusedPeerId: string | null;
  onFocusPeer: (id: string | null) => void;
  onReserve: () => void;
  onCancelReservation: () => void;
  onWalkInResponse: (choice: 'interested' | 'later') => void;
  onToggleConnectPeer: (peerId: string) => void;
}

export function ReservationPanel({
  view,
  selectedRoundId,
  onSelectRound,
  focusedPeerId,
  onFocusPeer,
  onReserve,
  onCancelReservation,
  onWalkInResponse,
  onToggleConnectPeer,
}: ReservationPanelProps) {
  const { event, isReserved, isWaitlisted, walkInBuddy, walkInStatus } = view;
  const isFullWaitlist =
    !isReserved && (view.seatsRemaining === 0 || Boolean(event.isWaitlist));

  return (
    <aside className="lg:sticky lg:top-[92px]">
      <div className="rounded-[20px] border border-[#E2E5DF] bg-white p-5 sm:p-6 shadow-[0_6px_28px_rgba(32,35,33,0.05)]">
        {/* Header */}
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#626862]">
              {event.whenLabel}
            </p>
            <h2 className="mt-0.5 text-[19px] font-semibold tracking-tight text-[#202321]">
              {event.title}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-[#626862]">
              {event.format === 'In person' ? (
                <MapPin className="h-3.5 w-3.5" />
              ) : (
                <Video className="h-3.5 w-3.5" />
              )}
              {event.location}
            </p>
          </div>
        </div>

        {/* Centerpiece: Interactive Rotating Table */}
        <div className="my-2 rounded-2xl border border-[#ECEFE9] bg-[#F7F8F5] px-3 pt-4 pb-3">
          <TablePreview
            view={view}
            focusedPeerId={focusedPeerId}
            onFocusPeer={onFocusPeer}
          />
          <p className="mt-1 text-center text-[11px] text-[#626862]">
            {isReserved
              ? 'Your seat is saved. Switch rounds below to preview who rotates in.'
              : 'Preview the room: students stay together while guests rotate.'}
          </p>
        </div>

        {/* Interactive 3-Round Timeline */}
        <div className="mt-4">
          <ConversationTimeline
            view={view}
            selectedRoundId={selectedRoundId}
            onSelectRound={onSelectRound}
            focusedPeerId={focusedPeerId}
            onFocusPeer={onFocusPeer}
            onToggleConnectPeer={onToggleConnectPeer}
          />
        </div>

        {/* Primary Action */}
        <div className="mt-5 space-y-2">
          {isReserved ? (
            <div className="flex items-center gap-2">
              <div className="flex flex-1 items-center justify-center gap-2 rounded-[12px] border border-[#B9DC45] bg-[#F3FBD9] px-4 py-3 text-[14px] font-semibold text-[#202321]">
                <Check className="h-4 w-4 stroke-[2.5] text-[#19754D]" />
                You&apos;re going · {event.tableNumber}
              </div>
              <button
                type="button"
                onClick={onCancelReservation}
                className="rounded-[12px] border border-[#E2E5DF] bg-white px-3 py-3 text-[12.5px] font-medium text-[#626862] transition-colors hover:bg-[#F7F8F5] hover:text-[#202321]"
              >
                Leave
              </button>
            </div>
          ) : isWaitlisted ? (
            <div className="flex items-center gap-2">
              <div className="flex flex-1 items-center justify-center gap-2 rounded-[12px] border border-[#E2E5DF] bg-[#F7F8F5] px-4 py-3 text-[14px] font-semibold text-[#202321]">
                <Clock className="h-4 w-4 text-[#626862]" />
                On waitlist (#{(event.waitlistCount ?? 0) + 1})
              </div>
              <button
                type="button"
                onClick={onCancelReservation}
                className="rounded-[12px] border border-[#E2E5DF] bg-white px-3 py-3 text-[12.5px] font-medium text-[#626862] hover:bg-[#F7F8F5]"
              >
                Leave
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onReserve}
              className={`flex w-full items-center justify-center gap-2 rounded-[12px] px-4 py-3 text-[14.5px] font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#202321] ${
                isFullWaitlist
                  ? 'border border-[#202321] bg-white text-[#202321] hover:bg-[#F7F8F5]'
                  : 'bg-[#D3FB52] text-[#202321] hover:bg-[#C6F042]'
              }`}
            >
              {isFullWaitlist ? 'Join waitlist' : 'Reserve a seat'}
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          <p className="text-center text-[11.5px] text-[#626862]">
            {isReserved
              ? `${getSeatLabel(view)} · Reconfirmation required 2 hrs prior`
              : isFullWaitlist
                ? 'Auto-promoted if a seat opens · Fair single-session limit'
                : 'Free · No application · No attendance score'}
          </p>
        </div>

        {/* Emotional Payoff: "Want to walk in together?" */}
        <AnimatePresence>
          {isReserved && walkInBuddy && (
            <motion.div
              initial={{ opacity: 0, y: 10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -6, height: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className="overflow-hidden"
            >
              <div className="mt-4 rounded-2xl border border-[#B9DC45] bg-[#F3FBD9] p-4">
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ring-2 ring-white"
                    style={{
                      backgroundColor: walkInBuddy.avatarBg,
                      color: walkInBuddy.avatarText,
                    }}
                  >
                    {walkInBuddy.initials}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-[13.5px] font-semibold text-[#202321]">
                      <Footprints className="h-3.5 w-3.5 text-[#19754D]" />
                      {walkInStatus === 'interested'
                        ? `You and ${walkInBuddy.firstName} are paired up`
                        : 'Want to walk in together?'}
                    </p>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-[#434943]">
                      {walkInStatus === 'interested'
                        ? `We’ll send ${walkInBuddy.firstName} a low-pressure heads-up so neither of you walks in alone.`
                        : walkInBuddy.walkInPrompt ??
                          `${walkInBuddy.firstName} is also attending for the first time.`}
                    </p>

                    {walkInStatus === 'none' && (
                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onWalkInResponse('interested')}
                          className="rounded-[9px] bg-[#202321] px-3 py-1.5 text-[12px] font-semibold text-[#D3FB52] transition-colors hover:bg-[#313632]"
                        >
                          I&apos;m interested
                        </button>
                        <button
                          type="button"
                          onClick={() => onWalkInResponse('later')}
                          className="rounded-[9px] px-3 py-1.5 text-[12px] font-medium text-[#434943] hover:bg-white/60"
                        >
                          Maybe later
                        </button>
                      </div>
                    )}

                    {walkInStatus === 'later' && (
                      <p className="mt-2 text-[11.5px] text-[#626862]">
                        No worries — you can still say hi during the last 10 minutes.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </aside>
  );
}
