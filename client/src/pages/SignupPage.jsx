import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../lib/api.js";
import { roleHomeMap } from "../components/ProtectedRoute.jsx";

const initialState = {
  name: "",
  email: "",
  password: "",
  role: "RESIDENT",
  societyId: "",
  lat: "",
  lng: ""
};

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [societies, setSocieties] = useState([]);
  const [form, setForm] = useState(initialState);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest("/api/meta/societies")
      .then((data) => setSocieties(data.societies))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const user = await signup({
        ...form,
        societyId: Number(form.societyId),
        lat: Number(form.lat),
        lng: Number(form.lng)
      });

      navigate(roleHomeMap[user.role], { replace: true });
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card wide">
        <p className="eyebrow">Get Started</p>
        <h1>Create your account</h1>
        <p className="muted">Pick a role, join a society, and use simple coordinates to simulate local matching.</p>

        {loading ? (
          <p className="muted">Loading societies...</p>
        ) : (
          <form className="stack grid-form" onSubmit={handleSubmit}>
            <label>
              Name
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </label>

            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                required
              />
            </label>

            <label>
              Role
              <select
                value={form.role}
                onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
              >
                <option value="CHEF">HomeChef</option>
                <option value="RESIDENT">Resident</option>
                <option value="RIDER">Rider</option>
              </select>
            </label>

            <label>
              Society
              <select
                value={form.societyId}
                onChange={(event) => setForm((current) => ({ ...current, societyId: event.target.value }))}
                required
              >
                <option value="">Select society</option>
                {societies.map((society) => (
                  <option key={society.id} value={society.id}>
                    {society.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Latitude
              <input
                type="number"
                step="0.0001"
                value={form.lat}
                onChange={(event) => setForm((current) => ({ ...current, lat: event.target.value }))}
                required
              />
            </label>

            <label>
              Longitude
              <input
                type="number"
                step="0.0001"
                value={form.lng}
                onChange={(event) => setForm((current) => ({ ...current, lng: event.target.value }))}
                required
              />
            </label>

            {error ? <p className="form-error full-width">{error}</p> : null}

            <button type="submit" disabled={submitting} className="full-width">
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>
        )}

        <p className="helper-text">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}
