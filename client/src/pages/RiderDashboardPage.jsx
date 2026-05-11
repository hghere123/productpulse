import { useEffect, useState } from "react";
import DashboardShell from "../components/DashboardShell.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../lib/api.js";

export default function RiderDashboardPage() {
  const { token, user, setUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState("");

  async function loadOrders() {
    setLoading(true);
    try {
      const data = await apiRequest("/api/rider/orders", {}, token);
      setOrders(data.orders);
    } catch (requestError) {
      setFeedback(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function updateAvailability(isAvailable) {
    try {
      const data = await apiRequest(
        "/api/rider/availability",
        {
          method: "PATCH",
          body: JSON.stringify({ isAvailable })
        },
        token
      );
      setUser(data.user);
      setFeedback(`Availability turned ${isAvailable ? "on" : "off"}.`);
    } catch (requestError) {
      setFeedback(requestError.message);
    }
  }

  async function advanceOrder(id, action) {
    try {
      await apiRequest(`/api/rider/orders/${id}/${action}`, { method: "PATCH" }, token);
      setFeedback(`Order ${action} updated successfully.`);
      await loadOrders();
    } catch (requestError) {
      setFeedback(requestError.message);
    }
  }

  return (
    <DashboardShell
      title="Rider dashboard"
      subtitle="Toggle availability, watch assigned jobs land automatically, then progress them from accepted to delivered."
    >
      <section className="panel">
        <div className="section-row">
          <div>
            <h3>Availability</h3>
            <p className="muted">Nearest available riders within 2 km are auto-assigned when residents order.</p>
          </div>
          <button type="button" onClick={() => updateAvailability(!user.isAvailable)}>
            Turn {user.isAvailable ? "Off" : "On"}
          </button>
        </div>
        <StatusBadge tone={user.isAvailable ? "success" : "warning"}>
          {user.isAvailable ? "Available for delivery" : "Unavailable"}
        </StatusBadge>
        {feedback ? <p className="info-banner">{feedback}</p> : null}
      </section>

      <section className="panel">
        <div className="section-row">
          <h3>Assigned jobs</h3>
          <button type="button" className="secondary-button" onClick={loadOrders}>
            Refresh
          </button>
        </div>
        {loading ? (
          <p className="muted">Loading delivery jobs...</p>
        ) : (
          <div className="list-stack">
            {orders.map((order) => (
              <article className="order-card" key={order.id}>
                <div className="section-row">
                  <div>
                    <h4>{order.dish.name}</h4>
                    <p className="muted">
                      Pick up from {order.chef.name}, deliver to {order.resident.name}
                    </p>
                  </div>
                  <StatusBadge tone={order.status === "DELIVERED" ? "success" : "neutral"}>
                    {order.status.replaceAll("_", " ")}
                  </StatusBadge>
                </div>
                <div className="button-row">
                  {order.status === "ASSIGNED" ? (
                    <button type="button" onClick={() => advanceOrder(order.id, "accept")}>
                      Accept job
                    </button>
                  ) : null}
                  {order.status === "ACCEPTED" ? (
                    <button type="button" onClick={() => advanceOrder(order.id, "pickup")}>
                      Mark picked up
                    </button>
                  ) : null}
                  {order.status === "PICKED_UP" ? (
                    <button type="button" onClick={() => advanceOrder(order.id, "deliver")}>
                      Mark delivered
                    </button>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
