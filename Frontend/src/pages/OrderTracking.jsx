import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import ProgressTracker from "../components/ProgressTracker";
import ProviderStatusPill from "../components/ProviderStatusPill";
import { getMyOrders } from "../services/order.service";

const OrderTracking = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [reviewed, setReviewed] = useState(false);

  /* ================= FETCH ORDER ================= */
  useEffect(() => {
    const load = async () => {
      try {
        const orders = await getMyOrders();
        const found = orders?.find((o) => o?._id === orderId);

        if (!found) {
          toast.error("Order not found");
          navigate("/orders");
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

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <div style={center}>
        <div className="loader" />
        <p style={{ opacity: 0.6 }}>Loading order…</p>
        <style>{css}</style>
      </div>
    );
  }

  /* ================= SAFETY ================= */
  if (!order) return null;

  const provider = order.providerId || {};

  /* ================= VISIBILITY RULES ================= */
  const canCall =
    order.status === "IN_PROGRESS" ||
    order.status === "COMPLETED";

  const maskedPhone = provider.contactPhone
    ? provider.contactPhone.replace(/.(?=.{2})/g, "•")
    : "Hidden";

  const handleCall = () => {
    toast("📞 Connecting via secure call…");
  };

  const handleDispute = () => {
    toast("🛟 Support ticket raised. We'll contact you soon.");
  };

  const submitRating = () => {
    toast.success("⭐ Thank you for your feedback!");
    setReviewed(true);
  };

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

        {/* PROVIDER */}
        <div style={section}>
          <h4>Service Provider</h4>
          <p>{provider.name || "Provider"}</p>
          <p style={{ opacity: 0.6 }}>
            {provider.category || "Service"}
          </p>

          {canCall && (
            <button style={callBtn} onClick={handleCall}>
              📞 Call ({maskedPhone})
            </button>
          )}
        </div>

        {/* RATING */}
        {order.status === "COMPLETED" && !reviewed && (
          <div style={section}>
            <h4>Rate your experience</h4>
            <div style={{ display: "flex", gap: 8 }}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  onClick={() => setRating(n)}
                  style={{
                    fontSize: 20,
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    opacity: rating >= n ? 1 : 0.3,
                  }}
                >
                  ⭐
                </button>
              ))}
            </div>

            {rating > 0 && (
              <button
                style={{ ...callBtn, marginTop: 12 }}
                onClick={submitRating}
              >
                Submit Rating
              </button>
            )}
          </div>
        )}

        {/* ACTIONS */}
        <div style={actions}>
          <button style={helpBtn} onClick={handleDispute}>
            🛟 Dispute / Help
          </button>
        </div>
      </div>

      <style>{css}</style>
    </div>
  );
};

export default OrderTracking;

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
};

const callBtn = {
  marginTop: 10,
  padding: "10px 16px",
  borderRadius: 14,
  background: "linear-gradient(135deg,#22d3ee,#3b82f6)",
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
