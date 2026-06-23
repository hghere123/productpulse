import { BarChart3, LockKeyhole, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const demoUsers = [
  { label: "Admin", email: "admin@productpulse.demo" },
  { label: "Analyst", email: "analyst@productpulse.demo" },
  { label: "Viewer", email: "viewer@productpulse.demo" }
];

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: demoUsers[0].email, password: "password123" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      await login(form);
      navigate(location.state?.from ?? "/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-[0.95fr_1.05fr]">
      <section className="flex min-h-[42vh] flex-col justify-between bg-ink p-8 text-white lg:min-h-screen lg:p-12">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-md bg-citrus text-ink">
            <BarChart3 size={23} />
          </div>
          <div>
            <p className="font-display text-xl font-bold">ProductPulse</p>
            <p className="text-sm text-white/65">Analytics and churn intelligence</p>
          </div>
        </div>
        <div className="max-w-xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.24em] text-citrus">Portfolio-grade SaaS analytics</p>
          <h1 className="font-display text-4xl font-bold leading-tight md:text-6xl">
            Product health, retention, experiments, and churn in one command center.
          </h1>
        </div>
        <div className="grid gap-3 text-sm text-white/75 md:grid-cols-3">
          <span className="rounded-md border border-white/12 p-3">52k+ seeded events</span>
          <span className="rounded-md border border-white/12 p-3">Random Forest scoring</span>
          <span className="rounded-md border border-white/12 p-3">Role-based access</span>
        </div>
      </section>

      <section className="flex items-center justify-center p-6 md:p-10">
        <form onSubmit={handleSubmit} className="panel w-full max-w-md p-6 md:p-8">
          <div className="mb-7 flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-tide">Secure workspace</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-ink">Sign in</h2>
            </div>
            <div className="grid h-10 w-10 place-items-center rounded-md bg-citrus/80 text-ink">
              <ShieldCheck size={21} />
            </div>
          </div>

          <div className="mb-4 grid gap-2">
            {demoUsers.map((user) => (
              <button
                className={`ghost-button justify-start ${form.email === user.email ? "border-tide bg-tide/5 text-tide" : ""}`}
                key={user.email}
                type="button"
                onClick={() => setForm((current) => ({ ...current, email: user.email }))}
              >
                <LockKeyhole size={16} />
                {user.label}: {user.email}
              </button>
            ))}
          </div>

          <label className="mb-4 block text-sm font-semibold text-ink">
            Email
            <input className="field mt-2 w-full" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </label>
          <label className="mb-5 block text-sm font-semibold text-ink">
            Password
            <input
              className="field mt-2 w-full"
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </label>

          {error ? <p className="mb-4 rounded-md bg-coral/10 p-3 text-sm font-semibold text-coral">{error}</p> : null}

          <button className="primary-button w-full" disabled={submitting} type="submit">
            {submitting ? "Signing in..." : "Open dashboard"}
          </button>
        </form>
      </section>
    </main>
  );
}
