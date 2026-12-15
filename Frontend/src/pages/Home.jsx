import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { createIntent } from "../services/intent.service";

/* ---------------- Config ---------------- */

const MIN_BUDGET = 30;
const steps = ["need", "category", "budget", "time", "success"];

/* ---------------- Smart Suggestions ---------------- */

const smartSuggestions = {
  FOOD: ["Veg thali", "Chicken biryani", "Paneer butter masala", "Pizza", "Burger"],
  GROCERY: ["Milk & bread", "Vegetables for today", "Fruits", "Rice & dal"],
  SERVICE: ["Bathroom plumber", "AC repair", "Electrician", "House cleaning"],
};

const autoDetectCategory = (text) => {
  const t = text.toLowerCase();
  if (t.match(/biryani|pizza|burger|food|thali|paneer/)) return "FOOD";
  if (t.match(/milk|vegetable|fruit|grocery|rice|dal/)) return "GROCERY";
  if (t.match(/plumber|electric|ac|repair|clean/)) return "SERVICE";
  return "";
};

const getSuggestions = (category) =>
  smartSuggestions[category] || [
    "Veg thali",
    "Chicken biryani",
    "Bathroom plumber",
    "Buy groceries",
  ];

/* ---------------- Styles (Unicorn UI) ---------------- */

const page = {
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: "20px",
  background:
    "radial-gradient(1200px circle at 50% -10%, #312e81 0%, #020617 65%)",
  overflow: "hidden",
};

const glow = {
  position: "absolute",
  inset: 0,
  background:
    "radial-gradient(circle at 30% 20%, rgba(168,85,247,0.35), transparent 40%), radial-gradient(circle at 70% 80%, rgba(99,102,241,0.35), transparent 40%)",
  filter: "blur(120px)",
  pointerEvents: "none",
};

const card = {
  width: "100%",
  maxWidth: 520,
  borderRadius: 28,
  padding: "28px 22px",
  background:
    "linear-gradient(180deg, rgba(255,255,255,0.98), rgba(255,255,255,0.9))",
  backdropFilter: "blur(30px)",
  boxShadow: `
    0 40px 120px rgba(0,0,0,0.45),
    inset 0 1px 0 rgba(255,255,255,0.8)
  `,
  position: "relative",
  zIndex: 1,
};

const input = {
  width: "100%",
  padding: "18px 18px",
  borderRadius: 16,
  border: "1px solid #e5e7eb",
  background: "#f8fafc",
  fontSize: 16,
  outline: "none",
  marginTop: 14,
};

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(2,1fr)",
  gap: 14,
  marginTop: 18,
};

const chips = {
  display: "flex",
  gap: 10,
  marginTop: 16,
  flexWrap: "wrap",
};

const budgetText = {
  fontSize: 34,
  fontWeight: 900,
  margin: "18px 0",
  textAlign: "center",
  background: "linear-gradient(135deg,#6366f1,#a855f7)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
};

const success = {
  textAlign: "center",
  padding: 40,
};

const thinkingText = {
  textAlign: "center",
  marginTop: 16,
  color: "#6366f1",
  fontWeight: 700,
};

/* ---------------- Main ---------------- */

