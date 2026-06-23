export default function MetricCard({ icon: Icon, label, value, detail }) {
  return (
    <article className="metric-card">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-semibold text-ink/60">{label}</p>
        <span className="grid h-9 w-9 place-items-center rounded-md bg-citrus/70 text-ink">{Icon ? <Icon size={18} /> : null}</span>
      </div>
      <p className="font-display text-3xl font-bold text-ink">{value}</p>
      {detail ? <p className="mt-2 text-sm text-ink/55">{detail}</p> : null}
    </article>
  );
}
