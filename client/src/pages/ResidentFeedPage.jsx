import { useEffect, useState } from "react";
import DashboardShell from "../components/DashboardShell.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest, getImageUrl } from "../lib/api.js";

export default function ResidentFeedPage() {
  const { token } = useAuth();
  const [dishes, setDishes] = useState([]);
  const [filters, setFilters] = useState({
    veg: false,
    highProtein: false,
    lowCalorie: false
  });
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadFeed(nextFilters = filters) {
    setLoading(true);
    const query = new URLSearchParams();

    if (nextFilters.veg) query.set("veg", "true");
    if (nextFilters.highProtein) query.set("highProtein", "true");
    if (nextFilters.lowCalorie) query.set("lowCalorie", "true");

    try {
      const data = await apiRequest(`/api/resident/feed?${query.toString()}`, {}, token);
      setDishes(data.dishes);
    } catch (requestError) {
      setFeedback(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFeed(filters);
  }, []);

  async function placeOrder(dishId) {
    try {
      const data = await apiRequest(
        "/api/resident/orders",
        {
          method: "POST",
          body: JSON.stringify({ dishId })
        },
        token
      );

      setFeedback(
        data.order.assignment
          ? `Order placed and assigned to ${data.order.assignment.riderName} (${data.order.assignment.distanceKm} km away).`
          : "Order placed. No rider was available within 2 km, so it is currently unassigned."
      );
      await loadFeed(filters);
    } catch (requestError) {
      setFeedback(requestError.message);
    }
  }

  function toggleFilter(key) {
    const nextFilters = { ...filters, [key]: !filters[key] };
    setFilters(nextFilters);
    loadFeed(nextFilters);
  }

  return (
    <DashboardShell
      title="Resident feed"
      subtitle="Browse dishes from chefs in your society only, filter by food preference, and place a one-tap order."
    >
      <section className="panel">
        <div className="filter-row">
          <button type="button" className={filters.veg ? "filter-chip active" : "filter-chip"} onClick={() => toggleFilter("veg")}>
            Veg
          </button>
          <button
            type="button"
            className={filters.highProtein ? "filter-chip active" : "filter-chip"}
            onClick={() => toggleFilter("highProtein")}
          >
            High Protein
          </button>
          <button
            type="button"
            className={filters.lowCalorie ? "filter-chip active" : "filter-chip"}
            onClick={() => toggleFilter("lowCalorie")}
          >
            Low Calorie
          </button>
        </div>

        {feedback ? <p className="info-banner">{feedback}</p> : null}

        {loading ? (
          <p className="muted">Loading same-society dishes...</p>
        ) : (
          <div className="card-grid">
            {dishes.map((dish) => (
              <article className="dish-card" key={dish.id}>
                <img src={getImageUrl(dish.imageUrl)} alt={dish.name} />
                <div className="dish-body">
                  <div className="section-row">
                    <h4>{dish.name}</h4>
                    <StatusBadge tone="success">INR {dish.price}</StatusBadge>
                  </div>
                  <p className="muted">By {dish.chef.name}</p>
                  <p className="muted">
                    {dish.estimatedCalories} cal • Health {dish.healthScore}/10 • Qty left {dish.quantity}
                  </p>
                  <div className="tag-row">
                    {dish.tags.map((tag) => (
                      <span className="tag" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <button type="button" onClick={() => placeOrder(dish.id)}>
                    Place order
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
