import { IconCrop } from './icons';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-yellow-500 bg-yellow-400">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4">
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-black"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-black bg-black text-yellow-400 shadow-sm">
            <IconCrop className="h-5 w-5" />
          </span>
          <span className="brand-wordmark text-outline-black text-xl font-extrabold tracking-tight text-white">
            KakazFit
          </span>
        </a>
        <nav aria-label="Main navigation" className="flex items-center gap-1 text-xs font-bold sm:text-sm">
          <a
            href="#top"
            className="whitespace-nowrap rounded-md px-1.5 py-1.5 text-black transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-black active:scale-95 sm:px-2.5"
          >
            Home
          </a>
          <a
            href="#how-it-works"
            className="whitespace-nowrap rounded-md px-1.5 py-1.5 text-black transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-black active:scale-95 sm:px-2.5"
          >
            How It Works
          </a>
          <a
            href="#about"
            className="whitespace-nowrap rounded-md px-1.5 py-1.5 text-black transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-black active:scale-95 sm:px-2.5"
          >
            About
          </a>
          <a
            href="#tips"
            className="whitespace-nowrap rounded-md px-1.5 py-1.5 text-black transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-black active:scale-95 sm:px-2.5"
          >
            Tips
          </a>
        </nav>
      </div>
    </header>
  );
}
