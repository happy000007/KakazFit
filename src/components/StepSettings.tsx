import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  DocumentPreset,
  ExamPreset,
  OutputFormat,
  ProcessingSettings,
} from '../types';
import { parseDimension, parseKB, ratioLabel } from '../lib/ratio';
import Alert from './Alert';
import { IconChevronLeft, IconUpload } from './icons';

interface Props {
  exam: ExamPreset;
  doc: DocumentPreset;
  settings: ProcessingSettings;
  onCommit: (next: ProcessingSettings) => void;
  onFile: (file: File) => void;
  fileError: string | null;
  hasImage: boolean;
  /** Optional URL of an already-attached image (e.g. returning from the crop screen). */
  imageUrl?: string | null;
  onUseExistingImage: () => void;
  onBack: () => void;
  backLabel?: string;
}

const ASPECT_PRESETS = [
  { id: '3:4', label: '3:4 (Portrait / Photo)', rw: 3, rh: 4 },
  { id: '3:2', label: '3:2 (Signature)', rw: 3, rh: 2 },
  { id: '3:1', label: '3:1 (SSC Signature)', rw: 3, rh: 1 },
  { id: '1:1', label: '1:1 (Square)', rw: 1, rh: 1 },
  { id: '4:3', label: '4:3 (Landscape)', rw: 4, rh: 3 },
] as const;

