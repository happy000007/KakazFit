import type { DocKind, ExamPreset } from '../types';
import { ratioLabel } from '../lib/ratio';
import {
  IconCamera,
  IconChevronLeft,
  IconFingerprint,
  IconLock,
  IconPen,
  IconSliders,
} from './icons';

interface Props {
  exam: ExamPreset;
  selectedDocId: string | null;
  onSelect: (docId: string) => void;
  onBack: () => void;
}

function DocKindIcon({ kind }: { kind: DocKind }) {
  const cls = 'h-4 w-4 shrink-0 text-neutral-600';
  if (kind === 'photo') return <IconCamera className={cls} />;
  if (kind === 'signature') return <IconPen className={cls} />;
  if (kind === 'thumb') return <IconFingerprint className={cls} />;
  return <IconSliders className={cls} />;
}

export default function StepDocument({ exam, selectedDocId, onSelect, onBack }: Props) {
  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm font-semibold text-neutral-800 shadow-sm transition-all hover:border-black hover:bg-yellow-100 active:scale-95"
      >
        <IconChevronLeft className="h-4 w-4" /> Back to exams
      </button>
      <h1 className="border-l-4 border-yellow-400 pl-3 text-xl font-extrabold text-black sm:text-2xl">
        {exam.name} — choose a document
      </h1>
      <p className="mt-1.5 text-sm text-neutral-600">
        Fixed sizes load automatically and the crop ratio is locked.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {exam.documents.map((doc) => {
          if (doc.status === 'info') {
            const infoBadge =
              doc.kind === 'thumb'
                ? 'Not Applicable'
                : doc.kind === 'photo'
                  ? 'Live Camera Required'
                  : 'Info Only';
            return (
              <div
                key={doc.id}
                aria-disabled="true"
                className="cursor-not-allowed select-none rounded-xl border-2 border-neutral-300 bg-neutral-100 p-5 opacity-60"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-base font-bold text-neutral-800">{doc.name}</span>
                  <DocKindIcon kind={doc.kind} />
                </div>
                <span className="mt-3 inline-block rounded-full border border-neutral-300 bg-neutral-200 px-2.5 py-0.5 text-xs font-semibold text-neutral-700">
                  {infoBadge}
                </span>
                {doc.notice && (
                  <p className="mt-3 text-xs leading-relaxed text-neutral-700">{doc.notice}</p>
                )}
              </div>
            );
          }

          const selected = doc.id === selectedDocId;
          return (
            <button
              key={doc.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelect(doc.id)}
              className={`card group flex flex-col justify-between overflow-hidden border-2 border-black bg-white p-0 text-left shadow-sm transition-all duration-200 hover:-translate-y-1.5 hover:bg-yellow-100/90 hover:ring-4 hover:ring-yellow-400 hover:shadow-[0_12px_30px_rgba(234,179,8,0.45)] active:translate-y-0 active:scale-[0.99] ${
                selected ? 'ring-2 ring-yellow-400 ring-offset-2' : ''
              }`}
            >
              <div className="w-full p-5">
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-base font-bold text-black">{doc.name}</span>
                  <DocKindIcon kind={doc.kind} />
                </div>

                {doc.status === 'fixed' && doc.width && doc.height ? (
                  <>
                    <p className="mt-3 font-mono text-2xl font-extrabold text-black">
                      {doc.width} × {doc.height}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className="chip bg-yellow-300/80 font-semibold text-black">
                        <IconLock className="h-3 w-3" /> {ratioLabel(doc.width, doc.height)} locked
                      </span>
                      <span className="chip border border-neutral-300 bg-neutral-100 text-neutral-800">
                        {doc.format.toUpperCase()}
                      </span>
                      <span className="chip border border-neutral-300 bg-neutral-100 text-neutral-800">
                        {doc.minKB}–{doc.maxKB} KB
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <p className="mt-3 text-sm text-neutral-700">Dimensions are not specified.</p>
                    <span className="chip mt-2 bg-yellow-300 font-semibold text-black">
                      Configure in Custom Settings
                    </span>
                    {doc.notice && <p className="mt-2 text-xs text-neutral-600">{doc.notice}</p>}
                  </>
                )}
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
  );
}
