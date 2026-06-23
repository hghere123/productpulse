import {
  Activity,
  ArrowDownToLine,
  BarChart3,
  BrainCircuit,
  ChevronDown,
  FlaskConical,
  Gauge,
  LogOut,
  MousePointerClick,
  RefreshCw,
  Shield,
  Timer,
  TrendingUp,
  Users
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import ChartPanel from "../components/ChartPanel.jsx";
import CohortHeatmap from "../components/CohortHeatmap.jsx";
import MetricCard from "../components/MetricCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { API_URL, apiRequest, withQuery } from "../lib/api.js";

const riskColors = { LOW: "#2f7f95", MEDIUM: "#d7f171", HIGH: "#ef6f5e" };

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoIso(days) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
}

function number(value) {
  return new Intl.NumberFormat("en-US").format(value ?? 0);
}

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value ?? 0);
}

export default function DashboardPage() {
  const { token, user, logout } = useAuth();
  const [filters, setFilters] = useState({
    startDate: daysAgoIso(90),
    endDate: todayIso(),
    segment: "All",
    geography: "All",
    device: "All",
    channel: "All"
  });
  const [meta, setMeta] = useState({ segments: ["All"], geographies: ["All"], devices: ["All"], channels: ["All"] });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");
    try {
      const query = filters;
      const [metaData, kpis, timeSeries, funnel, cohorts, experiments, churn] = await Promise.all([
        apiRequest("/api/meta/filters", {}, token),
        apiRequest(withQuery("/api/analytics/kpis", query), {}, token),
        apiRequest(withQuery("/api/analytics/timeseries", query), {}, token),
        apiRequest(withQuery("/api/analytics/funnel", query), {}, token),
        apiRequest(withQuery("/api/analytics/cohorts", query), {}, token),
        user.role === "VIEWER" ? Promise.resolve({ experiment: null }) : apiRequest("/api/analytics/experiments", {}, token),
        apiRequest(withQuery("/api/analytics/churn", query), {}, token)
      ]);

      setMeta(metaData);
      setData({ kpis, timeSeries, funnel, cohorts, experiments, churn });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, [token]);

  const cards = data?.kpis?.cards ?? {};
  const exportUrl = `${API_URL}${withQuery("/api/export/kpis.csv", filters)}`;

  return (
    <main className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-ink/10 bg-ink px-5 py-6 text-white lg:flex lg:flex-col">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-md bg-citrus text-ink">
            <BarChart3 size={23} />
          </div>
          <div>
            <p className="font-display text-xl font-bold">ProductPulse</p>
            <p className="text-xs text-white/60">Growth intelligence</p>
          </div>
        </div>
        <nav className="mt-10 grid gap-2 text-sm font-semibold text-white/70">
          {["Overview", "Funnel", "Cohorts", "Experiments", "Churn"].map((item) => (
            <a className="rounded-md px-3 py-2 transition hover:bg-white/10 hover:text-white" href={`#${item.toLowerCase()}`} key={item}>
              {item}
            </a>
          ))}
        </nav>
        <div className="mt-auto rounded-md border border-white/12 p-4">
          <p className="text-sm font-semibold">{user.name}</p>
          <p className="mt-1 text-xs text-white/55">{user.role}</p>
          <button className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-citrus" onClick={logout} type="button">
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      <section className="lg:pl-64">
        <header className="sticky top-0 z-10 border-b border-ink/10 bg-linen/88 px-4 py-4 backdrop-blur md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-tide">Executive analytics workspace</p>
              <h1 className="font-display text-2xl font-bold text-ink md:text-3xl">Product health and churn command center</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {user.role !== "VIEWER" ? (
                <a className="ghost-button" href={exportUrl}>
                  <ArrowDownToLine size={16} />
                  Export CSV
                </a>
              ) : null}
              <button className="primary-button" disabled={loading} onClick={loadDashboard} type="button">
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>
          </div>
        </header>

        <div className="px-4 py-5 md:px-8">
          <section className="panel mb-5 grid gap-3 p-4 md:grid-cols-6" aria-label="Dashboard filters">
            <label className="text-xs font-bold uppercase tracking-[0.14em] text-ink/55">
              Start
              <input className="field mt-2 w-full" type="date" value={filters.startDate} onChange={(event) => setFilters({ ...filters, startDate: event.target.value })} />
            </label>
            <label className="text-xs font-bold uppercase tracking-[0.14em] text-ink/55">
              End
              <input className="field mt-2 w-full" type="date" value={filters.endDate} onChange={(event) => setFilters({ ...filters, endDate: event.target.value })} />
            </label>
            <Select label="Segment" value={filters.segment} options={meta.segments} onChange={(segment) => setFilters({ ...filters, segment })} />
            <Select label="Geography" value={filters.geography} options={meta.geographies} onChange={(geography) => setFilters({ ...filters, geography })} />
            <Select label="Device" value={filters.device} options={meta.devices} onChange={(device) => setFilters({ ...filters, device })} />
            <Select label="Channel" value={filters.channel} options={meta.channels} onChange={(channel) => setFilters({ ...filters, channel })} />
          </section>

          {error ? <p className="mb-5 rounded-md bg-coral/10 p-3 text-sm font-semibold text-coral">{error}</p> : null}

          <div className={loading ? "pointer-events-none opacity-60" : ""}>
            <section id="overview" className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <MetricCard icon={Users} label="DAU" value={number(cards.dau)} detail={`WAU ${number(cards.wau)} / MAU ${number(cards.mau)}`} />
              <MetricCard icon={TrendingUp} label="Retention rate" value={`${cards.retentionRate ?? 0}%`} detail={`Churn ${cards.churnRate ?? 0}%`} />
              <MetricCard icon={Timer} label="Avg session" value={`${cards.averageSessionMinutes ?? 0}m`} detail="Average session duration" />
              <MetricCard icon={Gauge} label="Revenue" value={money(cards.revenue)} detail={`ARPU ${money(cards.arpu)}`} />
            </section>

            <section className="mt-5 grid gap-5 xl:grid-cols-[1.3fr_0.7fr]">
              <ChartPanel title="KPI trend" eyebrow="Daily product performance">
                <ResponsiveContainer width="100%" height={290}>
                  <AreaChart data={data?.timeSeries?.series ?? []}>
                    <defs>
                      <linearGradient id="activeUsers" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="5%" stopColor="#2f7f95" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#2f7f95" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#18201c18" vertical={false} />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Area dataKey="activeUsers" name="Active users" stroke="#2f7f95" fill="url(#activeUsers)" strokeWidth={2} />
                    <Line dataKey="avgSessionMinutes" name="Avg session minutes" stroke="#ef6f5e" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </ChartPanel>

              <ChartPanel title="Top features" eyebrow="Adoption signal">
                <ResponsiveContainer width="100%" height={290}>
                  <BarChart data={data?.kpis?.topFeatures ?? []} layout="vertical" margin={{ left: 18 }}>
                    <CartesianGrid stroke="#18201c14" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis dataKey="featureName" type="category" width={92} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="usageCount" name="Usage events" fill="#304f3d" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartPanel>
            </section>

            <section id="funnel" className="mt-5 grid gap-5 xl:grid-cols-2">
              <ChartPanel title="Conversion funnel" eyebrow="Landing to subscription">
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={data?.funnel?.steps ?? []}>
                    <CartesianGrid stroke="#18201c14" vertical={false} />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} interval={0} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="users" name="Users" fill="#2f7f95" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartPanel>

              <ChartPanel title="A/B test result" eyebrow="Experiment analysis">
                {data?.experiments?.experiment ? (
                  <ExperimentPanel experiment={data.experiments.experiment} />
                ) : (
                  <div className="grid h-[260px] place-items-center text-center text-sm text-ink/55">
                    <div>
                      <Shield className="mx-auto mb-3 text-tide" />
                      Experiment details are available to Admin and Analyst roles.
                    </div>
                  </div>
                )}
              </ChartPanel>
            </section>

            <section id="cohorts" className="mt-5">
              <ChartPanel title="Cohort retention heatmap" eyebrow="Signup month retention">
                <CohortHeatmap cohorts={data?.cohorts?.cohorts ?? []} />
              </ChartPanel>
            </section>

            <section id="churn" className="mt-5 grid gap-5 xl:grid-cols-[0.65fr_1.35fr]">
              <ChartPanel title="Churn risk distribution" eyebrow="Random Forest scoring">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={data?.churn?.distribution ?? []} dataKey="users" nameKey="band" innerRadius={68} outerRadius={105} paddingAngle={3}>
                      {(data?.churn?.distribution ?? []).map((entry) => (
                        <Cell fill={riskColors[entry.band]} key={entry.band} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </ChartPanel>

              <ChartPanel title="High-risk users" eyebrow="Risk score and contributing factors">
                <div className="overflow-x-auto">
                  <table className="min-w-full border-separate border-spacing-y-2">
                    <thead>
                      <tr className="text-xs font-bold uppercase tracking-[0.14em] text-ink/45">
                        <th className="table-cell">User</th>
                        <th className="table-cell">Segment</th>
                        <th className="table-cell">Risk</th>
                        <th className="table-cell">LTV</th>
                        <th className="table-cell">Top factors</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(data?.churn?.highRiskUsers ?? []).map((row) => (
                        <tr className="bg-white" key={row.id}>
                          <td className="table-cell rounded-l-md">
                            <p className="font-semibold text-ink">{row.name}</p>
                            <p className="text-xs text-ink/50">{row.email}</p>
                          </td>
                          <td className="table-cell text-ink/65">{row.segment}</td>
                          <td className="table-cell">
                            <span className="rounded-md bg-coral/12 px-2 py-1 text-sm font-bold text-coral">{Math.round(row.score * 100)}%</span>
                          </td>
                          <td className="table-cell text-ink/65">{money(row.lifetimeValue)}</td>
                          <td className="table-cell rounded-r-md text-ink/65">
                            {(row.topFactors ?? []).map((factor) => factor.factor).join(", ") || "Balanced usage profile"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </ChartPanel>
            </section>

            <section className="mt-5 grid gap-5 xl:grid-cols-2">
              <ChartPanel title="Model comparison" eyebrow="ML evaluation report">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={data?.churn?.modelMetrics ?? []}>
                    <CartesianGrid stroke="#18201c14" vertical={false} />
                    <XAxis dataKey="modelName" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0.75, 1]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="accuracy" fill="#2f7f95" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="rocAuc" fill="#ef6f5e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartPanel>

              <ChartPanel title="Operational summary" eyebrow="Business impact narrative">
                <div className="grid h-[280px] content-center gap-4">
                  <SummaryRow icon={Activity} label="Activation" value={`${cards.conversionRate ?? 0}%`} text="Signup-to-paid conversion across the selected segment." />
                  <SummaryRow icon={BrainCircuit} label="Churn model" value="92.7%" text="Seeded Random Forest accuracy, with precision/recall tracked for model governance." />
                  <SummaryRow icon={MousePointerClick} label="Experiment" value={data?.experiments?.experiment?.lift ? `${data.experiments.experiment.lift}pp` : "Locked"} text="Variant lift is calculated with a two-proportion significance test." />
                </div>
              </ChartPanel>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

function Select({ label, value, options, onChange }) {
  return (
    <label className="relative text-xs font-bold uppercase tracking-[0.14em] text-ink/55">
      {label}
      <select className="field mt-2 w-full appearance-none pr-8" value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute bottom-2.5 right-2.5 text-ink/35" size={16} />
    </label>
  );
}

function ExperimentPanel({ experiment }) {
  return (
    <div className="grid gap-4">
      <div>
        <p className="font-display text-lg font-bold text-ink">{experiment.name}</p>
        <p className="mt-1 text-sm text-ink/60">{experiment.hypothesis}</p>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {experiment.variants.map((variant) => (
          <div className="rounded-md border border-ink/10 bg-white p-4" key={variant.variant}>
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display text-2xl font-bold text-ink">Variant {variant.variant}</p>
              <FlaskConical className="text-tide" size={20} />
            </div>
            <p className="text-sm text-ink/55">{number(variant.users)} users</p>
            <p className="mt-3 font-display text-3xl font-bold text-ink">{variant.conversionRate}%</p>
            <p className="mt-1 text-sm text-ink/55">Conversion rate</p>
            <p className="mt-3 text-sm text-ink/65">Retention {variant.retentionRate}% / Engagement {variant.engagementScore}</p>
          </div>
        ))}
      </div>
      <div className="rounded-md bg-tide/10 p-4 text-sm text-ink">
        <p className="font-semibold">{experiment.summary}</p>
        <p className="mt-1 text-ink/60">p-value {experiment.significance.pValue}, z-score {experiment.significance.zScore}</p>
      </div>
    </div>
  );
}

function SummaryRow({ icon: Icon, label, value, text }) {
  return (
    <div className="flex items-start gap-4 rounded-md border border-ink/10 bg-white p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-citrus/70 text-ink">
        <Icon size={18} />
      </span>
      <div>
        <p className="text-sm font-semibold text-ink/55">{label}</p>
        <p className="font-display text-2xl font-bold text-ink">{value}</p>
        <p className="text-sm text-ink/55">{text}</p>
      </div>
    </div>
  );
}
