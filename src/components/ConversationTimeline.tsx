import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, UserPlus } from 'lucide-react';
import { DerivedTableView } from '../state/eventsState';
import { RoundId } from '../types/events';

interface ConversationTimelineProps {
  view: DerivedTableView;
  selectedRoundId: RoundId;
  onSelectRound: (roundId: RoundId) => void;
  focusedPeerId: string | null;
  onFocusPeer: (id: string | null) => void;
  onToggleConnectPeer: (peerId: string) => void;
}

const ROUND_NUMS = ['①', '②', '③'];

export function ConversationTimeline({
  view,
  selectedRoundId,
  onSelectRound,
  focusedPeerId,
  onFocusPeer,
  onToggleConnectPeer,
}: ConversationTimelineProps) {
  const { event, round, activeGuest, openPeers, connectedPeerIds } = view;

  return (
    <div className="space-y-4">
      {/* Three-round interactive selector */}
      <div
        className="grid grid-cols-3 gap-1.5 rounded-xl border border-[#E2E5DF] bg-[#F4F6F1] p-1"
        role="tablist"
        aria-label="Conversation rounds"
      >
        {event.rounds.map((item, idx) => {
          const active = selectedRoundId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectRound(item.id)}
              className={`rounded-[9px] px-2 py-2 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#202321] ${
                active
                  ? 'bg-white text-[#202321] shadow-xs'
                  : 'text-[#626862] hover:text-[#202321]'
              }`}
            >
              <div className="flex items-center gap-1 text-[10.5px] font-semibold tabular-nums">
                <span>{ROUND_NUMS[idx]}</span>
                <span>{item.timeLabel}</span>
              </div>
              <p className="mt-0.5 truncate text-[11.5px] font-medium">
                {item.id === 'intern'
                  ? 'Former intern'
                  : item.id === 'hiring'
                    ? event.hiringSignal === 'recruiter'
                      ? 'Recruiter'
                      : event.hiringSignal === 'exploration'
                        ? 'Lead Q&A'
                        : 'Hiring mgr'
                    : 'Just students'}
              </p>
            </button>
          );
        })}
      </div>

      {/* Round Detail Card */}
      <AnimatePresence mode="wait">
        {activeGuest ? (
          <motion.div
            key={`${event.id}-detail-${round.id}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="rounded-xl border border-[#E2E5DF] bg-[#FBFCFA] p-4"
          >
            <div className="flex items-start gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold"
                style={{
                  backgroundColor: activeGuest.avatarBg,
                  color: activeGuest.avatarText,
                }}
              >
                {activeGuest.initials}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <p className="text-[14px] font-semibold text-[#202321]">
                    {activeGuest.name}
                  </p>
                  <span className="text-[12px] text-[#626862]">
                    {activeGuest.roleLabel}
                  </span>
                </div>
                <p className="text-[12px] text-[#626862]">
                  {activeGuest.schoolOrTeam}
                </p>

                {round.id === 'hiring' && event.activeRole && (
                  <div className="mt-2 inline-flex flex-wrap items-center gap-1.5 rounded-full bg-[#EAF5EF] px-2.5 py-0.5 text-[11px] font-medium text-[#19754D]">
                    <span>
                      {event.hiringSignal === 'recruiter'
                        ? 'Recruiter attending'
                        : 'Hiring this cycle'}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-0.5 underline decoration-[#19754D]/40 underline-offset-2">
                      {event.activeRole}
                      <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </div>
                )}

                {round.id === 'hiring' && event.hiringSignal === 'exploration' && (
                  <div className="mt-2 inline-flex items-center rounded-full bg-[#F1F3EE] px-2.5 py-0.5 text-[11px] font-medium text-[#626862]">
                    No active opening · No-pitch Q&amp;A
                  </div>
                )}
              </div>
            </div>

            <p className="mt-3 text-[13px] leading-relaxed text-[#202321]">
              {activeGuest.note}
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {round.topics.map((topic) => (
                <span
                  key={topic}
                  className="rounded-full border border-[#E2E5DF] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#626862]"
                >
                  {topic}
                </span>
              ))}
            </div>

            <p className="mt-2.5 text-[11.5px] text-[#626862]">{round.promptNote}</p>
          </motion.div>
        ) : (
          <motion.div
            key={`${event.id}-detail-students`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="space-y-2.5 rounded-xl border border-[#E2E5DF] bg-[#FBFCFA] p-4"
          >
            <div className="flex items-center justify-between">
              <p className="text-[12.5px] font-semibold text-[#202321]">
                Peers open to connecting ({openPeers.length})
              </p>
              <span className="text-[11px] text-[#626862]">Opt-in only</span>
            </div>

            <div className="space-y-2 max-h-[210px] overflow-y-auto pr-0.5">
              {openPeers.map((peer) => {
                const isConnected = connectedPeerIds.includes(peer.id);
                const isFocused = focusedPeerId === peer.id;
                return (
                  <div
                    key={peer.id}
                    onMouseEnter={() => onFocusPeer(peer.id)}
                    onMouseLeave={() => onFocusPeer(null)}
                    className={`rounded-xl border p-3 transition-colors ${
                      isFocused
                        ? 'border-[#202321] bg-white'
                        : 'border-[#E7EAE4] bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10.5px] font-semibold"
                          style={{
                            backgroundColor: peer.avatarBg,
                            color: peer.avatarText,
                          }}
                        >
                          {peer.initials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-[#202321]">
                            {peer.name}
                          </p>
                          <p className="truncate text-[11px] text-[#626862]">
                            {peer.roleLabel}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onToggleConnectPeer(peer.id)}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          isConnected
                            ? 'bg-[#D3FB52] text-[#202321]'
                            : 'border border-[#E2E5DF] bg-[#F7F8F5] text-[#202321] hover:border-[#202321]'
                        }`}
                      >
                        {isConnected ? (
                          <>
                            <Check className="h-3 w-3 stroke-[2.5]" />
                            Say hi sent
                          </>
                        ) : (
                          <>
                            <UserPlus className="h-3 w-3" />
                            Say hi
                          </>
                        )}
                      </button>
                    </div>
                    <p className="mt-2 text-[12px] leading-snug text-[#434943]">
                      {peer.note}
                    </p>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
