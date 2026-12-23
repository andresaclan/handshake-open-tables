import { AnimatePresence, motion } from 'framer-motion';
import { Plus, UserCheck } from 'lucide-react';
import { DerivedTableView } from '../state/eventsState';
import { Participant } from '../types/events';

interface TablePreviewProps {
  view: DerivedTableView;
  focusedPeerId: string | null;
  onFocusPeer: (id: string | null) => void;
}

/**
 * Computes evenly balanced positions around a circular table.
 * When a guest is present, the guest anchors the top chair (-90deg)
 * and the 6 student seats sit cleanly around the remaining arc.
 * In the "Just students" round, students gently pull closer inward.
 */
function getStudentSeatPosition(
  seatIndex: number,
  isStudentOnlyRound: boolean,
): { x: number; y: number } {
  // Angles in degrees: 6 seats evenly distributed below/around the table
  const guestModeAngles = [145, 205, 35, 335, 95, 65];
  // Refined symmetry around bottom-left, left, top-right, right, bottom-center, bottom-right
  const symmetricAngles = [152, 206, 334, 28, 118, 62];
  const studentOnlyAngles = [150, 210, 330, 30, 116, 64];

  void guestModeAngles;
  const angleDeg = (isStudentOnlyRound ? studentOnlyAngles : symmetricAngles)[
    seatIndex % 6
  ];
  const rad = (angleDeg * Math.PI) / 180;
  // Pull slightly inward when guests step away to convey closeness
  const radius = isStudentOnlyRound ? 35.5 : 41.5;

  return {
    x: 50 + radius * Math.cos(rad),
    y: 52 + radius * Math.sin(rad),
  };
}

function PortraitBubble({
  participant,
  size = 'md',
  isCurrentUser = false,
  isFocused = false,
}: {
  participant: Participant;
  size?: 'sm' | 'md' | 'lg';
  isCurrentUser?: boolean;
  isFocused?: boolean;
}) {
  const dims =
    size === 'lg'
      ? 'h-12 w-12 text-[13px]'
      : size === 'sm'
        ? 'h-9 w-9 text-[11px]'
        : 'h-10 w-10 text-[12px]';

  return (
    <div
      className={`flex ${dims} items-center justify-center rounded-full font-semibold shadow-sm transition-all ${
        isCurrentUser
          ? 'ring-2 ring-[#D3FB52] ring-offset-2 ring-offset-[#F7F8F5]'
          : isFocused
            ? 'ring-2 ring-[#202321] ring-offset-2 ring-offset-[#F7F8F5]'
            : 'ring-2 ring-white'
      }`}
      style={{
        backgroundColor: participant.avatarBg,
        color: participant.avatarText,
      }}
    >
      {participant.initials}
    </div>
  );
}

