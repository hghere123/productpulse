import { useEffect, useState } from "react";
import DashboardShell from "../components/DashboardShell.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { apiRequest } from "../lib/api.js";

export default function ResidentOrdersPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadOrders() {
    setLoading(true);
    try {
      const data = await apiRequest("/api/resident/orders", {}, token);
      setOrders(data.orders);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  return (
    <DashboardShell
      title="My orders"
      subtitle="Track every order you have placed, including assigned rider status and delivery progress."
    >
      <section className="panel">
        <div className="section-row">
          <h3>Order timeline</h3>
          <button type="button" className="secondary-button" onClick={loadOrders}>
            Refresh
          </button>
        </div>
        {error ? <p className="form-error">{error}</p> : null}
        {loading ? (
          <p className="muted">Loading your orders...</p>
        ) : (
          <div className="list-stack">
            {orders.map((order) => (
              <article className="order-card" key={order.id}>
                <div className="section-row">
                  <div>
                    <h4>{order.dish.name}</h4>
                    <p className="muted">
                      Chef {order.chef.name} • Rider {order.rider?.name ?? "Not assigned"}
                    </p>
                  </div>
                  <StatusBadge tone={order.status === "DELIVERED" ? "success" : "neutral"}>
                    {order.status.replaceAll("_", " ")}
                  </StatusBadge>
                </div>
                <p className="muted">
                  Total INR {order.totalPrice} • Ordered {new Date(order.createdAt).toLocaleString()}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
