import type { Step } from '../types';
import { IconCheck } from './icons';

const LABELS = ['Exam', 'Document', 'Settings', 'Crop', 'Download'];

interface Props {
  current: Step;
  canNavigate: (step: Step) => boolean;
  onNavigate: (step: Step) => void;
}

export default function Stepper({ current, canNavigate, onNavigate }: Props) {
  return (
    <nav aria-label="Progress">
      <ol className="flex items-start">
        {LABELS.map((label, i) => {
          const step = (i + 1) as Step;
          const done = step < current;
          const active = step === current;
          const clickable = done && canNavigate(step);
          const completed = done && clickable;
          const skipped = done && !clickable;
          const hasNext = i < LABELS.length - 1;
          return (
            <li key={label} className={`flex items-start ${hasNext ? 'flex-1' : ''}`}>
              <button
                type="button"
                onClick={() => clickable && onNavigate(step)}
                disabled={!clickable}
                aria-current={active ? 'step' : undefined}
                className={`flex flex-col items-center gap-1.5 rounded-lg px-1.5 py-0.5 transition-all ${
                  clickable
                    ? 'cursor-pointer hover:scale-105 hover:bg-yellow-100/80 active:scale-95'
                    : 'cursor-default'
                }`}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm transition-colors ${
                    completed || active
                      ? 'border-2 border-black bg-yellow-400 font-bold text-black'
                      : skipped
                        ? 'border border-neutral-300 bg-neutral-100 font-medium text-neutral-400'
                        : 'border border-neutral-400 bg-neutral-100 font-semibold text-neutral-800'
                  }`}
                >
                  {completed ? <IconCheck className="h-4 w-4" /> : step}
                </span>
                <span
                  className={`whitespace-nowrap text-[10px] sm:text-xs ${
                    active
                      ? 'rounded-full bg-yellow-300 px-2.5 py-0.5 font-semibold text-black'
                      : skipped
                        ? 'py-0.5 font-medium text-neutral-400 line-through'
                        : 'py-0.5 font-medium text-neutral-700'
                  }`}
                >
                  {label}
                </span>
              </button>
              {hasNext && (
                <div
                  className={`mx-1 mt-4 h-px min-w-2 flex-1 sm:mx-2 sm:min-w-6 ${
                    completed ? 'bg-black' : 'bg-neutral-300'
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
