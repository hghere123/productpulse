function colorFor(rate) {
  if (rate >= 70) return "bg-tide text-white";
  if (rate >= 45) return "bg-tide/70 text-white";
  if (rate >= 25) return "bg-citrus/80 text-ink";
  if (rate > 0) return "bg-coral/20 text-ink";
  return "bg-ink/5 text-ink/35";
}

export default function CohortHeatmap({ cohorts }) {
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[860px]">
        <div className="grid grid-cols-[110px_70px_repeat(12,52px)] gap-1 text-xs font-bold uppercase tracking-[0.12em] text-ink/45">
          <span>Cohort</span>
          <span>Users</span>
          {Array.from({ length: 12 }, (_value, index) => (
            <span className="text-center" key={index}>
              M{index}
            </span>
          ))}
        </div>
        <div className="mt-2 grid gap-1">
          {cohorts.map((cohort) => (
            <div className="grid grid-cols-[110px_70px_repeat(12,52px)] gap-1" key={cohort.cohort}>
              <span className="rounded-md bg-white px-2 py-2 text-sm font-semibold text-ink">{cohort.cohort}</span>
              <span className="rounded-md bg-white px-2 py-2 text-sm text-ink/65">{cohort.users}</span>
              {cohort.retention.map((month) => (
                <span className={`rounded-md py-2 text-center text-xs font-bold ${colorFor(month.rate)}`} key={`${cohort.cohort}-${month.month}`}>
                  {month.rate ? `${Math.round(month.rate)}%` : ""}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
