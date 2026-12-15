import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import ProgressTracker from "../components/ProgressTracker";
import ProviderStatusPill from "../components/ProviderStatusPill";
import {
  getProviderOrders,
  updateOrderStatus,
} from "../services/order.service";

const ProviderOrderTracking = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  /* ================= FETCH ORDER ================= */
  useEffect(() => {
    const load = async () => {
      try {
        const orders = await getProviderOrders();
        const found = orders?.find((o) => o?._id === orderId);

        if (!found) {
          toast.error("Order not found");
          navigate("/provider/orders");
          return;
        }

        setOrder(found);
      } catch {
        toast.error("Failed to load order");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [orderId, navigate]);

  /* ================= STATUS ACTIONS ================= */
  const changeStatus = async (status) => {
    try {
      setUpdating(true);
      await updateOrderStatus(order._id, status);
      toast.success(
        status === "IN_PROGRESS"
          ? "Work started"
          : "Order completed"
      );

      setOrder((p) => ({ ...p, status }));
    } catch {
      toast.error("Failed to update status");
    } finally {
      setUpdating(false);
    }
  };

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <div style={center}>
        <div className="loader" />
        <p>Loading order…</p>
        <style>{css}</style>
      </div>
    );
  }

  if (!order) return null;

  const user = order.userId || {};

  return (
    <div style={page}>
      <div style={card}>
        {/* HEADER */}
        <div style={header}>
          <h2>Order #{order._id.slice(-5)}</h2>
          <ProviderStatusPill status={order.status} />
        </div>

        {/* PRICE */}
        <div style={price}>₹{order.price}</div>

        {/* PROGRESS */}
        <ProgressTracker status={order.status} />

        {/* CUSTOMER */}
        <div style={section}>
          <h4>Customer</h4>
          <p>{user.name || "Customer"}</p>
          <p style={{ opacity: 0.6 }}>
            📞 {user.phone || "Hidden"}
          </p>
        </div>

        {/* ACTIONS */}
        <div style={actions}>
          {order.status === "PLACED" && (
            <button
              style={primaryBtn}
              disabled={updating}
              onClick={() => changeStatus("IN_PROGRESS")}
            >
              Start Work
            </button>
          )}

          {order.status === "IN_PROGRESS" && (
            <button
              style={successBtn}
              disabled={updating}
              onClick={() => changeStatus("COMPLETED")}
            >
              Mark Completed
            </button>
          )}

          <button
            style={helpBtn}
            onClick={() =>
              toast("🛟 Provider support coming soon")
            }
          >
            🛟 Dispute / Help
          </button>
        </div>
      </div>

      <style>{css}</style>
    </div>
  );
};

export default ProviderOrderTracking;

/* ================= STYLES ================= */

const page = {
  minHeight: "100vh",
  padding: 24,
  background:
    "radial-gradient(900px 400px at 15% -10%, rgba(49,46,129,.35), transparent 60%), #020617",
  color: "#e5e7eb",
};

const card = {
  maxWidth: 720,
  margin: "0 auto",
  background:
    "linear-gradient(180deg, rgba(15,23,42,.96), rgba(2,6,23,.96))",
  borderRadius: 22,
  padding: 24,
  border: "1px solid rgba(255,255,255,.12)",
};

const header = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: 16,
};

const price = {
  fontSize: 32,
  fontWeight: 900,
  marginBottom: 16,
};

const section = {
  marginTop: 24,
};

const actions = {
  marginTop: 28,
  display: "flex",
  gap: 12,
  flexWrap: "wrap",
};

const primaryBtn = {
  padding: "10px 16px",
  borderRadius: 14,
  background: "linear-gradient(135deg,#3b82f6,#22d3ee)",
  border: "none",
  color: "#fff",
  fontWeight: 800,
};

const successBtn = {
  padding: "10px 16px",
  borderRadius: 14,
  background: "linear-gradient(135deg,#22c55e,#16a34a)",
  border: "none",
  color: "#fff",
  fontWeight: 800,
};

const helpBtn = {
  padding: "10px 16px",
  borderRadius: 14,
  background: "rgba(255,255,255,.08)",
  border: "1px solid rgba(255,255,255,.15)",
  color: "#fff",
};

const center = {
  minHeight: "60vh",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
};

const css = `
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
`;
