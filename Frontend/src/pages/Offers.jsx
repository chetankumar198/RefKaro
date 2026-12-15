import { useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  getOffersForIntent,
  getMyIntentOffers,
  acceptOffer,
  rejectOffer,
} from "../services/offer.service";

const EXPIRE_TIME = 90;

const Offers = () => {
  const navigate = useNavigate();
  const { intentId } = useParams();
  const isInbox = !intentId;

  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [sortBy, setSortBy] = useState("price");

  const seenAt = useRef({});
  const pollRef = useRef(null);
  const tickRef = useRef(null);
  const lastTickRef = useRef({});
  const focusedRef = useRef({});

  /* ========== AUDIO CONTEXT ========== */
  const audioCtxRef = useRef(null);

  const playTick = (fast = false) => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current =
          new (window.AudioContext ||
            window.webkitAudioContext)();
      }

      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.value = fast ? 1200 : 800;
      gain.gain.value = fast ? 0.06 : 0.03;

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch {}
  };

  /* ========== LOAD OFFERS ========== */
  const loadOffers = async () => {
    try {
      const list = isInbox
        ? await getMyIntentOffers()
        : await getOffersForIntent(intentId);

      const now = Date.now();
      const valid = [];

      list.forEach((offer) => {
        if (!offer?._id) return;

        if (!seenAt.current[offer._id]) {
          seenAt.current[offer._id] = now;
        }

        const age =
          (now - seenAt.current[offer._id]) / 1000;

        if (age < EXPIRE_TIME) valid.push(offer);
      });

      setOffers(valid);
    } catch {
      toast.error("Failed to load offers");
    } finally {
      setLoading(false);
    }
  };

  /* ========== POLLING ========== */
  useEffect(() => {
    loadOffers();
    pollRef.current = setInterval(loadOffers, 5000);
    return () => clearInterval(pollRef.current);
  }, [intentId]);

  /* ========== LOCAL TIMER ========== */
  useEffect(() => {
    if (offers.length === 0) return;

    tickRef.current = setInterval(() => {
      setOffers((prev) => {
        const now = Date.now();

        prev.forEach((offer) => {
          const age =
            (now - seenAt.current[offer._id]) / 1000;

          const remaining = Math.max(
            0,
            EXPIRE_TIME - Math.floor(age)
          );

          if (
            remaining <= 10 &&
            remaining > 0 &&
            lastTickRef.current[offer._id] !== remaining
          ) {
            playTick(remaining <= 5);
            lastTickRef.current[offer._id] = remaining;
          }

          if (remaining === 3 && navigator.vibrate) {
            navigator.vibrate([80, 40, 80]);
          }

          if (
            remaining === 2 &&
            !focusedRef.current[offer._id]
          ) {
            const btn = document.getElementById(
              `accept-${offer._id}`
            );
            if (btn) {
              btn.focus();
              focusedRef.current[offer._id] = true;
            }
          }
        });

        return [...prev];
      });
    }, 1000);

    return () => clearInterval(tickRef.current);
  }, [offers.length]);

  /* ========== ACTIONS ========== */
  const handleAccept = async (offerId) => {
    try {
      setAccepting(offerId);
      await acceptOffer(offerId);
      toast.success("Offer accepted");
      navigate("/orders");
    } catch {
      toast.error("Failed to accept offer");
    } finally {
      setAccepting(null);
    }
  };

  const handleReject = async (offerId) => {
    try {
      setRejecting(offerId);
      await rejectOffer(offerId);
      toast.success("Offer discarded");
      setOffers((p) => p.filter((o) => o._id !== offerId));
    } catch {
      toast.error("Failed to discard offer");
    } finally {
      setRejecting(null);
    }
  };

  const sortedOffers = [...offers].sort((a, b) =>
    sortBy === "price" ? a.price - b.price : 0
  );

  return (
    <div style={page}>
      <div style={header}>
        <div>
          <h1 style={title}>My Offers</h1>
          <p style={subtitle}>
            Offers expire in 90 seconds — act fast
          </p>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          style={filter}
        >
          <option value="price">Lowest price</option>
        </select>
      </div>

      <div style={content}>
        {loading && <Skeleton />}
        {!loading && sortedOffers.length === 0 && (
          <EmptyState />
        )}

        {sortedOffers.map((offer) => {
          const age =
            (Date.now() -
              seenAt.current[offer._id]) /
            1000;

          const remaining = Math.max(
            0,
            EXPIRE_TIME - Math.floor(age)
          );

          const provider = offer.providerId || {};
          const providerName =
            provider.name || "Provider";
          const providerCategory =
            provider.category || "Service";

          return (
            <div
              key={offer._id}
              className={`offer-wrap ${
                remaining <= 10 ? "urgent" : ""
              }`}
            >
              <div className="offer-card animate-in">
                <div style={topRow}>
                  <div style={intent}>
                    {offer.intentId?.title ||
                      "Request"}
                  </div>

                  <div className="timer-wrap">
                    <svg className="ring" viewBox="0 0 36 36">
                      <path
                        className="ring-bg"
                        d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className={`ring-fg ${
                          remaining <= 10
                            ? "danger"
                            : remaining <= 30
                            ? "warn"
                            : ""
                        }`}
                        strokeDasharray={`${
                          (remaining / 90) * 100
                        },100`}
                        d="M18 2.0845
                        a 15.9155 15.9155 0 0 1 0 31.831
                        a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <span>{remaining}s</span>
                  </div>
                </div>

                <div style={priceRow}>
                  <span style={price}>₹{offer.price}</span>
                  <span style={priceHint}>total</span>
                </div>

                <div style={providerRow}>
                  <div style={avatar}>
                    {providerName[0]}
                  </div>
                  <div>
                   <div style={providerNameStyle}>
  {providerName}
  <span style={trust}>Trusted</span>
</div>

                    <div style={providerMeta}>
                      {providerCategory}
                    </div>
                  </div>
                </div>

                <div style={actions}>
                  <button
                    className="discard-btn"
                    disabled={rejecting === offer._id}
                    onClick={() =>
                      handleReject(offer._id)
                    }
                  >
                    Discard
                  </button>

                  <button
                    id={`accept-${offer._id}`}
                    className={`accept-btn ${
                      remaining <= 10
                        ? "pulse flow"
                        : "flow"
                    }`}
                    disabled={accepting === offer._id}
                    onClick={() =>
                      handleAccept(offer._id)
                    }
                  >
                    Accept
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <style>{css}</style>
    </div>
  );
};

export default Offers;


/* ================= EXTRA ================= */

const Skeleton = () => (
  <div className="offer-card">
    <div className="sk" />
    <div className="sk sm" />
  </div>
);

const EmptyState = () => (
  <div style={empty}>
    <div style={{ fontSize: 36 }}>⏳</div>
    <p>No active offers</p>
  </div>
);

/* ================= STYLES ================= */

const page = {
  minHeight: "100vh",
  padding: "20px 12px 120px",
  background:
    "radial-gradient(900px 400px at 15% -10%, rgba(49,46,129,.35), transparent 60%), radial-gradient(600px 400px at 90% 10%, rgba(15,118,110,.35), transparent 60%), #020617",
  color: "#e5e7eb",
};

const header = {
  maxWidth: 720,
  margin: "0 auto 20px",
  display: "flex",
  justifyContent: "space-between",
};

const title = { fontSize: 22, fontWeight: 900 };
const subtitle = { fontSize: 12, opacity: 0.6 };

const filter = {
  background: "rgba(255,255,255,.08)",
  color: "#fff",
  borderRadius: 10,
  border: "1px solid rgba(255,255,255,.15)",
  padding: "6px 10px",
};

const content = {
  maxWidth: 720,
  margin: "0 auto",
  display: "flex",
  flexDirection: "column",
  gap: 16,
};

const topRow = {
  display: "flex",
  justifyContent: "space-between",
};

const intent = { fontWeight: 700 };

const priceRow = {
  display: "flex",
  gap: 6,
  alignItems: "baseline",
};

const price = { fontSize: 26, fontWeight: 900 };
const priceHint = { fontSize: 11, opacity: 0.6 };

const providerRow = {
  display: "flex",
  gap: 10,
  alignItems: "center",
};

const avatar = {
  width: 34,
  height: 34,
  borderRadius: "50%",
  background: "linear-gradient(135deg,#6366f1,#22d3ee)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: 800,
};

const providerNameStyle = {
  fontSize: 13,
  fontWeight: 600,
};


const trust = {
  marginLeft: 6,
  fontSize: 10,
  padding: "2px 6px",
  borderRadius: 999,
  background: "rgba(99,102,241,.25)",
};

const providerMeta = {
  fontSize: 11,
  opacity: 0.6,
};

const actions = {
  display: "flex",
  gap: 10,
  marginTop: 10,
};

const empty = {
  padding: 80,
  textAlign: "center",
  opacity: 0.6,
};

const css = `
.offer-wrap { position: relative; }
.offer-wrap.urgent::before {
  background: radial-gradient(60% 60% at 50% 50%, rgba(239,68,68,.22), transparent 70%);
}

.offer-wrap::before {
  content:"";
  position:absolute;
  inset:-6px;
  border-radius:22px;
  background:radial-gradient(60% 60% at 50% 50%, rgba(99,102,241,.15), transparent 70%);
  filter:blur(14px);
  z-index:-1;
}

.offer-card {
  background:linear-gradient(180deg, rgba(15,23,42,.96), rgba(2,6,23,.96));
  border-radius:18px;
  padding:14px;
  border:1px solid rgba(255,255,255,.12);
}

.animate-in {
  animation: slideUp .45s ease both;
}

@keyframes slideUp {
  from { opacity:0; transform:translateY(14px) scale(.98); }
  to { opacity:1; transform:none; }
}

.timer-wrap {
  display:flex;
  align-items:center;
  gap:6px;
  font-size:12px;
  font-weight:700;
}

.ring {
  width:28px;
  height:28px;
  transform:rotate(-90deg);
  animation: ringRotate 6s linear infinite;
}

@keyframes ringRotate {
  from { transform: rotate(-90deg); }
  to { transform: rotate(270deg); }
}

.ring-bg { fill:none; stroke:rgba(255,255,255,.15); stroke-width:3; }
.ring-fg { fill:none; stroke:#3b82f6; stroke-width:3; stroke-linecap:round; transition:stroke .3s; }
.ring-fg.warn { stroke:#f59e0b; }
.ring-fg.danger { stroke:#ef4444; }

.accept-btn {
  flex:1;
  padding:12px;
  border-radius:14px;
  border:none;
  font-weight:800;
  color:#fff;
  background:linear-gradient(120deg,#3b82f6,#06b6d4,#3b82f6);
  background-size:200% 200%;
  transition:transform .12s ease;
}

.accept-btn.flow {
  animation: flow 4s linear infinite;
}

@keyframes flow {
  0% { background-position:0% 50%; }
  100% { background-position:200% 50%; }
}

.accept-btn:active {
  transform:scale(.97);
}

.accept-btn.pulse {
  animation: pulseGlow 1.2s infinite, flow 4s linear infinite;
}

@keyframes pulseGlow {
  0% { box-shadow:0 0 0 rgba(59,130,246,0); }
  50% { box-shadow:0 0 25px rgba(59,130,246,.55); }
  100% { box-shadow:0 0 0 rgba(59,130,246,0); }
}

.discard-btn {
  flex:1;
  padding:12px;
  border-radius:14px;
  background:rgba(255,255,255,.08);
  border:1px solid rgba(255,255,255,.15);
  color:#fff;
}

.sk { height:16px; background:rgba(255,255,255,.08); border-radius:8px; }
.sk.sm { width:40%; }
`;
