import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { getOpenIntents } from "../services/intent.service";
import { createOffer } from "../services/offer.service";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";

const ProviderDashboard = () => {
  const navigate = useNavigate();
  const socket = useSocket();
  const { user, isAuthenticated } = useAuth();

  const [intents, setIntents] = useState([]);
  const [form, setForm] = useState({});
  const [sendingId, setSendingId] = useState(null);
  const [newCount, setNewCount] = useState(0);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) navigate("/login");
    if (!user?.roles?.includes("PROVIDER")) navigate("/choose-mode");
    loadIntents();
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (!socket) return;
    socket.on("intent:new", () => {
      setNewCount((c) => c + 1);
      toast("🔥 New request arrived");
      loadIntents();
    });
    return () => socket.off("intent:new");
  }, [socket]);

  const loadIntents = async () => {
    const res = await getOpenIntents();
    setIntents(Array.isArray(res?.data) ? res.data : res || []);
  };

  const updateForm = (id, k, v) =>
    setForm((p) => ({ ...p, [id]: { ...p[id], [k]: v } }));

  const submitOffer = async (intent) => {
    const price = Number(form[intent._id]?.price);
    if (!price) return toast.error("Enter price");

    try {
      setSendingId(intent._id);
      await createOffer({
        intentId: intent._id,
        price,
        message: form[intent._id]?.message,
      });
      toast.success("Offer sent");
      setIntents((p) => p.filter((i) => i._id !== intent._id));
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div style={page}>
      <header style={header}>
        <div>
          <h1 style={title}>Live Requests</h1>
          <p style={subtitle}>Speed wins deals</p>
        </div>

        <div style={headerActions}>
          <div style={bell} onClick={() => setNewCount(0)}>
            🔔{newCount > 0 && <span style={badge}>{newCount}</span>}
          </div>

          <div
            style={{
              ...avatar,
              boxShadow: online
                ? "0 0 0 3px rgba(34,197,94,.35)"
                : "none",
            }}
            onClick={() => {
              setOnline(!online);
              toast(online ? "Paused" : "You are online");
            }}
          >
            {user?.name?.[0]?.toUpperCase() || "P"}
          </div>
        </div>
      </header>

      <section style={grid}>
        {intents.map((intent) => (
          <div key={intent._id} className="rainbow-border glow-wrap">
            <div className="card">
              <div style={cardTop}>
                <h3>{intent.title}</h3>
                <span style={tag}>{intent.category}</span>
              </div>

              <div style={budget}>₹{intent.budget}</div>

              <div className="action-row">
                <input
                  className="modern-input"
                  placeholder="Your price"
                  type="number"
                  value={form[intent._id]?.price || ""}
                  onChange={(e) =>
                    updateForm(intent._id, "price", e.target.value)
                  }
                />

                <input
                  className="modern-input"
                  placeholder="Message (optional)"
                  value={form[intent._id]?.message || ""}
                  onChange={(e) =>
                    updateForm(intent._id, "message", e.target.value)
                  }
                />

                <button
                  className={`modern-btn ${
                    sendingId === intent._id ? "sending" : ""
                  }`}
                  disabled={sendingId === intent._id}
                  onClick={() => submitOffer(intent)}
                >
                  {sendingId === intent._id ? "Sending…" : "Send Offer"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </section>

      <style>{css}</style>
    </div>
  );
};

export default ProviderDashboard;

/* ================= STYLES ================= */

const page = {
  minHeight: "100vh",
  padding: 16,
  background:
    "radial-gradient(900px 400px at 15% -10%, rgba(49,46,129,.35), transparent 60%), radial-gradient(600px 400px at 90% 10%, rgba(15,118,110,.35), transparent 60%), #020617",
  color: "#e5e7eb",
};

const header = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const title = { fontSize: 26, fontWeight: 900 };
const subtitle = { opacity: 0.6 };

const headerActions = { display: "flex", gap: 14 };

const bell = {
  position: "relative",
  width: 44,
  height: 44,
  borderRadius: "50%",
  background: "rgba(255,255,255,.12)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const badge = {
  position: "absolute",
  top: -4,
  right: -4,
  background: "#ef4444",
  color: "#fff",
  fontSize: 11,
  padding: "2px 6px",
  borderRadius: 999,
};

const avatar = {
  width: 44,
  height: 44,
  borderRadius: "50%",
  background: "linear-gradient(135deg,#6366f1,#22d3ee)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: 900,
};

const grid = {
  marginTop: 24,
  display: "grid",
  gap: 22,
};

const cardTop = {
  display: "flex",
  justifyContent: "space-between",
};

const tag = {
  fontSize: 11,
  padding: "4px 10px",
  borderRadius: 999,
  background: "rgba(99,102,241,.3)",
};

const budget = { fontWeight: 800, marginTop: 6 };

const css = `
.rainbow-border {
  padding: 1.5px;
  border-radius: 22px;
  background: linear-gradient(
    90deg,
    #22c55e,
    #3b82f6,
    #a855f7,
    #ec4899,
    #22c55e
  );
  background-size: 300% 300%;
  animation: rainbowMove 12s linear infinite;
}

/* ✅ FIXED GLOW (no blocking) */
.glow-wrap {
  position: relative;
}

.glow-wrap::before {
  content: "";
  position: absolute;
  inset: -6px;
  border-radius: 26px;
  background: radial-gradient(
    60% 60% at 50% 50%,
    rgba(99,102,241,.12),
    transparent 70%
  );
  filter: blur(14px);
  z-index: -1;          /* 👈 behind everything */
  pointer-events: none;/* 👈 allow clicks */
}

/* Card layer above glow */
.card {
  position: relative;
  z-index: 1;
  padding: 22px;
  border-radius: 20px;
  background:
    linear-gradient(180deg, rgba(15,23,42,.96), rgba(2,6,23,.96));
}

.action-row {
  display: grid;
  gap: 12px;
  margin-top: 14px;
}

@media (min-width: 768px) {
  .action-row {
    grid-template-columns: 1fr 1.5fr auto;
    align-items: center;
  }
}

.modern-input {
  padding: 14px 16px;
  border-radius: 14px;
  background: rgba(255,255,255,.08);
  border: 1px solid rgba(255,255,255,.08);
  color: #fff;
  outline: none;
}

.modern-input::placeholder {
  color: rgba(255,255,255,.45);
}

.modern-btn {
  padding: 14px 22px;
  border-radius: 16px;
  border: none;
  font-weight: 900;
  background: linear-gradient(135deg,#3b82f6,#06b6d4);
  color: #021;
  white-space: nowrap;
}

.modern-btn.sending {
  box-shadow: 0 0 30px rgba(59,130,246,.45);
}

@keyframes rainbowMove {
  0% { background-position: 0% 50%; }
  100% { background-position: 300% 50%; }
}
`;
