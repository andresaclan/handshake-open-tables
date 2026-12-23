import { AnimatePresence, motion } from 'framer-motion';
import { FileSpreadsheet, GraduationCap, X } from 'lucide-react';
import { PROJECT_FIXTURE, STUDENT_FIXTURE } from '../data/fixtures';

interface ProjectDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ProjectDrawer({ open, onClose }: ProjectDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-[#202321]/30 backdrop-blur-[1px]"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[520px] flex-col border-l border-[#E2E5DF] bg-white shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-label="Original project details"
          >
            <div className="flex items-center justify-between border-b border-[#E2E5DF] px-6 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#626862]">
                  Source coursework
                </p>
                <h2 className="text-[18px] font-semibold text-[#202321]">
                  {PROJECT_FIXTURE.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-2 text-[#626862] transition-colors hover:bg-[#F7F8F5] hover:text-[#202321]"
                aria-label="Close drawer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              <div className="flex items-center gap-3 rounded-xl border border-[#E2E5DF] bg-[#F7F8F5] p-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F3FBD9] text-[#202321]">
                  <GraduationCap className="h-4.5 w-4.5" />
                </span>
                <div className="text-[13px]">
                  <p className="font-semibold text-[#202321]">
                    {PROJECT_FIXTURE.course} · {PROJECT_FIXTURE.term}
                  </p>
                  <p className="text-[#626862]">
                    {STUDENT_FIXTURE.name} · {STUDENT_FIXTURE.school}
                  </p>
                </div>
              </div>

              <section>
                <h3 className="mb-1.5 text-[13px] font-semibold text-[#202321]">
                  Assignment brief
                </h3>
                <p className="text-[13.5px] leading-relaxed text-[#626862]">
                  {PROJECT_FIXTURE.summary}
                </p>
              </section>

              <section>
                <h3 className="mb-2 text-[13px] font-semibold text-[#202321]">
                  Student contribution
                </h3>
                <ul className="space-y-2 text-[13.5px] leading-relaxed text-[#202321]">
                  {PROJECT_FIXTURE.contribution.map((item) => (
                    <li key={item} className="flex gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#202321]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="flex items-center gap-1.5 text-[13px] font-semibold text-[#202321]">
                    <FileSpreadsheet className="h-4 w-4 text-[#19754D]" />
                    Dataset preview
                  </h3>
                  <span className="rounded-md bg-[#F7F8F5] px-2 py-0.5 font-mono text-[11px] text-[#626862]">
                    {PROJECT_FIXTURE.artifactName}
                  </span>
                </div>

                <div className="overflow-x-auto rounded-xl border border-[#E2E5DF]">
                  <table className="w-full text-left text-[12px]">
                    <thead className="bg-[#F7F8F5] text-[#626862]">
                      <tr>
                        <th className="px-3 py-2 font-medium">Variant</th>
                        <th className="px-3 py-2 font-medium">Week</th>
                        <th className="px-3 py-2 text-right font-medium">Exposed</th>
                        <th className="px-3 py-2 text-right font-medium">RSVPs</th>
                        <th className="px-3 py-2 text-right font-medium">Check-ins</th>
                        <th className="px-3 py-2 text-right font-medium">Flagged</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAECE7] tabular-nums">
                      {PROJECT_FIXTURE.datasetPreview.map((row) => (
                        <tr key={`${row.variant}-${row.cohortWeek}`}>
                          <td className="px-3 py-2 font-medium text-[#202321] whitespace-nowrap">
                            {row.variant}
                          </td>
                          <td className="px-3 py-2 text-[#626862] whitespace-nowrap">
                            {row.cohortWeek}
                          </td>
                          <td className="px-3 py-2 text-right text-[#626862]">
                            {row.exposed}
                          </td>
                          <td className="px-3 py-2 text-right text-[#202321]">
                            {row.rsvps}
                          </td>
                          <td className="px-3 py-2 text-right font-medium text-[#202321]">
                            {row.recordedAttendees}
                          </td>
                          <td
                            className={`px-3 py-2 text-right font-medium ${
                              row.missingCheckInsFlagged > 0
                                ? 'text-[#B94A38]'
                                : 'text-[#626862]'
                            }`}
                          >
                            {row.missingCheckInsFlagged}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-[11.5px] text-[#626862]">
                  Totals: Current flow 1,000 exposed / 300 RSVPs / 210 check-ins. One-tap RSVP 1,000 exposed / 420 RSVPs / 189 check-ins / 36 flagged.
                </p>
              </section>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
