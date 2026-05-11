import { useEffect, useState } from "react";
import DashboardShell from "../components/DashboardShell.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest, getImageUrl } from "../lib/api.js";

const initialForm = {
  name: "",
  price: "",
  quantity: "",
  isVeg: "true",
  tags: "",
  image: null
};

export default function ChefDashboardPage() {
  const { token } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [dishes, setDishes] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadDishes() {
    setLoading(true);
    try {
      const data = await apiRequest("/api/chef/dishes", {}, token);
      setDishes(data.dishes);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDishes();
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const body = new FormData();
      body.append("name", form.name);
      body.append("price", form.price);
      body.append("quantity", form.quantity);
      body.append("isVeg", form.isVeg);
      body.append("tags", form.tags);

      if (form.image) {
        body.append("image", form.image);
      }

      await apiRequest(
        "/api/chef/dishes",
        {
          method: "POST",
          body
        },
        token
      );

      setForm(initialForm);
      await loadDishes();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function markSoldOut(id) {
    try {
      await apiRequest(`/api/chef/dishes/${id}/soldout`, { method: "PATCH" }, token);
      await loadDishes();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <DashboardShell
      title="Chef dashboard"
      subtitle="Publish your dish of the day, watch nutrition tags appear automatically, and manage inventory."
    >
      <section className="panel">
        <h3>Publish dish of the day</h3>
        <form className="stack grid-form" onSubmit={handleSubmit}>
          <label>
            Dish name
            <input
              value={form.name}
              onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
              required
            />
          </label>

          <label>
            Price (INR)
            <input
              type="number"
              value={form.price}
              onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
              required
            />
          </label>

          <label>
            Quantity available
            <input
              type="number"
              value={form.quantity}
              onChange={(event) => setForm((current) => ({ ...current, quantity: event.target.value }))}
              required
            />
          </label>

          <label>
            Veg / Non-veg
            <select
              value={form.isVeg}
              onChange={(event) => setForm((current) => ({ ...current, isVeg: event.target.value }))}
            >
              <option value="true">Veg</option>
              <option value="false">Non-veg</option>
            </select>
          </label>

          <label>
            Optional hints
            <input
              placeholder="grilled, high protein, salad"
              value={form.tags}
              onChange={(event) => setForm((current) => ({ ...current, tags: event.target.value }))}
            />
          </label>

          <label>
            Dish image
            <input
              type="file"
              accept="image/*"
              onChange={(event) => setForm((current) => ({ ...current, image: event.target.files?.[0] ?? null }))}
            />
          </label>

          {error ? <p className="form-error full-width">{error}</p> : null}

          <button type="submit" disabled={submitting} className="full-width">
            {submitting ? "Publishing..." : "Publish dish"}
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="section-row">
          <h3>Active listings</h3>
          <button type="button" className="secondary-button" onClick={loadDishes}>
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="muted">Loading listings...</p>
        ) : (
          <div className="card-grid">
            {dishes.map((dish) => (
              <article className="dish-card" key={dish.id}>
                <img src={getImageUrl(dish.imageUrl)} alt={dish.name} />
                <div className="dish-body">
                  <div className="section-row">
                    <h4>{dish.name}</h4>
                    <StatusBadge tone={dish.status === "ACTIVE" ? "success" : "warning"}>
                      {dish.status.replace("_", " ")}
                    </StatusBadge>
                  </div>
                  <p className="muted">
                    INR {dish.price} - Qty {dish.quantity} - {dish.estimatedCalories} cal - Health {dish.healthScore}/10
                  </p>
                  <div className="tag-row">
                    {dish.tags.map((tag) => (
                      <span className="tag" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="secondary-button"
                    disabled={dish.status === "SOLD_OUT"}
                    onClick={() => markSoldOut(dish.id)}
                  >
                    Mark sold out
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