export default function StepSettings({
  exam,
  doc,
  settings,
  onCommit,
  onFile,
  fileError,
  hasImage,
  imageUrl,
  onUseExistingImage,
  onBack,
  backLabel,
}: Props) {
  const isCustomOnly = doc.status === 'custom';
  const isCustomizeMode = doc.kind === 'custom';
  const [customValid, setCustomValid] = useState(
    !isCustomOnly && settings.mode === 'default'
      ? true
      : parseDimension(String(settings.width)) !== null &&
          parseDimension(String(settings.height)) !== null &&
          parseKB(String(settings.minKB)) !== null &&
          parseKB(String(settings.maxKB)) !== null &&
          settings.minKB <= settings.maxKB,
  );
  const [settingsPending, setSettingsPending] = useState(false);

  const settingsValid =
    customValid &&
    parseDimension(String(settings.width)) !== null &&
    parseDimension(String(settings.height)) !== null &&
    parseKB(String(settings.minKB)) !== null &&
    parseKB(String(settings.maxKB)) !== null &&
    settings.minKB <= settings.maxKB;

  const settingsSectionRef = useRef<HTMLDivElement>(null);
  const prevHasImage = useRef(hasImage);

  /* ---------------- Image preview ---------------- */
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFile = (file: File) => {
    setPreviewUrl(URL.createObjectURL(file)); // synchronous → preview shows instantly
    onFile(file);
  };

  // Revoke object URLs when replaced or on unmount (prevents memory leaks)
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // If the parent rejects the file, don't leave a misleading preview up
  useEffect(() => {
    if (fileError) setPreviewUrl(null);
  }, [fileError]);
  /* ----------------------------------------------- */

  /**
   * Customize Image: once a fresh image has just been uploaded, scroll down
   * to the ratio / pixel size / target KB controls so the user reviews and
   * submits them before continuing — instead of silently keeping whatever
   * defaults were pre-filled. Does not fire when returning to this step with
   * an image already attached (e.g. navigating Back from the crop screen).
   */
  useEffect(() => {
    if (isCustomizeMode && !prevHasImage.current && hasImage) {
      settingsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    prevHasImage.current = hasImage;
  }, [hasImage, isCustomizeMode]);

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm font-semibold text-neutral-800 shadow-sm transition-all hover:border-black hover:bg-yellow-100 active:scale-95"
      >
        <IconChevronLeft className="h-4 w-4" /> {backLabel ?? 'Back to documents'}
      </button>
      <h1 className="text-xl font-extrabold text-black sm:text-2xl">
        Settings — {doc.name}
      </h1>
      <p className="mt-1 text-sm text-neutral-600">
        {isCustomizeMode
          ? 'Choose your exact pixel dimensions, aspect ratio, file size and format.'
          : `${exam.name} • the fixed preset loads automatically.`}
      </p>

      {isCustomizeMode && (
        <section className="mt-5">
          <div className="exam-reminder overflow-hidden rounded-lg border border-amber-300 bg-amber-50 py-2">
            <p className="exam-reminder-track whitespace-nowrap text-sm font-semibold text-amber-950">
              Verify your photo dimensions and file size against the official exam requirements before uploading.
            </p>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <a
              href="https://psc.uk.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              UKPSC Official Website
            </a>
            <a
              href="https://sssc.uk.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              UKSSSC Official Website
            </a>
          </div>
        </section>
      )}

      {/* Upload */}
      <section className={`card p-5 ${isCustomizeMode ? 'mt-4' : 'mt-5'}`}>
        <h2 className="text-sm font-semibold text-black">Upload your image</h2>
        <p className="mt-1 text-sm text-neutral-600">
          JPG, JPEG or PNG. Everything is processed locally in your browser.
        </p>
        <div className="mt-3">
          {settingsValid ? (
            <>
              <Dropzone onFile={handleFile} />

              {/* Instant preview of the uploaded (or previously attached) image */}
              {(previewUrl ?? imageUrl) && (
                <div className="mt-3 flex justify-center rounded-lg border border-neutral-200 bg-neutral-50 p-3">
                  <img
                    src={previewUrl ?? imageUrl ?? undefined}
                    alt="Uploaded image preview"
                    className="max-h-64 w-auto rounded object-contain"
                  />
                </div>
              )}

              {hasImage && isCustomizeMode && (
                <div className="mt-3">
                  <Alert kind="info">
                    Image added. Check the ratio, pixel size and target KB below, then continue.
                  </Alert>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-lg border border-dashed border-neutral-300 bg-neutral-100 p-8 text-center text-sm text-neutral-600">
              Enter valid custom settings to enable upload.
            </div>
          )}
        </div>
        {fileError && (
          <div className="mt-3">
            <Alert kind="error">{fileError}</Alert>
          </div>
        )}
      </section>

      {isCustomOnly && (
        <div ref={settingsSectionRef} className="mt-4">
          <CustomSettingsCard
            key={`${exam.id}:${doc.id}`}
            settings={settings}
            onCommit={onCommit}
            onValidChange={setCustomValid}
            onPendingChange={setSettingsPending}
          />
        </div>
      )}

      {/* Action button — directly below the settings area, no scrolling back up */}
      {settingsValid && hasImage && (
        <button
          type="button"
          onClick={onUseExistingImage}
          disabled={settingsPending}
          aria-busy={settingsPending}
          className={`mt-5 w-full disabled:cursor-not-allowed disabled:opacity-60 ${
            isCustomizeMode ? 'btn-primary' : 'btn-secondary'
          }`}
        >
          {settingsPending
            ? 'Applying settings…'
            : isCustomizeMode
              ? 'Continue to Crop →'
              : 'Keep current image — return to crop'}
        </button>
      )}
    </div>
  );
}

const COMMIT_DEBOUNCE_MS = 300;

/** Order-independent fingerprint used to skip no-op commits to the parent. */
const signatureOf = (s: ProcessingSettings) =>
  `${s.mode}|${s.width}|${s.height}|${s.format}|${s.minKB}|${s.maxKB}`;

function CustomSettingsCard({
  settings,
  onCommit,
  onValidChange,
  onPendingChange,
}: {
  settings: ProcessingSettings;
  onCommit: (s: ProcessingSettings) => void;
  onValidChange: (valid: boolean) => void;
  onPendingChange: (pending: boolean) => void;
}) {
  const [width, setWidth] = useState(settings.width > 0 ? String(settings.width) : '');
  const [height, setHeight] = useState(settings.height > 0 ? String(settings.height) : '');
  const [format, setFormat] = useState<OutputFormat>(settings.format);
  const [minKB, setMinKB] = useState(settings.minKB > 0 ? String(settings.minKB) : '');
  const [maxKB, setMaxKB] = useState(settings.maxKB > 0 ? String(settings.maxKB) : '');

  const parsed = useMemo(() => {
    const w = parseDimension(width);
    const h = parseDimension(height);
    const min = parseKB(minKB);
    const max = parseKB(maxKB);
    const errors: { width?: string; height?: string; minKB?: string; maxKB?: string } = {};
    if (w === null) errors.width = width.trim() === '' ? 'Required.' : 'Whole number, 1–4000.';
    if (h === null) errors.height = height.trim() === '' ? 'Required.' : 'Whole number, 1–4000.';
    if (min === null) errors.minKB = 'Enter 0.1–4000 KB.';
    if (max === null) errors.maxKB = 'Enter 0.1–4000 KB.';
    if (min !== null && max !== null && min > max) errors.maxKB = 'Max must be ≥ min.';
    return { w, h, min, max, errors };
  }, [width, height, minKB, maxKB]);

  const { errors } = parsed;
  const hasErrors = Object.keys(errors).length > 0;

  const matchedAspect = useMemo(() => {
    if (parsed.w === null || parsed.h === null) return 'custom';
    const label = ratioLabel(parsed.w, parsed.h);
    return ASPECT_PRESETS.some((p) => p.id === label) ? label : 'custom';
  }, [parsed.w, parsed.h]);

  /* ---------- Decoupled commit pipeline ----------
     Keystrokes only update local state. The parent is notified:
     - after typing pauses for COMMIT_DEBOUNCE_MS, and
     - only if the resulting settings actually differ from what the
       parent already holds.
     This stops the per-keystroke parent re-render storm that caused
     the page jump/flicker. */

  const lastCommittedRef = useRef(signatureOf(settings));
  const pendingRef = useRef<ProcessingSettings | null>(null);

  const commitNow = useCallback(
    (next: ProcessingSettings, notifyPending = true) => {
      pendingRef.current = null;
      lastCommittedRef.current = signatureOf(next);
      if (notifyPending) onPendingChange(false);
      onCommit(next);
    },
    [onCommit, onPendingChange],
  );

  useEffect(() => {
    if (hasErrors) {
      pendingRef.current = null;
      onPendingChange(false);
      return;
    }
    if (parsed.w === null || parsed.h === null || parsed.min === null || parsed.max === null) {
      pendingRef.current = null;
      onPendingChange(false);
      return;
    }

    const next: ProcessingSettings = {
      mode: 'custom',
      width: parsed.w,
      height: parsed.h,
      format,
      minKB: parsed.min,
      maxKB: parsed.max,
    };

    if (signatureOf(next) === lastCommittedRef.current) {
      pendingRef.current = null;
      onPendingChange(false);
      return; // parent already has this exact value — nothing to do
    }

    pendingRef.current = next;
    onPendingChange(true);
    const t = window.setTimeout(() => commitNow(next), COMMIT_DEBOUNCE_MS);
    return () => window.clearTimeout(t); // typing again restarts the timer
  }, [hasErrors, parsed, format, commitNow, onPendingChange]);

  // Flush a valid pending draft on unmount so navigating away cannot lose it.
  useEffect(
    () => () => {
      if (pendingRef.current) commitNow(pendingRef.current, false);
    },
    [commitNow],
  );

  // Notify validity only when it actually flips — not on every render.
  const lastValidRef = useRef<boolean | null>(null);
  useEffect(() => {
    const valid = !hasErrors;
    if (lastValidRef.current === valid) return;
    lastValidRef.current = valid;
    onValidChange(valid);
  }, [hasErrors, onValidChange]);

  const applyAspectPreset = (aspectId: string) => {
    const preset = ASPECT_PRESETS.find((p) => p.id === aspectId);
    if (!preset) return;
    const baseWidth = parsed.w ?? 300;
    const nextHeight = Math.max(1, Math.min(4000, Math.round((baseWidth * preset.rh) / preset.rw)));
    if (parsed.w === null) setWidth(String(baseWidth));
    setHeight(String(nextHeight));
  };

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-black">Custom Settings</h2>
      </div>
      <p className="mt-1 text-xs text-neutral-600">
        Enter pixel dimensions, file size and format for your image.
      </p>

      <fieldset
        className="mt-3 grid grid-cols-2 gap-3"
      >
        <Field label="Width (px)" value={width} onChange={setWidth} error={errors.width} />
        <Field label="Height (px)" value={height} onChange={setHeight} error={errors.height} />
        <label className="col-span-2 block">
          <span className="text-xs font-medium text-neutral-600">Quick Aspect Ratio</span>
          <select
            className="input mt-1"
            value={matchedAspect}
            onChange={(e) => applyAspectPreset(e.target.value)}
          >
            <option value="custom">Custom (W ÷ H)</option>
            {ASPECT_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </label>
        <Field label="Min size (KB)" value={minKB} onChange={setMinKB} error={errors.minKB} />
        <Field label="Max size (KB)" value={maxKB} onChange={setMaxKB} error={errors.maxKB} />
        <label className="col-span-2 block">
          <span className="text-xs font-medium text-neutral-600">Output format</span>
          <select
            className="input mt-1"
            value={format}
            onChange={(e) => setFormat(e.target.value as OutputFormat)}
          >
            <option value="jpeg">JPEG (compressed)</option>
            <option value="png">PNG (lossless)</option>
          </select>
        </label>
      </fieldset>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-neutral-700">
          Aspect ratio:{' '}
          {parsed.w !== null && parsed.h !== null ? (
            <span className="font-semibold text-black">
              {ratioLabel(parsed.w, parsed.h)} — locked to width ÷ height
            </span>
          ) : (
            <span className="text-neutral-600">derived from width ÷ height</span>
          )}
        </span>
      </div>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-neutral-600">{label}</span>
      <input
        type="number"
        inputMode="numeric"
        aria-invalid={Boolean(error)}
        className={`input mt-1 ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

/* ------------------------------------------------------------------ */

function Dropzone({ onFile }: { onFile: (f: File) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Upload image"
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragActive(false);
        const file = e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) onFile(file);
      }}
      className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 text-center transition-all active:scale-[0.99] ${
        dragActive
          ? 'border-black bg-yellow-100'
          : 'border-neutral-400 bg-neutral-50 hover:border-black hover:bg-yellow-50/70'
      }`}
    >
      <IconUpload className="pointer-events-none h-7 w-7 text-black" />
      <p className="pointer-events-none text-sm font-medium text-neutral-900">
        Drag &amp; drop your image here
      </p>
      <p className="pointer-events-none text-sm text-neutral-600">or click to browse</p>
      <p className="pointer-events-none text-xs text-neutral-600">
        JPG, JPEG or PNG • processed locally, never uploaded
      </p>
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,image/jpeg,image/png"
        className="hidden"
        onClick={(e) => e.stopPropagation()}
        onChange={(e) => {
          const file = e.target.files && e.target.files[0];
          if (file) onFile(file);
          e.target.value = '';
        }}
      />
    </div>
  );
}
