import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  DocumentPreset,
  ExamPreset,
  OutputFormat,
  ProcessingSettings,
} from '../types';
import { defaultSettingsFor } from '../data/presets';
import { parseDimension, parseKB, ratioLabel } from '../lib/ratio';
import Alert from './Alert';
import { IconChevronLeft, IconLock, IconUnlock, IconUpload } from './icons';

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
  const presetDims =
    doc.width && doc.height ? { w: doc.width, h: doc.height } : null;
  const [customValid, setCustomValid] = useState(
    !isCustomOnly && settings.mode === 'default'
      ? true
      : parseDimension(String(settings.width)) !== null &&
          parseDimension(String(settings.height)) !== null &&
          parseKB(String(settings.minKB)) !== null &&
          parseKB(String(settings.maxKB)) !== null &&
          settings.minKB <= settings.maxKB,
  );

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

      {/* Upload */}
      <section className="card mt-5 p-5">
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

      <div ref={settingsSectionRef} className="mt-4 grid gap-4 lg:grid-cols-2">
        {/* Custom Settings — left column */}
        <CustomSettingsCard
          key={`${exam.id}:${doc.id}`}
          doc={doc}
          settings={settings}
          onCommit={onCommit}
          onValidChange={setCustomValid}
        />

        {/* Default Settings — right column */}
        <section className="card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-black">
              {isCustomizeMode ? 'Default Settings (starting preset)' : 'Default Settings (exam preset)'}
            </h2>
            {isCustomOnly ? (
              <span
                className={`chip font-semibold ${
                  isCustomizeMode ? 'bg-yellow-300/80 text-black' : 'bg-amber-100 text-amber-900'
                }`}
              >
                {isCustomizeMode ? 'Customizable' : 'No fixed preset'}
              </span>
            ) : (
              <span className="chip bg-yellow-300/80 font-semibold text-black">
                <IconLock className="h-3 w-3" /> Ratio locked
              </span>
            )}
          </div>

          {presetDims ? (
            <dl className="mt-3 space-y-2 text-sm">
              <Row label="Output size">{presetDims.w} × {presetDims.h} px</Row>
              <Row label="Aspect ratio">
                {ratioLabel(presetDims.w, presetDims.h)} ({presetDims.w} ÷ {presetDims.h})
              </Row>
              <Row label="Format">{doc.format.toUpperCase()}</Row>
              <Row label="Target size">{doc.minKB}–{doc.maxKB} KB</Row>
            </dl>
          ) : (
            <div className="mt-3 space-y-3">
              <Alert kind="warning">{doc.notice ?? 'This document has no fixed dimensions.'}</Alert>
              <p className="text-sm text-neutral-700">
                Enter the exact width and height in Custom Settings if the recruitment portal
                specifies them.
              </p>
            </div>
          )}

          {!isCustomOnly && presetDims && settings.mode === 'custom' && (
            <div className="mt-3">
              <Alert kind="warning">Custom Settings are currently overriding the exam preset.</Alert>
            </div>
          )}

          {isCustomizeMode && presetDims && (
            <p className="mt-3 text-xs text-neutral-600">
              Adjust any dimension, aspect ratio, KB limit, or format on the left, or click Reset to Default to restore these starting values.
            </p>
          )}
        </section>
      </div>

      {/* Action button — directly below the settings area, no scrolling back up */}
      {settingsValid && hasImage && (
        <button
          type="button"
          onClick={onUseExistingImage}
          className={`mt-5 w-full ${isCustomizeMode ? 'btn-primary' : 'btn-secondary'}`}
        >
          {isCustomizeMode ? 'Continue to Crop →' : 'Keep current image — return to crop'}
        </button>
      )}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-neutral-200 pb-2 last:border-0 last:pb-0">
      <dt className="shrink-0 text-neutral-600">{label}</dt>
      <dd className="text-right font-medium text-black">{children}</dd>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const COMMIT_DEBOUNCE_MS = 300;

/** Order-independent fingerprint used to skip no-op commits to the parent. */
const signatureOf = (s: ProcessingSettings) =>
  `${s.mode}|${s.width}|${s.height}|${s.format}|${s.minKB}|${s.maxKB}`;

