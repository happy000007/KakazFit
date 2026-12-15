import { useState } from 'react';
import type { FormEvent } from 'react';
import Cropper from 'react-easy-crop';
import 'react-easy-crop/react-easy-crop.css';
import type { Area, Point, ProcessingSettings, ProcessResult } from '../types';
import {
  compressToRange,
  getCroppedCanvas,
  loadImage,
  resizeToExact,
} from '../lib/image';
import { aspectOf, parseDimension, parseKB, ratioLabel } from '../lib/ratio';
import Alert from './Alert';
import {
  IconChevronLeft,
  IconLock,
  IconRefresh,
  IconRotateLeft,
  IconRotateRight,
} from './icons';

interface Props {
  imageSrc: string;
  examName: string;
  docName: string;
  settings: ProcessingSettings;
  crop: Point;
  zoom: number;
  rotation: number;
  areaPixels: Area | null;
  onCropChange: (p: Point) => void;
  onZoomChange: (z: number) => void;
  onRotationChange: (r: number) => void;
  onAreaChange: (a: Area) => void;
  onSettingsChange: (next: ProcessingSettings) => void;
  onBack: () => void;
  onDone: (result: ProcessResult) => void;
}

export default function StepCrop({
  imageSrc,
  examName,
  docName,
  settings,
  crop,
  zoom,
  rotation,
  areaPixels,
  onCropChange,
  onZoomChange,
  onRotationChange,
  onAreaChange,
  onSettingsChange,
  onBack,
  onDone,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customEditorOpen, setCustomEditorOpen] = useState(false);

  // Exact ratio from the preset — never rounded or approximated.
  const aspect = aspectOf(settings.width, settings.height);

  const process = async () => {
    if (!areaPixels) {
      setError('The crop area is not ready yet.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const cropped = await getCroppedCanvas(imageSrc, areaPixels, rotation);
      const exact = resizeToExact(
        cropped,
        settings.width,
        settings.height,
        settings.format === 'jpeg',
      );
      if (exact.width !== settings.width || exact.height !== settings.height) {
        throw new Error('Output canvas did not match the exact preset dimensions.');
      }
      const { blob, quality, warning } = await compressToRange(
        exact,
        settings.format,
        settings.minKB,
        settings.maxKB,
      );

      // Verify the actual encoded file really has the exact dimensions.
      const verifyUrl = URL.createObjectURL(blob);
      try {
        const check = await loadImage(verifyUrl);
        if (check.naturalWidth !== settings.width || check.naturalHeight !== settings.height) {
          throw new Error('Encoded file dimensions did not match the preset.');
        }
      } finally {
        URL.revokeObjectURL(verifyUrl);
      }

      const url = URL.createObjectURL(blob);
      onDone({
        blob,
        url,
        width: settings.width,
        height: settings.height,
        format: settings.format,
        sizeKB: blob.size / 1024,
        quality,
        warning,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong while processing the image.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-sm font-semibold text-neutral-800 shadow-sm transition-all hover:border-black hover:bg-yellow-100 active:scale-95"
      >
        <IconChevronLeft className="h-4 w-4" /> Back to settings
      </button>
      <h1 className="border-l-4 border-yellow-400 pl-3 text-xl font-extrabold text-black sm:text-2xl">
        Crop &amp; resize — {docName}
      </h1>
      <p className="mt-1.5 text-sm text-neutral-600">{examName}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="chip border border-neutral-300 bg-neutral-100 font-mono text-neutral-800">
          {settings.width} × {settings.height} px
        </span>
        <span className="chip bg-yellow-300/80 font-semibold text-black">
          <IconLock className="h-3 w-3" /> {ratioLabel(settings.width, settings.height)} locked
        </span>
        <span className="chip border border-neutral-300 bg-neutral-100 text-neutral-800">
          {settings.format.toUpperCase()}
        </span>
        <span className="chip border border-neutral-300 bg-neutral-100 text-neutral-800">
          {settings.minKB}–{settings.maxKB} KB
        </span>
      </div>

      <div className="card mt-3 overflow-hidden sm:mt-5">
        <div className="relative h-[min(34dvh,260px)] min-h-[190px] w-full bg-neutral-900 sm:h-[420px]">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={aspect}
            minZoom={1}
            maxZoom={4}
            zoomWithScroll
            showGrid
            onCropChange={onCropChange}
            onZoomChange={onZoomChange}
            onRotationChange={onRotationChange}
            onCropComplete={(_croppedArea, croppedAreaPixels) => onAreaChange(croppedAreaPixels)}
          />
        </div>

        <div className="space-y-2 border-t border-neutral-200 bg-white p-3 sm:space-y-4 sm:p-5">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="w-10 shrink-0 text-xs font-semibold text-neutral-700 sm:w-12">Zoom</span>
            <input
              type="range"
              aria-label="Zoom"
              min={1}
              max={4}
              step={0.01}
              value={zoom}
              onChange={(e) => onZoomChange(Number(e.target.value))}
              className="h-2 flex-1 accent-black"
            />
            <span className="w-10 shrink-0 text-right font-mono text-xs font-semibold text-neutral-800 sm:w-12">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
            <button
              type="button"
              className="btn-secondary w-full px-2 py-2 text-xs sm:w-auto sm:px-4 sm:py-2.5 sm:text-sm"
              onClick={() => onRotationChange((rotation + 270) % 360)}
            >
              <IconRotateLeft className="h-4 w-4" /> Rotate left
            </button>
            <button
              type="button"
              className="btn-secondary w-full px-2 py-2 text-xs sm:w-auto sm:px-4 sm:py-2.5 sm:text-sm"
              onClick={() => onRotationChange((rotation + 90) % 360)}
            >
              <IconRotateRight className="h-4 w-4" /> Rotate right
            </button>
            <button
              type="button"
              className="btn-secondary w-full px-2 py-2 text-xs sm:w-auto sm:px-4 sm:py-2.5 sm:text-sm"
              onClick={() => {
                onCropChange({ x: 0, y: 0 });
                onZoomChange(1);
                onRotationChange(0);
              }}
            >
              <IconRefresh className="h-4 w-4" /> Reset view
            </button>
            <button
              type="button"
              className="btn-secondary w-full px-2 py-2 text-xs sm:w-auto sm:px-4 sm:py-2.5 sm:text-sm"
              aria-expanded={customEditorOpen}
              onClick={() => setCustomEditorOpen((open) => !open)}
            >
              Custom Edit
            </button>
            <div className="col-span-2 sm:ml-auto sm:w-auto">
              <button
                type="button"
                className="btn-primary w-full px-3 py-2 text-xs sm:w-auto sm:px-4 sm:py-2.5 sm:text-sm"
                onClick={process}
                disabled={busy || !areaPixels}
              >
                {busy ? 'Processing…' : 'Process Image'}
              </button>
            </div>
          </div>

          {customEditorOpen && (
            <CustomEditPanel
              settings={settings}
              onApply={(next) => {
                onSettingsChange(next);
                setCustomEditorOpen(false);
              }}
              onCancel={() => setCustomEditorOpen(false)}
            />
          )}

          {error && <Alert kind="error">{error}</Alert>}
          <p className="hidden text-xs text-neutral-600 sm:block">
            The crop box is locked to {ratioLabel(settings.width, settings.height)}. Rotation
            recalculates the crop area automatically — the image is never stretched.
          </p>
        </div>
      </div>
    </div>
  );
}

function CustomEditPanel({
  settings,
  onApply,
  onCancel,
}: {
  settings: ProcessingSettings;
  onApply: (next: ProcessingSettings) => void;
  onCancel: () => void;
}) {
  const [width, setWidth] = useState(String(settings.width));
  const [height, setHeight] = useState(String(settings.height));
  const [minKB, setMinKB] = useState(String(settings.minKB));
  const [maxKB, setMaxKB] = useState(String(settings.maxKB));
  const [format, setFormat] = useState(settings.format);
  const parsedWidth = parseDimension(width);
  const parsedHeight = parseDimension(height);
  const parsedMinKB = parseKB(minKB);
  const parsedMaxKB = parseKB(maxKB);
  const errors = {
    width: parsedWidth === null ? 'Enter a whole number from 1–4000.' : undefined,
    height: parsedHeight === null ? 'Enter a whole number from 1–4000.' : undefined,
    minKB: parsedMinKB === null ? 'Enter 0.1–4000 KB.' : undefined,
    maxKB:
      parsedMaxKB === null
        ? 'Enter 0.1–4000 KB.'
        : parsedMinKB !== null && parsedMaxKB < parsedMinKB
          ? 'Max must be greater than or equal to min.'
          : undefined,
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const apply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      hasErrors ||
      parsedWidth === null ||
      parsedHeight === null ||
      parsedMinKB === null ||
      parsedMaxKB === null
    ) {
      return;
    }

    onApply({
      mode: 'custom',
      width: parsedWidth,
      height: parsedHeight,
      minKB: parsedMinKB,
      maxKB: parsedMaxKB,
      format,
    });
  };

  return (
    <form onSubmit={apply} className="rounded-lg border border-neutral-300 bg-neutral-50 p-4">
      <h2 className="text-sm font-semibold text-black">Custom output settings</h2>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <EditorField label="Width (px)" value={width} onChange={setWidth} error={errors.width} />
        <EditorField label="Height (px)" value={height} onChange={setHeight} error={errors.height} />
        <EditorField label="Min size (KB)" value={minKB} onChange={setMinKB} error={errors.minKB} />
        <EditorField label="Max size (KB)" value={maxKB} onChange={setMaxKB} error={errors.maxKB} />
        <label className="col-span-2 block">
          <span className="text-xs font-medium text-neutral-600">Output format</span>
          <select
            className="input mt-1"
            value={format}
            onChange={(event) => setFormat(event.target.value as ProcessingSettings['format'])}
          >
            <option value="jpeg">JPEG (compressed)</option>
            <option value="png">PNG (lossless)</option>
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="submit" className="btn-primary" disabled={hasErrors}>
          Apply settings
        </button>
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function EditorField({
  label,
  value,
  onChange,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-neutral-600">{label}</span>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        className={`input mt-1 ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-200' : ''}`}
      />
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}
