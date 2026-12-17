export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-neutral-500 sm:flex-row">
        <span>© {new Date().getFullYear()} KakazFit</span>
        <span>All processing happens locally in your browser.</span>
      </div>
    </footer>
  );
}
