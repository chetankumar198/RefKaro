import { useNavigate } from "react-router-dom";
import ProviderStatusPill from "./ProviderStatusPill";
import ProgressTracker from "./ProgressTracker";

const OrderCard = ({ order, visibility = {} }) => {
  const navigate = useNavigate();

  // 🛑 CRITICAL SAFETY GUARD
  if (!order || !order._id) {
    return null;
  }

  const handleOpen = () => {
    navigate(`/orders/${order._id}`);
  };

  return (
    <div
      className="order-wrap animate-in"
      onClick={handleOpen}
      style={{ cursor: "pointer" }}
    >
      <div className="order-card">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="order-id">
            Order #{order._id.slice(-5)}
          </h2>

          <ProviderStatusPill status={order.status} />
        </div>

        {/* Price */}
        <div className="price-box">
          <p className="price-label">Total Price</p>
          <p className="price-value">₹{order.price}</p>
        </div>

        {/* Progress */}
        <ProgressTracker status={order.status} />

        <p className="thanks">
          Thank you for choosing RefKaro ✨
        </p>
      </div>

      <style>{css}</style>
    </div>
  );
};

export default OrderCard;

/* ================= STYLES ================= */

const css = `
.order-wrap {
  position: relative;
}

.order-wrap::before {
  content: "";
  position: absolute;
  inset: -6px;
  border-radius: 26px;
  background: radial-gradient(
    60% 60% at 50% 50%,
    rgba(99,102,241,.18),
    transparent 70%
  );
  filter: blur(16px);
  opacity: .6;
  transition: opacity .3s ease;
  z-index: -1;
}

.order-wrap:hover::before {
  opacity: 1;
}

.order-card {
  background: linear-gradient(
    180deg,
    rgba(15,23,42,.96),
    rgba(2,6,23,.96)
  );
  border-radius: 22px;
  padding: 22px;
  border: 1px solid rgba(255,255,255,.12);
  box-shadow: 0 12px 30px rgba(0,0,0,.25);
  transition: transform .25s ease, box-shadow .25s ease;
}

.order-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 18px 40px rgba(0,0,0,.35);
}

.order-card:active {
  transform: scale(.98);
}

.order-id {
  font-size: 16px;
  font-weight: 800;
  color: #e5e7eb;
}

.price-box {
  margin-bottom: 22px;
}

.price-label {
  font-size: 12px;
  opacity: .6;
}

.price-value {
  font-size: 32px;
  font-weight: 900;
  letter-spacing: -0.5px;
  background: linear-gradient(
    135deg,
    #60a5fa,
    #22d3ee
  );
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: pricePop .4s ease;
}

@keyframes pricePop {
  from {
    opacity: 0;
    transform: translateY(6px) scale(.96);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.thanks {
  margin-top: 20px;
  font-size: 11px;
  opacity: .45;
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
`;
