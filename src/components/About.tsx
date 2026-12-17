import MotivationTicker from './MotivationTicker';

function Feature({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-xl border-2 border-black bg-white p-4 shadow-sm">
      <h3 className="text-sm font-bold text-black">{title}</h3>
      <p className="mt-1 text-sm text-neutral-600">{text}</p>
    </div>
  );
}

export default function About() {
  return (
    <section id="about" className="scroll-mt-16 border-t border-neutral-200 bg-neutral-50">
      <div className="mx-auto max-w-5xl px-4 py-12">
        <h2 className="border-l-4 border-yellow-400 pl-3 text-xl font-extrabold text-black">
          About KakazFit
        </h2>
        <div className="footer-credit-banner mt-5" role="group" aria-label="Developer credits">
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
        <MotivationTicker />
        <p className="mt-3 max-w-3xl text-sm leading-6 text-neutral-600">
          KakazFit prepares application photographs, signatures and thumb impressions for UKPSC,
          UKSSSC, Uttarakhand D.El.Ed, SSC, and any custom form via Customize Image. It resizes to
          exact pixel dimensions, locks the required aspect ratio, and compresses to a target file
          size — entirely in your browser.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Feature
            title="Exact pixels"
            text="Output is always the exact width and height of the selected preset. No stretching, no approximations."
          />
          <Feature
            title="Locked ratios"
            text="Ratios come from width ÷ height (for example 180 ÷ 7 = 18:7) and stay locked through crop, zoom and rotation."
          />
          <Feature
            title="Private by design"
            text="Images are processed locally with HTML canvas. No file is ever uploaded to a server."
          />
        </div>
        <p className="mt-6 text-xs text-neutral-500">
          Always follow the latest instructions on the official recruitment portal. File-size
          ranges shown here are adjustable processing defaults.
        </p>
      </div>
    </section>
  );
}
