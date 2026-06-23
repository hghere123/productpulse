export default function ChartPanel({ title, eyebrow, action, children }) {
  return (
    <section className="panel min-h-[320px] p-4 md:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          {eyebrow ? <p className="text-xs font-bold uppercase tracking-[0.18em] text-tide">{eyebrow}</p> : null}
          <h3 className="font-display text-xl font-bold text-ink">{title}</h3>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
