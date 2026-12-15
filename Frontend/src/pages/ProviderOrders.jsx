import { useEffect, useState, useMemo } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import ProviderLayout from "../layouts/ProviderLayout";
import OrderStepper from "../components/OrderStepper";
import { useAuth } from "../context/AuthContext";
import {
  getProviderOrders,
  updateOrderStatus,
} from "../services/order.service";

const ProviderOrders = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingId, setLoadingId] = useState(null);

  /* ---------- Guard ---------- */
  useEffect(() => {
    if (!isAuthenticated) return navigate("/login");
    if (!user?.roles?.includes("PROVIDER")) return navigate("/choose-mode");
    fetchOrders();
    // eslint-disable-next-line
  }, []);

  /* ---------- Load ---------- */
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const list = await getProviderOrders();
      setOrders(Array.isArray(list) ? list : []);
    } catch {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Sound + Haptic ---------- */
  const playProgressSound = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.value = 760;
      gain.gain.value = 0.07;

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.8);
    } catch {}
  };

  const haptic = (ms) => {
    if (navigator.vibrate) navigator.vibrate(ms);
  };

  /* ---------- Status change ---------- */
  const changeStatus = async (orderId, status) => {
    try {
      setLoadingId(orderId);

      if (status === "IN_PROGRESS") {
        playProgressSound();
        haptic(60);
      }

      if (status === "COMPLETED") {
        haptic(120);
      }

      await updateOrderStatus(orderId, status);
      toast.success(
        status === "IN_PROGRESS" ? "Work started" : "Order completed",
      );

      fetchOrders();
    } catch {
      toast.error("Failed to update order");
    } finally {
      setLoadingId(null);
    }
  };

  /* ---------- Buckets ---------- */
  const activeOrders = orders.filter((o) =>
    ["PLACED", "IN_PROGRESS"].includes(o.status),
  );

  const completedOrders = orders.filter((o) => o.status === "COMPLETED");

  /* ---------- Stats ---------- */
  const lifetimeEarnings = useMemo(
    () => completedOrders.reduce((sum, o) => sum + o.price, 0),
    [completedOrders],
  );

  const today = new Date().toDateString();

  const todayCompleted = completedOrders.filter(
    (o) => new Date(o.updatedAt).toDateString() === today,
  );

  const weeklyCompleted = completedOrders.filter((o) => {
    const diff = (new Date() - new Date(o.updatedAt)) / (1000 * 60 * 60 * 24);
    return diff <= 7;
  });

  if (loading) {
    return (
      <ProviderLayout title="My Assigned Orders">
        <p className="opacity-60 text-center">Loading orders…</p>
      </ProviderLayout>
    );
  }

  return (
    <ProviderLayout title="My Assigned Orders">
      {/* ---------- STATS ---------- */}
      <div className="stats-strip">
        <div className="stat">
          <p className="label">Lifetime</p>
          <p className="value">₹{lifetimeEarnings}</p>
        </div>

        <div className="stat">
          <p className="label">This Week</p>
          <p className="value">
            ₹{weeklyCompleted.reduce((s, o) => s + o.price, 0)}
          </p>
        </div>

        <div className="stat">
          <p className="label">Today</p>
          <p className="value">{todayCompleted.length}</p>
        </div>
      </div>

      {/* ---------- ACTIVE ---------- */}
      {activeOrders.length > 0 && (
        <>
          <h2 className="section-title">Active Orders</h2>

          <div className="order-grid">
            {activeOrders.map((order) => (
              <div
                key={order._id}
                className={`provider-card clickable ${
                  order.status === "PLACED"
                    ? "priority"
                    : order.status === "IN_PROGRESS"
                      ? "in-progress"
                      : ""
                }`}
                onClick={() => navigate(`/provider/orders/${order._id}`)}
              >
                <div>
                  <p className="font-semibold">{order.intentId?.title}</p>
                  <p className="text-sm opacity-70">₹{order.price}</p>
                </div>

                <OrderStepper status={order.status} />

                {/* ACTIONS (stop navigation) */}
                <div
                  className="action-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  {order.status === "PLACED" && (
                    <button
                      className="btn-primary"
                      onClick={() => changeStatus(order._id, "IN_PROGRESS")}
                      disabled={loadingId === order._id}
                    >
                      Start Work
                    </button>
                  )}

                  {order.status === "IN_PROGRESS" && (
                    <button
                      className="btn-success"
                      onClick={() => changeStatus(order._id, "COMPLETED")}
                      disabled={loadingId === order._id}
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ---------- COMPLETED ---------- */}
      {completedOrders.length > 0 && (
        <>
          <h2 className="section-title">Completed Orders</h2>

          <div className="order-grid">
            {completedOrders.map((order) => (
              <div
                key={order._id}
                className="provider-card completed clickable"
                onClick={() => navigate(`/provider/orders/${order._id}`)}
              >
                <p className="font-semibold">{order.intentId?.title}</p>
                <p className="text-sm opacity-70">₹{order.price}</p>
                <OrderStepper status="COMPLETED" />
              </div>
            ))}
          </div>
        </>
      )}

      <style>{css}</style>
    </ProviderLayout>
  );
};

export default ProviderOrders;

/* ================= STYLES ================= */

const css = `
.section-title {
  font-weight: 700;
  margin: 24px 0 12px;
}

.order-grid {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

/* Stats */
.stats-strip {
  display: grid;
  grid-template-columns: repeat(3,1fr);
  gap: 14px;
  margin-bottom: 28px;
}

.stat {
  background: linear-gradient(
    180deg,
    rgba(15,23,42,.96),
    rgba(2,6,23,.96)
  );
  border-radius: 18px;
  padding: 16px;
  border: 1px solid rgba(255,255,255,.12);
  text-align: center;
}

.stat .label {
  font-size: 12px;
  opacity: .6;
}

.stat .value {
  font-size: 24px;
  font-weight: 900;
}

/* Cards */
.provider-card {
  background: linear-gradient(
    180deg,
    rgba(15,23,42,.96),
    rgba(2,6,23,.96)
  );
  border-radius: 18px;
  padding: 18px;
  border: 1px solid rgba(255,255,255,.12);
  box-shadow: 0 14px 36px rgba(0,0,0,.28);
}

.provider-card.clickable {
  cursor: pointer;
}

/* Centered actions */
.action-center {
  display: flex;
  justify-content: center;
  margin-top: 14px;
  gap: 12px;
}

/* Priority pulse */
.provider-card.priority {
  animation: pulseBorder 2s infinite;
}

/* In progress shimmer */
.provider-card.in-progress {
  position: relative;
  overflow: hidden;
}

.provider-card.in-progress::after {
  content:"";
  position:absolute;
  inset:0;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(59,130,246,.18),
    transparent
  );
  animation: flow 2.2s linear infinite;
}

/* Completed calm */
.provider-card.completed {
  opacity: .7;
}

/* Animations */
@keyframes flow {
  from { transform: translateX(-100%); }
  to { transform: translateX(100%); }
}

@keyframes pulseBorder {
  0% { box-shadow: 0 0 0 rgba(59,130,246,0); }
  50% { box-shadow: 0 0 22px rgba(59,130,246,.45); }
  100% { box-shadow: 0 0 0 rgba(59,130,246,0); }
}
`;
