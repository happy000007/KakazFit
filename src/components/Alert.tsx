import type { ReactNode } from 'react';
import { IconAlert, IconInfo } from './icons';

type Kind = 'info' | 'warning' | 'error';

const styles: Record<Kind, string> = {
  info: 'border-yellow-400/80 bg-yellow-50 text-neutral-900',
  warning: 'border-amber-300 bg-amber-50 text-amber-900',
  error: 'border-red-300 bg-red-50 text-red-900',
};

export default function Alert({
  kind = 'info',
  children,
}: {
  kind?: Kind;
  children: ReactNode;
}) {
  const Icon = kind === 'info' ? IconInfo : IconAlert;
  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm ${styles[kind]}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
