import { FlaskConical } from 'lucide-react';
import { STUDENT_FIXTURE } from '../data/fixtures';

interface NavbarProps {
  onReset: () => void;
}

export function Navbar({ onReset }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 h-[68px] border-b border-[#E2E5DF] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-7">
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#202321] rounded-lg"
            title="Reset prototype"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#D3FB52] text-[17px] font-bold leading-none text-[#202321] tracking-tight">
              h
            </span>
            <span className="text-[17px] font-semibold tracking-tight text-[#202321]">
              Handshake
            </span>
          </button>

          <nav className="hidden items-center gap-6 text-[14px] font-medium text-[#626862] md:flex">
            <span className="text-[#202321] relative py-5">
              Jobs
              <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[#202321]" />
            </span>
            <span className="cursor-default select-none opacity-75">Feed</span>
            <span className="cursor-default select-none opacity-75">Messages</span>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D8DCD3] bg-[#F7F8F5] px-3 py-1 text-[12px] font-medium text-[#4A504B]"
            role="status"
          >
            <FlaskConical className="h-3.5 w-3.5 text-[#19754D]" aria-hidden="true" />
            <span className="hidden sm:inline">Prototype with made-up data</span>
            <span className="sm:hidden">Made-up data</span>
          </span>

          <div
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E5DF] bg-[#F3FBD9] text-[12px] font-semibold text-[#202321]"
            title={`${STUDENT_FIXTURE.name} · ${STUDENT_FIXTURE.school}`}
          >
            {STUDENT_FIXTURE.initials}
          </div>
        </div>
      </div>
    </header>
  );
}
