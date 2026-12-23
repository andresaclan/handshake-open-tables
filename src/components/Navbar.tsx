import { FlaskConical, Bell } from 'lucide-react';
import { CURRENT_USER } from '../data/events';

interface NavbarProps {
  onReset: () => void;
  reservedCount: number;
  onGoToMine: () => void;
}

export function Navbar({ onReset, reservedCount, onGoToMine }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 h-[68px] border-b border-[#E2E5DF] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1180px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-7">
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#202321] rounded-lg"
            title="Reset demo state"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D3FB52] text-[17px] font-bold leading-none text-[#202321] tracking-tight">
              h
            </span>
            <span className="text-[17px] font-semibold tracking-tight text-[#202321]">
              Handshake
            </span>
          </button>

          <nav className="hidden items-center gap-6 text-[14px] font-medium text-[#626862] md:flex">
            <span className="cursor-default select-none opacity-75">Home</span>
            <span className="cursor-default select-none opacity-75">Jobs</span>
            <span className="relative py-5 text-[#202321]">
              Events
              <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#202321]" />
            </span>
            <span className="cursor-default select-none opacity-75">Employers</span>
          </nav>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D8DCD3] bg-[#F7F8F5] px-2.5 py-1 text-[11.5px] font-medium text-[#4A504B] sm:px-3 sm:text-[12px]"
            role="status"
          >
            <FlaskConical className="h-3.5 w-3.5 text-[#19754D]" aria-hidden="true" />
            <span className="hidden sm:inline">Prototype with made-up data</span>
            <span className="sm:hidden">Made-up data</span>
          </span>

          <button
            type="button"
            onClick={onGoToMine}
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-[#626862] transition-colors hover:bg-[#F7F8F5] hover:text-[#202321]"
            title="View your reserved tables"
            aria-label="Your saved events"
          >
            <Bell className="h-4.5 w-4.5" />
            {reservedCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#19754D] ring-2 ring-white" />
            )}
          </button>

          <div
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#202321] text-[12px] font-semibold text-[#D3FB52]"
            title={CURRENT_USER.schoolOrTeam}
          >
            {CURRENT_USER.initials}
          </div>
        </div>
      </div>
    </header>
  );
}