function CustomSettingsCard({
  doc,
  settings,
  onCommit,
  onValidChange,
}: {
  doc: DocumentPreset;
  settings: ProcessingSettings;
  onCommit: (s: ProcessingSettings) => void;
  onValidChange: (valid: boolean) => void;
}) {
  const isCustomOnly = doc.status === 'custom';
  const isCustomizeMode = doc.kind === 'custom';
  const [enabled, setEnabled] = useState(isCustomOnly || settings.mode === 'custom');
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
    (next: ProcessingSettings) => {
      pendingRef.current = null;
      lastCommittedRef.current = signatureOf(next);
      onCommit(next);
    },
    [onCommit],
  );

  useEffect(() => {
    if (!enabled || hasErrors) return;
    if (parsed.w === null || parsed.h === null || parsed.min === null || parsed.max === null) {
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
      return; // parent already has this exact value — nothing to do
    }

    pendingRef.current = next;
    const t = window.setTimeout(() => commitNow(next), COMMIT_DEBOUNCE_MS);
    return () => window.clearTimeout(t); // typing again restarts the timer
  }, [enabled, hasErrors, parsed, format, commitNow]);

  // Flush a pending commit on unmount (e.g. user clicks "Continue to Crop"
  // within the debounce window) so the final typed value is never lost.
  useEffect(
    () => () => {
      if (pendingRef.current) commitNow(pendingRef.current);
    },
    [commitNow],
  );

  // Notify validity only when it actually flips — not on every render.
  const lastValidRef = useRef<boolean | null>(null);
  useEffect(() => {
    const valid = !enabled || !hasErrors;
    if (lastValidRef.current === valid) return;
    lastValidRef.current = valid;
    onValidChange(valid);
  }, [enabled, hasErrors, onValidChange]);

  const toggleCustom = (nextEnabled: boolean) => {
    setEnabled(nextEnabled);
    if (!nextEnabled && !isCustomOnly) {
      const d = defaultSettingsFor(doc);
      setWidth(d.width > 0 ? String(d.width) : '');
      setHeight(d.height > 0 ? String(d.height) : '');
      setFormat(d.format);
      setMinKB(String(d.minKB));
      setMaxKB(String(d.maxKB));
      commitNow(d); // discrete action → commit immediately
    }
  };

  const applyAspectPreset = (aspectId: string) => {
    const preset = ASPECT_PRESETS.find((p) => p.id === aspectId);
    if (!preset) return;
    const baseWidth = parsed.w ?? 300;
    const nextHeight = Math.max(1, Math.min(4000, Math.round((baseWidth * preset.rh) / preset.rw)));
    if (parsed.w === null) setWidth(String(baseWidth));
    setHeight(String(nextHeight));
  };

  const applyDefaults = () => {
    const d = defaultSettingsFor(doc);
    setEnabled(isCustomOnly);
    setWidth(d.width > 0 ? String(d.width) : '');
    setHeight(d.height > 0 ? String(d.height) : '');
    setFormat(d.format);
    setMinKB(String(d.minKB));
    setMaxKB(String(d.maxKB));
    commitNow(d); // discrete action → commit immediately
  };

  if (!isCustomOnly && !enabled) {
    return (
      <section className="flex flex-col items-center justify-center rounded-xl border-2 border-neutral-400 bg-neutral-100 p-6 text-center text-neutral-900 shadow-sm">
        <span className="animate-lock-badge flex h-11 w-11 items-center justify-center rounded-full border-2 border-black bg-yellow-300 text-black">
          <IconLock className="h-5 w-5" />
        </span>
        <h2 className="mt-3 text-base font-bold text-black">Custom Settings Locked</h2>
        <p className="mt-1 text-sm text-neutral-600">
          Locked to {doc.width} × {doc.height} px exam preset.
        </p>
        <button
          type="button"
          onClick={() => toggleCustom(true)}
          className="unlock-cta btn-secondary mt-4 border-2 border-black bg-white font-semibold text-black hover:bg-yellow-100"
        >
          <span className="unlock-cta-content inline-flex items-center justify-center gap-2">
            <IconUnlock className="h-4 w-4" /> Unlock Custom Settings
          </span>
        </button>
      </section>
    );
  }

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-black">Custom Settings</h2>
        {!isCustomOnly && (
          <button
            type="button"
            onClick={() => toggleCustom(false)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-neutral-100 px-2.5 py-1 text-xs font-semibold text-neutral-800 transition-all hover:border-black hover:bg-yellow-100 active:scale-95"
          >
            <IconLock className="h-3.5 w-3.5" /> Lock &amp; Use Default
          </button>
        )}
      </div>
      {isCustomOnly && (
        <p className="mt-1 text-xs text-neutral-600">
          {isCustomizeMode
            ? 'Configure pixel size, aspect ratio, file size and format.'
            : 'This document requires custom dimensions.'}
        </p>
      )}

      <fieldset
        disabled={!enabled}
        className={`mt-3 grid grid-cols-2 gap-3 ${enabled ? '' : 'opacity-50'}`}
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

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="text-neutral-700">
          Aspect ratio:{' '}
          {enabled && parsed.w !== null && parsed.h !== null ? (
            <span className="font-semibold text-black">
              {ratioLabel(parsed.w, parsed.h)} — locked to width ÷ height
            </span>
          ) : (
            <span className="text-neutral-600">derived from width ÷ height</span>
          )}
        </span>
        <button
          type="button"
          onClick={applyDefaults}
          className="font-medium text-black underline hover:text-yellow-700"
        >
          Reset to Default
        </button>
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
