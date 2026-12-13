import { useState } from 'react';
import type { ReactNode } from 'react';
import type { DocumentPreset, ExamPreset, ProcessingSettings, ProcessResult } from '../types';
import { extensionFor } from '../lib/image';
import { ratioLabel } from '../lib/ratio';
import Alert from './Alert';
import { IconChevronLeft, IconCrop, IconDownload, IconRefresh, IconShare } from './icons';

interface Props {
  result: ProcessResult;
  exam: ExamPreset;
  doc: DocumentPreset;
  settings: ProcessingSettings;
  onEditAgain: () => void;
  onStartOver: () => void;
}

export default function StepResult({
  result,
  exam,
  doc,
  settings,
  onEditAgain,
  onStartOver,
}: Props) {
  const ext = extensionFor(result.format);
  const filename = `kakazfit-${exam.id}-${doc.id}-${result.width}x${result.height}.${ext}`;
  const [sharing, setSharing] = useState(false);
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const withinRange =
    (settings.minKB <= 0 || result.sizeKB >= settings.minKB) &&
    (settings.maxKB <= 0 || result.sizeKB <= settings.maxKB);

  const download = () => {
    const a = document.createElement('a');
    a.href = result.url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const share = async () => {
    setSharing(true);
    setShareMessage(null);
    setShareError(null);
    try {
      const file = new File([result.blob], filename, {
        type: result.blob.type || `image/${ext}`,
      });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `${doc.name} — ${exam.name}`,
          text: 'Image processed with KakazFit.',
        });
        setShareMessage('Image shared successfully.');
      } else {
        const dataUrl = await blobToDataUrl(result.blob);
        await navigator.clipboard.writeText(dataUrl);
        setShareMessage('Image link copied. Paste it into a browser or compatible app to share.');
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setShareError(error instanceof Error ? error.message : 'Could not share this image.');
    } finally {
      setSharing(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={onEditAgain}
        className="mb-4 inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm font-semibold text-neutral-800 shadow-sm transition-all hover:border-black hover:bg-yellow-100 active:scale-95"
      >
        <IconChevronLeft className="h-4 w-4" /> Back to crop
      </button>
      <h1 className="border-l-4 border-yellow-400 pl-3 text-xl font-extrabold text-black sm:text-2xl">
        Download — {doc.name}
      </h1>
      <p className="mt-1.5 text-sm text-neutral-600">
        {exam.name} • processed locally in your browser.
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <section className="card flex flex-col items-center justify-center p-6">
          <div className="checker max-w-full rounded-lg border border-neutral-300 p-4">
            <img
              src={result.url}
              alt={`${doc.name} preview`}
              style={{
                width: result.width * 2,
                maxWidth: '100%',
                height: 'auto',
                imageRendering: 'pixelated',
              }}
            />
          </div>
          <p className="mt-3 text-xs text-neutral-600">
            Preview shown at 2× • actual file is exactly {result.width} × {result.height} px
          </p>
          <button type="button" className="btn-primary mt-4 w-full" onClick={download}>
            <IconDownload className="h-4 w-4" /> Download {ext.toUpperCase()}
          </button>
          <button
            type="button"
            className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg border-2 border-green-700 bg-green-600 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={share}
            disabled={sharing}
          >
            <IconShare className="h-4 w-4" />
            {sharing ? 'Preparing to share…' : 'Share with others'}
          </button>
          {shareMessage && (
            <div className="mt-3 w-full">
              <Alert kind="info">{shareMessage}</Alert>
            </div>
          )}
          {shareError && (
            <div className="mt-3 w-full">
              <Alert kind="error">{shareError}</Alert>
            </div>
          )}
        </section>

        <section className="card p-6">
          <h2 className="text-sm font-bold text-black">File details</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <Row label="Exam">{exam.name}</Row>
            <Row label="Document">{doc.name}</Row>
            <Row label="Exact output">{result.width} × {result.height} px</Row>
            <Row label="Aspect ratio">{ratioLabel(result.width, result.height)}</Row>
            <Row label="Format">
              {result.format.toUpperCase()}
              {typeof result.quality === 'number' && (
                <span className="text-neutral-500"> • quality {Math.round(result.quality * 100)}%</span>
              )}
            </Row>
            <Row label="File size">
              {result.sizeKB.toFixed(1)} KB{' '}
              <span className="text-neutral-500">
                (target {settings.minKB}–{settings.maxKB} KB)
              </span>
            </Row>
            <Row label="Status">
              <span
                className={`chip ${
                  withinRange
                    ? 'bg-yellow-300/80 font-semibold text-black'
                    : 'bg-amber-100 font-semibold text-amber-900'
                }`}
              >
                {withinRange ? 'Within target range' : 'Outside target range'}
              </span>
            </Row>
            <Row label="Filename">
              <span className="break-all font-mono text-xs">{filename}</span>
            </Row>
          </dl>

          {result.warning ? (
            <div className="mt-3">
              <Alert kind="warning">{result.warning}</Alert>
            </div>
          ) : withinRange ? (
            <div className="mt-3">
              <Alert kind="info">File size verified — it is within the target range.</Alert>
            </div>
          ) : (
            <div className="mt-3">
              <Alert kind="warning">File size is outside the configured target range.</Alert>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" onClick={onEditAgain}>
              <IconCrop className="h-4 w-4" /> Edit Again
            </button>
            <button type="button" className="btn-secondary" onClick={onStartOver}>
              <IconRefresh className="h-4 w-4" /> Start Over
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Could not create a shareable image link.'));
    };
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the processed image.'));
    reader.readAsDataURL(blob);
  });
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-2 last:border-0 last:pb-0">
      <dt className="shrink-0 text-neutral-600">{label}</dt>
      <dd className="text-right font-medium text-black">{children}</dd>
    </div>
  );
}
