import { useState } from 'react';
import Cropper from 'react-easy-crop';
import 'react-easy-crop/react-easy-crop.css';
import type { Area, Point, ProcessingSettings, ProcessResult } from '../types';
import {
  compressToRange,
  getCroppedCanvas,
  loadImage,
  resizeToExact,
} from '../lib/image';
import { aspectOf, ratioLabel } from '../lib/ratio';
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
  onBack,
  onDone,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

      <div className="card mt-5 overflow-hidden">
        <div className="relative h-[300px] w-full bg-neutral-900 sm:h-[420px]">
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

        <div className="space-y-4 border-t border-neutral-200 bg-white p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <span className="w-12 shrink-0 text-xs font-semibold text-neutral-700">Zoom</span>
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
            <span className="w-12 shrink-0 text-right font-mono text-xs font-semibold text-neutral-800">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onRotationChange((rotation + 270) % 360)}
            >
              <IconRotateLeft className="h-4 w-4" /> Rotate left
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onRotationChange((rotation + 90) % 360)}
            >
              <IconRotateRight className="h-4 w-4" /> Rotate right
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                onCropChange({ x: 0, y: 0 });
                onZoomChange(1);
                onRotationChange(0);
              }}
            >
              <IconRefresh className="h-4 w-4" /> Reset view
            </button>
            <div className="w-full sm:ml-auto sm:w-auto">
              <button
                type="button"
                className="btn-primary w-full sm:w-auto"
                onClick={process}
                disabled={busy || !areaPixels}
              >
                {busy ? 'Processing…' : 'Process Image'}
              </button>
            </div>
          </div>

          {error && <Alert kind="error">{error}</Alert>}
          <p className="text-xs text-neutral-600">
            The crop box is locked to {ratioLabel(settings.width, settings.height)}. Rotation
            recalculates the crop area automatically — the image is never stretched.
          </p>
        </div>
      </div>
    </div>
  );
}