export function TablePreview({
  view,
  focusedPeerId,
  onFocusPeer,
}: TablePreviewProps) {
  const { event, round, activeGuest, seatedStudents, isReserved } = view;
  const isStudentOnly = round.id === 'students';

  // Fixed 6 slots around the table
  const slots = Array.from({ length: event.capacity }, (_, idx) => {
    return seatedStudents[idx] ?? null;
  });

  // First empty slot becomes the highlighted "+ You" seat when not yet reserved
  const firstEmptyIdx = isReserved
    ? -1
    : slots.findIndex((s) => s === null);

  return (
    <div className="relative mx-auto aspect-[1/0.86] w-full max-w-[360px] select-none">
      {/* Subtle floor glow / round table surface */}
      <motion.div
        animate={{
          scale: isStudentOnly ? 0.94 : 1,
        }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        className="absolute left-1/2 top-[52%] flex h-[54%] w-[54%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-[#D9DDD4] bg-[#F2F4EE] text-center shadow-[inset_0_2px_10px_rgba(32,35,33,0.04)]"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#626862]">
          {event.tableNumber}
        </span>
        <span className="mt-0.5 text-[12px] font-semibold text-[#202321]">
          {round.id === 'students'
            ? 'Peers only'
            : round.id === 'hiring'
              ? event.hiringSignal === 'recruiter'
                ? 'Recruiter Q&A'
                : event.hiringSignal === 'exploration'
                  ? 'Exploration'
                  : 'Hiring chat'
              : 'Honest take'}
        </span>
        <span className="mt-0.5 text-[10.5px] text-[#626862] tabular-nums">
          {view.seatsTaken} of {event.capacity} students
        </span>
      </motion.div>

      {/* Rotating Guest Chair (Top Anchor) */}
      <div className="absolute left-1/2 top-[9%] z-20 -translate-x-1/2 -translate-y-1/2">
        <AnimatePresence mode="wait">
          {activeGuest ? (
            <motion.div
              key={`${event.id}-guest-${activeGuest.id}`}
              initial={{ opacity: 0, y: -18, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.88 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              className="flex flex-col items-center"
            >
              <PortraitBubble participant={activeGuest} size="lg" />
              <div className="mt-1.5 flex items-center gap-1 rounded-full border border-[#E2E5DF] bg-white px-2.5 py-0.5 shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-[#19754D]" />
                <span className="text-[11px] font-semibold text-[#202321] whitespace-nowrap">
                  {activeGuest.firstName}
                </span>
                <span className="text-[10.5px] text-[#626862] whitespace-nowrap">
                  {round.id === 'intern' ? '· Insider' : '· Guest'}
                </span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={`${event.id}-guest-none`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-1.5 rounded-full border border-dashed border-[#C7CCC2] bg-white/90 px-3 py-1 text-[11px] font-medium text-[#626862]"
            >
              <UserCheck className="h-3.5 w-3.5 text-[#19754D]" />
              Guest stepped out
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Six Stable Student Seats around the table */}
      {slots.map((student, idx) => {
        const pos = getStudentSeatPosition(idx, isStudentOnly);
        const isYourOpenSeat = !student && idx === firstEmptyIdx;
        const isMe = student?.id === 'me-you';
        const isFocused = Boolean(student && focusedPeerId === student.id);

        return (
          <motion.div
            key={`${event.id}-slot-${idx}`}
            layout
            animate={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
            }}
            transition={{ type: 'spring', stiffness: 210, damping: 24 }}
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
          >
            {student ? (
              <motion.button
                type="button"
                layoutId={isMe ? `me-avatar-${event.id}` : `peer-${event.id}-${student.id}`}
                initial={isMe ? { scale: 0.5, opacity: 0 } : false}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                onClick={() =>
                  onFocusPeer(focusedPeerId === student.id ? null : student.id)
                }
                className="group flex flex-col items-center focus:outline-none"
                title={`${student.name} — ${student.roleLabel}`}
              >
                <PortraitBubble
                  participant={student}
                  size="md"
                  isCurrentUser={isMe}
                  isFocused={isFocused}
                />
                <span
                  className={`mt-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap transition-colors ${
                    isMe
                      ? 'bg-[#D3FB52] font-semibold text-[#202321]'
                      : isFocused
                        ? 'bg-[#202321] text-white'
                        : 'bg-white/95 text-[#202321] shadow-2xs group-hover:bg-[#F3FBD9]'
                  }`}
                >
                  {isMe ? 'You' : student.firstName}
                </span>
              </motion.button>
            ) : isYourOpenSeat ? (
              <div className="flex flex-col items-center">
                <motion.div
                  animate={{ scale: [1, 1.04, 1] }}
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-dashed border-[#8DB51A] bg-[#F3FBD9] text-[#202321]"
                >
                  <Plus className="h-4 w-4 stroke-[2.2]" />
                </motion.div>
                <span className="mt-1 rounded-full bg-[#D3FB52] px-2 py-0.5 text-[10.5px] font-semibold text-[#202321] whitespace-nowrap">
                  Your seat
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center opacity-70">
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-[#C7CCC2] bg-white/70" />
                <span className="mt-1 text-[10px] text-[#8E948E]">Open</span>
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
