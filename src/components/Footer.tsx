export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-neutral-500 sm:flex-row">
        <span>© {new Date().getFullYear()} KakazFit</span>
        <span>All processing happens locally in your browser.</span>
      </div>
      <div className="footer-credit-banner" role="group" aria-label="Developer credits">
        <p className="footer-credit-track">
          <span className="footer-credit-copy">
            Developed by the team — Chief Engineers:{' '}
            <span className="footer-credit-name credit-name-one">Punit Pichai</span>,{' '}
            <span className="footer-credit-name credit-name-two">Manoj Musk</span>, and{' '}
            <span className="footer-credit-name credit-name-three">Ankit Zukerburg</span>.
          </span>
          <span className="footer-credit-copy" aria-hidden="true">
            Developed by the team — Chief Engineers:{' '}
            <span className="footer-credit-name credit-name-one">Punit Pichai</span>,{' '}
            <span className="footer-credit-name credit-name-two">Manoj Musk</span>, and{' '}
            <span className="footer-credit-name credit-name-three">Ankit Zukerburg</span>.
          </span>
        </p>
      </div>
    </footer>
  );
}