export default function Home() {
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [thinking, setThinking] = useState(false);
  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [budget, setBudget] = useState(MIN_BUDGET);
  const [deliveryTime, setDeliveryTime] = useState("");

  const next = () => {
    setThinking(true);
    setTimeout(() => {
      setThinking(false);
      setStep((s) => Math.min(s + 1, steps.length - 1));
    }, 350);
  };

  const back = () => setStep((s) => Math.max(s - 1, 0));

  const submit = async () => {
    if (!title.trim()) return toast.error("Describe your need");
    if (!category) return toast.error("Choose a category");
    if (loading) return;

    try {
      setLoading(true);
      const res = await createIntent({
        title: title.trim(),
        category,
        budget: Number(budget),
        deliveryTime,
      });
      next();
      const intentId = res?.intent?._id;
      if (intentId) {
        setTimeout(() => {
          navigate(`/requests/${intentId}/offers`);
        }, 1200);
      }
    } catch {
      toast.error("Failed to create request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={page}>
      <div style={glow} />

      <motion.div
        style={card}
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6 }}
      >
        <AnimatePresence mode="wait">

          {/* STEP 0 */}
          {step === 0 && (
            <Step>
              <BotBubble>✨ What do you need today?</BotBubble>

              <motion.input
                value={title}
                onChange={(e) => {
                  const v = e.target.value;
                  setTitle(v);
                  const d = autoDetectCategory(v);
                  if (d) setCategory(d);
                }}
                placeholder="Eg. Pizza, plumber, groceries…"
                style={input}
                whileFocus={{
                  scale: 1.02,
                  boxShadow: "0 0 0 4px rgba(99,102,241,0.25)",
                }}
              />

              <div style={chips}>
                {getSuggestions(category).map((s) => (
                  <Chip
                    key={s}
                    onClick={() => {
                      setTitle(s);
                      const d = autoDetectCategory(s);
                      if (d) setCategory(d);
                      next();
                    }}
                  >
                    🍽️ {s}
                  </Chip>
                ))}
              </div>

              <Primary onClick={next} disabled={!title.trim()}>
                Continue
              </Primary>
            </Step>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <Step>
              <BotBubble>📦 Choose a category</BotBubble>
              <div style={grid}>
                {["FOOD", "GROCERY", "SERVICE"].map((c) => (
                  <SelectCard
                    key={c}
                    active={category === c}
                    onClick={() => {
                      setCategory(c);
                      next();
                    }}
                  >
                    {c}
                  </SelectCard>
                ))}
              </div>
              <BackBtn onClick={back} />
            </Step>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <Step>
              <BotBubble>💸 Set your budget</BotBubble>
              <div style={budgetText}>₹ {budget}</div>
              <input
                type="range"
                min={MIN_BUDGET}
                max="10000"
                value={budget}
                onChange={(e) =>
                  setBudget(Math.max(MIN_BUDGET, Number(e.target.value)))
                }
                style={{ width: "100%" }}
              />
              <Nav back={back} next={next} />
            </Step>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <Step>
              <BotBubble>⏱ When do you need it?</BotBubble>
              <div style={grid}>
                {["30 min", "1 hour", "Today"].map((t) => (
                  <SelectCard
                    key={t}
                    active={deliveryTime === t}
                    onClick={() => {
                      setDeliveryTime(t);
                      submit();
                    }}
                  >
                    {t}
                  </SelectCard>
                ))}
              </div>
              <Nav back={back} next={submit} />
            </Step>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 160 }}
              style={success}
            >
              <h2>🎉 Request Created</h2>
              <p>You’ll be matched shortly</p>
            </motion.div>
          )}
        </AnimatePresence>

        {thinking && (
          <motion.div
            style={thinkingText}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            🤖 RefKaro AI is analyzing providers…
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

/* ---------------- Components ---------------- */

const Step = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
);

const BotBubble = ({ children }) => (
  <div
    style={{
      background: "linear-gradient(135deg,#eef2ff,#e0e7ff)",
      padding: 16,
      borderRadius: 18,
      fontWeight: 700,
    }}
  >
    {children}
  </div>
);

const Chip = ({ children, onClick }) => (
  <motion.button
    onClick={onClick}
    whileHover={{ scale: 1.08 }}
    whileTap={{ scale: 0.95 }}
    style={{
      padding: "10px 14px",
      borderRadius: 999,
      border: "none",
      background: "linear-gradient(135deg,#fdf4ff,#ede9fe)",
      fontWeight: 700,
      cursor: "pointer",
    }}
  >
    {children}
  </motion.button>
);

const SelectCard = ({ children, active, onClick }) => (
  <motion.div
    onClick={onClick}
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.97 }}
    style={{
      padding: 18,
      borderRadius: 18,
      background: active
        ? "linear-gradient(135deg,#6366f1,#a855f7)"
        : "#f1f5f9",
      color: active ? "#fff" : "#000",
      textAlign: "center",
      fontWeight: 800,
      cursor: "pointer",
    }}
  >
    {children}
  </motion.div>
);

const Primary = ({ children, ...p }) => (
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    style={{
      width: "100%",
      marginTop: 20,
      padding: 18,
      borderRadius: 18,
      border: "none",
      background: "linear-gradient(135deg,#6366f1,#a855f7)",
      color: "#fff",
      fontWeight: 900,
      fontSize: 16,
      cursor: "pointer",
    }}
    {...p}
  >
    {children}
  </motion.button>
);

const Nav = ({ back, next }) => (
  <>
    <Primary onClick={next}>Continue</Primary>
    <BackBtn onClick={back} />
  </>
);

const BackBtn = ({ onClick }) => (
  <button
    onClick={onClick}
    style={{
      marginTop: 12,
      background: "none",
      border: "none",
      color: "#64748b",
      fontWeight: 600,
      cursor: "pointer",
    }}
  >
    ← Back
  </button>
);
