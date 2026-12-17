import type { DocKind, DocumentPreset } from '../types';
import { EXAMS } from '../data/presets';
import { ratioLabel } from '../lib/ratio';
import {
  IconCamera,
  IconDocument,
  IconFingerprint,
  IconPen,
  IconSliders,
} from './icons';

interface Props {
  selectedExamId: string | null;
  isCustomizeSelected?: boolean;
  onSelect: (examId: string) => void;
  onSelectCustomize: () => void;
}

function examTitleClass(id: string): string {
  if (id === 'deled') return 'text-xl font-extrabold tracking-tight text-[#1D4ED8]';
  if (id === 'ukpsc' || id === 'uksssc' || id === 'ssc') {
    return 'text-2xl font-black tracking-tight text-[#39FF14] text-stroke-black-title';
  }
  return 'text-xl font-extrabold tracking-tight text-black';
}

function DocKindIcon({ kind }: { kind: DocKind }) {
  const cls = 'h-4 w-4 shrink-0 text-neutral-500';
  if (kind === 'photo') return <IconCamera className={cls} />;
  if (kind === 'signature') return <IconPen className={cls} />;
  if (kind === 'thumb') return <IconFingerprint className={cls} />;
  return <IconSliders className={cls} />;
}

function statusBadgeLabel(doc: DocumentPreset): string {
  if (doc.status === 'info') {
    if (doc.kind === 'thumb') return 'Not applicable';
    if (doc.kind === 'photo') return 'Live camera';
    return 'Notice';
  }
  return 'Custom Size';
}

export default function StepExam({
  selectedExamId,
  isCustomizeSelected = false,
  onSelect,
  onSelectCustomize,
}: Props) {
  return (
    <div>
      {/* Top Customize Image Card */}
      <button
        type="button"
        aria-pressed={isCustomizeSelected}
        onClick={onSelectCustomize}
        className={`card group flex w-full flex-col justify-between overflow-hidden border-2 border-black bg-white p-0 text-left shadow-sm transition-all duration-200 hover:-translate-y-1.5 hover:bg-yellow-100/90 hover:ring-4 hover:ring-yellow-400 hover:shadow-[0_12px_30px_rgba(234,179,8,0.45)] active:translate-y-0 active:scale-[0.99] ${
          isCustomizeSelected ? 'ring-2 ring-yellow-400 ring-offset-2' : ''
        }`}
      >
        <div className="w-full p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-2 border-black bg-yellow-400 text-black">
                <IconSliders className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-black">Customize Image</h2>
                <p className="mt-0.5 text-sm text-neutral-600">
                  Set your own exact pixel size, aspect ratio, target file size and output format.
                </p>
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center rounded-full bg-yellow-300 px-2.5 py-0.5 text-xs font-semibold text-black">
              Any Portal / Custom
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="chip border border-neutral-300 bg-neutral-100 text-neutral-800">
              Width × Height
            </span>
            <span className="chip border border-neutral-300 bg-neutral-100 text-neutral-800">
              Aspect Ratio
            </span>
            <span className="chip border border-neutral-300 bg-neutral-100 text-neutral-800">
              Target KB
            </span>
            <span className="chip border border-neutral-300 bg-neutral-100 text-neutral-800">
              JPG / PNG
            </span>
          </div>
        </div>
        <div className="w-full">
          <div className="flex w-full items-center justify-center px-5 pb-2.5">
            <span className="rounded px-1.5 py-0.5 text-[11px] font-semibold text-neutral-600 transition-colors group-hover:bg-black group-hover:text-yellow-300">
              Click here →
            </span>
          </div>
          <div className="h-1.5 w-full bg-yellow-400" />
        </div>
      </button>

      {/* Exam Presets */}
      <div className="mt-8">
        <h1 className="border-l-4 border-yellow-400 pl-3 text-xl font-extrabold text-black sm:text-2xl">
          Choose your exam
        </h1>
        <p className="mt-1.5 text-sm text-neutral-600">
          Selecting an exam loads its exact document sizes and locks the ratios automatically.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {EXAMS.map((exam) => {
            const selected = !isCustomizeSelected && exam.id === selectedExamId;
            return (
              <button
                key={exam.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(exam.id)}
                className={`card group flex flex-col justify-between overflow-hidden border-2 border-black bg-white p-0 text-left shadow-sm transition-all duration-200 hover:-translate-y-1.5 hover:bg-yellow-100/90 hover:ring-4 hover:ring-yellow-400 hover:shadow-[0_12px_30px_rgba(234,179,8,0.45)] active:translate-y-0 active:scale-[0.99] ${
                  selected ? 'ring-2 ring-yellow-400 ring-offset-2' : ''
                }`}
              >
                <div className="w-full p-5">
                  <div className="flex w-full items-start justify-between gap-2">
                    <span className={examTitleClass(exam.id)}>{exam.name}</span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-neutral-400 bg-white px-2 py-0.5 text-xs font-semibold text-black">
                      <IconDocument className="h-3.5 w-3.5" />
                      {exam.documents.length}{' '}
                      {exam.documents.length === 1 ? 'Document' : 'Documents'}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-neutral-900">{exam.fullName}</p>
                  <ul className="mt-4 w-full divide-y divide-neutral-200 border-t border-neutral-200 pt-2">
                    {exam.documents.map((doc) => (
                      <li key={doc.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                        <span className="inline-flex items-center gap-2 font-medium text-neutral-800">
                          <DocKindIcon kind={doc.kind} />
                          {doc.name}
                        </span>
                        {doc.status === 'fixed' && doc.width && doc.height ? (
                          <span className="shrink-0 whitespace-nowrap font-mono text-xs font-medium text-neutral-800">
                            {doc.width}×{doc.height} • {ratioLabel(doc.width, doc.height)}
                          </span>
                        ) : (
                          <span className="shrink-0 whitespace-nowrap rounded-full bg-yellow-300 px-2.5 py-0.5 text-xs font-semibold text-black">
                            {statusBadgeLabel(doc)}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="w-full">
                  <div className="flex w-full items-center justify-center px-5 pb-2.5">
                    <span className="rounded px-1.5 py-0.5 text-[11px] font-semibold text-neutral-600 transition-colors group-hover:bg-black group-hover:text-yellow-300">
                      Click here →
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-yellow-400" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
