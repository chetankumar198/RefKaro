import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { getMyOrders } from "../services/order.service";
import OrderCard from "../components/OrderCard";
import { useAuth } from "../context/AuthContext";

const PROMPT_KEY = "review_prompted_orders";

const Orders = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  /* ---------- Guard: USER only ---------- */
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    if (!user?.roles?.includes("USER")) {
      navigate("/choose-mode");
      return;
    }

    fetchOrders();
    // eslint-disable-next-line
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(false);
      const list = await getMyOrders();
      const safeList = Array.isArray(list) ? list : [];
      setOrders(safeList);

      triggerReviewPrompt(safeList);
    } catch (err) {
      setError(true);
      toast.error(err?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- ⭐ Auto Review Prompt ---------- */
  const triggerReviewPrompt = (orders) => {
    const prompted =
      JSON.parse(localStorage.getItem(PROMPT_KEY)) || [];

    const target = orders.find(
      (o) =>
        o.status === "COMPLETED" &&
        !o.rating &&
        !prompted.includes(o._id)
    );

    if (!target) return;

    toast(
      `⭐ Rate your experience for Order #${target._id.slice(
        -5
      )}`,
      {
        duration: 5000,
      }
    );

    localStorage.setItem(
      PROMPT_KEY,
      JSON.stringify([...prompted, target._id])
    );
  };

  /* ---------- Buckets ---------- */
  const activeOrders = orders.filter((o) =>
    ["PLACED", "IN_PROGRESS"].includes(o.status)
  );

  const completedOrders = orders.filter(
    (o) => o.status === "COMPLETED"
  );

  /* ---------- Visibility Resolver ---------- */
  const resolveVisibility = (order) => ({
    showProviderPhone:
      order.status === "IN_PROGRESS" ||
      order.status === "COMPLETED",

    showProviderAddress:
      order.status === "COMPLETED",

    showPartialProviderAddress:
      order.status === "IN_PROGRESS",
  });

  /* ---------- Loading ---------- */
  if (loading) {
    return (
      <div style={center}>
        <div className="loader" />
        <p style={{ opacity: 0.6 }}>
          Loading orders…
        </p>
        <style>{css}</style>
      </div>
    );
  }

  /* ---------- Error ---------- */
  if (error) {
    return (
      <div style={center}>
        <p style={{ color: "#ef4444" }}>
          Failed to load orders
        </p>
        <button
          onClick={fetchOrders}
          className="retry-btn"
        >
          Retry
        </button>
        <style>{css}</style>
      </div>
    );
  }

  return (
    <div style={page}>
      <div style={container}>
        <header style={header}>
          <h1 style={title}>My Orders</h1>
          <p style={subtitle}>
            Track your active and completed orders
          </p>
        </header>

        {activeOrders.length === 0 &&
          completedOrders.length === 0 && (
            <div style={empty}>
              <div style={{ fontSize: 40 }}>📦</div>
              <p>No orders yet</p>
            </div>
          )}

        {/* ACTIVE ORDERS */}
        {activeOrders.length > 0 && (
          <section className="section">
            <h2 className="section-title">
              Active Orders
            </h2>

            <div className="card-list">
              {activeOrders.map((order) => (
                <div
                  key={order._id}
                  className="card-wrap animate-in"
                >
                  <OrderCard
                    order={order}
                    visibility={resolveVisibility(order)}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* COMPLETED ORDERS */}
        {completedOrders.length > 0 && (
          <section className="section">
            <h2 className="section-title">
              Completed Orders
            </h2>

            <div className="card-list">
              {completedOrders.map((order) => (
                <div
                  key={order._id}
                  className="card-wrap animate-in"
                >
                  <OrderCard
                    order={order}
                    visibility={resolveVisibility(order)}
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <style>{css}</style>
    </div>
  );
};

export default Orders;


/* ================= STYLES ================= */

const page = {
  minHeight: "100vh",
  padding: "24px 12px 120px",
  background:
    "radial-gradient(900px 400px at 15% -10%, rgba(49,46,129,.35), transparent 60%), radial-gradient(600px 400px at 90% 10%, rgba(15,118,110,.35), transparent 60%), #020617",
  color: "#e5e7eb",
};

const container = {
  maxWidth: 760,
  margin: "0 auto",
};

const header = {
  marginBottom: 24,
};

const title = {
  fontSize: 26,
  fontWeight: 900,
};

const subtitle = {
  fontSize: 13,
  opacity: 0.6,
};

const center = {
  minHeight: "60vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: 14,
  color: "#e5e7eb",
};

const empty = {
  padding: 80,
  textAlign: "center",
  opacity: 0.6,
};

/* ================= CSS ================= */

const css = `
.section {
  margin-bottom: 32px;
}

.section-title {
  font-size: 14px;
  font-weight: 800;
  margin-bottom: 12px;
  opacity: .85;
}

.card-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.card-wrap {
  position: relative;
}

.card-wrap::before {
  content: "";
  position: absolute;
  inset: -6px;
  border-radius: 22px;
  background: radial-gradient(
    60% 60% at 50% 50%,
    rgba(99,102,241,.18),
    transparent 70%
  );
  filter: blur(14px);
  z-index: -1;
}

.animate-in {
  animation: slideUpFade .45s ease both;
}

@keyframes slideUpFade {
  from {
    opacity: 0;
    transform: translateY(16px) scale(.98);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.loader {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 3px solid rgba(255,255,255,.15);
  border-top-color: #6366f1;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.retry-btn {
  padding: 10px 18px;
  border-radius: 14px;
  border: none;
  background: linear-gradient(135deg,#6366f1,#22d3ee);
  color: #fff;
  font-weight: 800;
}
`;
