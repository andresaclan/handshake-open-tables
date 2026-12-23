import { Check, MapPin, Video } from 'lucide-react';
import { getSeatLabel } from '../state/eventsState';
import { OpenTableEvent, ReservationRecord } from '../types/events';
import { deriveTableView } from '../state/eventsState';

interface EventCardProps {
  event: OpenTableEvent;
  selected: boolean;
  reservation?: ReservationRecord;
  onSelect: () => void;
}

export function EventCard({
  event,
  selected,
  reservation,
  onSelect,
}: EventCardProps) {
  const view = deriveTableView(event, 'intern', reservation);
  const seatLabel = getSeatLabel(view);

  const signalBadgeClass =
    event.hiringSignal === 'hiring_manager'
      ? 'bg-[#EAF5EF] text-[#19754D]'
      : event.hiringSignal === 'recruiter'
        ? 'bg-[#F0F2F5] text-[#45505C]'
        : 'bg-[#F4F3EE] text-[#626862]';

  const seatBadgeClass = view.isReserved
    ? 'bg-[#D3FB52] text-[#202321] font-semibold'
    : view.isWaitlisted
      ? 'bg-[#F3FBD9] text-[#202321]'
      : view.seatsRemaining === 0 || event.isWaitlist
        ? 'bg-[#F1F3EE] text-[#626862]'
        : view.seatsRemaining <= 2
          ? 'bg-[#FCEEEB] text-[#B94A38]'
          : 'bg-[#F3FBD9] text-[#202321]';

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={`group w-full rounded-[16px] border p-4 text-left transition-all sm:p-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#202321] ${
        selected
          ? 'border-[#202321] bg-white shadow-[0_6px_22px_rgba(32,35,33,0.07)]'
          : 'border-[#E2E5DF] bg-white hover:border-[#C2C7BD]'
      }`}
    >
      {/* Top row: Company mark + Time + Seat badge */}
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E2E5DF] text-[13px] font-bold"
            style={{
              backgroundColor: event.companyBg,
              color: event.companyText,
            }}
          >
            {event.companyMark}
          </span>
          <div className="min-w-0">
            <p className="text-[13.5px] font-semibold text-[#202321] truncate">
              {event.company}
            </p>
            <p className="flex items-center gap-1.5 text-[12px] text-[#626862]">
              <span>{event.whenLabel}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                {event.format === 'In person' ? (
                  <MapPin className="h-3 w-3" />
                ) : (
                  <Video className="h-3 w-3" />
                )}
                {event.format}
              </span>
            </p>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-medium tabular-nums ${seatBadgeClass}`}
        >
          {view.isReserved && <Check className="h-3 w-3 stroke-[2.5]" />}
          {seatLabel}
        </span>
      </div>

      {/* Title */}
      <h3 className="text-[17px] font-semibold tracking-tight text-[#202321] group-hover:underline decoration-[#C8CDC3] underline-offset-4">
        {event.title}
      </h3>

      {/* People FIRST — more prominent than company logos */}
      <div className="mt-3.5 space-y-2 rounded-xl border border-[#ECEFE9] bg-[#FBFCFA] p-3">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10.5px] font-semibold"
            style={{
              backgroundColor: event.hiringGuest.avatarBg,
              color: event.hiringGuest.avatarText,
            }}
          >
            {event.hiringGuest.initials}
          </span>
          <p className="text-[13px] text-[#202321] truncate">
            <span className="font-semibold">{event.hiringGuest.name}</span>{' '}
            <span className="text-[#626862]">· {event.hiringGuest.roleLabel}</span>
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10.5px] font-semibold"
            style={{
              backgroundColor: event.insiderGuest.avatarBg,
              color: event.insiderGuest.avatarText,
            }}
          >
            {event.insiderGuest.initials}
          </span>
          <p className="text-[13px] text-[#202321] truncate">
            <span className="font-semibold">{event.insiderGuest.name}</span>{' '}
            <span className="text-[#626862]">· {event.insiderGuest.roleLabel}</span>
          </p>
        </div>
      </div>

      {/* Honest hiring signal + Peers going */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11.5px] font-medium ${signalBadgeClass}`}
        >
          {event.hiringSignalLabel}
        </span>

        <div className="flex items-center gap-2">
          <div className="flex -space-x-1.5">
            {view.seatedStudents.slice(0, 4).map((student) => (
              <span
                key={student.id}
                className="flex h-6 w-6 items-center justify-center rounded-full text-[9px] font-semibold ring-2 ring-white"
                style={{
                  backgroundColor: student.avatarBg,
                  color: student.avatarText,
                }}
              >
                {student.initials}
              </span>
            ))}
            {view.seatedStudents.length > 4 && (
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#EEF0EC] text-[9.5px] font-semibold text-[#202321] ring-2 ring-white">
                +{view.seatedStudents.length - 4}
              </span>
            )}
          </div>
          <span className="text-[12px] text-[#626862] tabular-nums">
            {view.seatsTaken} of {event.capacity} going
          </span>
        </div>
      </div>
    </button>
  );
}
