const QUOTES = [
  {
    text: 'Suffer by choice or suffer by consequence—the suffer is the same; the outcome isn’t.',
    className: 'quote-sky',
  },
  {
    text: 'Bigger dreams call for healthier habits and healthier habits require more self-discipline.',
    className: 'quote-saffron',
  },
  {
    text: 'Avoid any situation where God is your only witness.',
    className: 'quote-white',
  },
  {
    text: 'Action is antidote to anxiety.',
    className: 'quote-green',
  },
  {
    text: 'घी खत्म नहीं होने देना है।',
    className: 'quote-gold',
    lang: 'hi',
  },
];

function QuoteItems() {
  return QUOTES.map((quote, index) => (
    <span className="motivation-item" key={quote.text}>
      <span className={quote.className} lang={quote.lang}>{quote.text}</span>
      {index < QUOTES.length - 1 && (
        <span className="motivation-separator" aria-hidden="true">✦</span>
      )}
    </span>
  ));
}

export default function MotivationTicker() {
  return (
    <section id="tips" className="motivation-quotes scroll-mt-24" aria-label="Motivational quotes">
      <p className="motivation-quotes-track">
        <span className="motivation-quotes-copy"><QuoteItems /></span>
        <span className="motivation-quotes-copy" aria-hidden="true"><QuoteItems /></span>
      </p>
    </section>
  );
}
