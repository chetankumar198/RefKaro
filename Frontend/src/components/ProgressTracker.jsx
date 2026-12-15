import { useEffect, useRef } from "react";

const steps = ["PLACED", "IN_PROGRESS", "COMPLETED"];

const ProgressTracker = ({ status }) => {
  const prevStatusRef = useRef(null);
  const playedRef = useRef(false);

  /* 🔊 ONE-TIME LOUD TICK */
  const playProgressSound = () => {
    try {
      const ctx =
        new (window.AudioContext ||
          window.webkitAudioContext)();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.value = 720; // sharper tone
      gain.gain.value = 0.08; // louder

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1); // 🔊 ~1 second
    } catch {}
  };

  /* 🔔 Detect STATUS CHANGE */
  useEffect(() => {
    if (
      prevStatusRef.current &&
      prevStatusRef.current !== status &&
      status === "IN_PROGRESS" &&
      !playedRef.current
    ) {
      playProgressSound();
      playedRef.current = true;
    }

    prevStatusRef.current = status;
  }, [status]);

  const currentIndex = steps.indexOf(status);

  return (
    <div
      className={`tracker-wrap ${
        status === "COMPLETED" ? "completed" : ""
      }`}
    >
      {steps.map((step, index) => {
        const isDone = index < currentIndex;
        const isActive = step === status;

        return (
          <div
            key={step}
            className={`step ${
              isDone ? "done" : ""
            } ${isActive ? "active" : ""}`}
          >
            <span className="dot" />
            <span className="label">
              {format(step)}
            </span>

            {index < steps.length - 1 && (
              <span className="line" />
            )}
          </div>
        );
      })}

      <style>{css}</style>
    </div>
  );
};

export default ProgressTracker;

/* -------- helpers -------- */

const format = (s) =>
  s
    .toLowerCase()
    .replace("_", " ")
    .replace(/\b\w/g, (c) =>
      c.toUpperCase()
    );

/* -------- styles -------- */

const css = `
.tracker-wrap {
  display: flex;
  align-items: center;
  margin-top: 14px;
}

/* step */
.step {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11px;
  color: rgba(255,255,255,.45);
}

/* dot */
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgba(255,255,255,.25);
}

/* label */
.label {
  white-space: nowrap;
}

/* line */
.line {
  width: 36px;
  height: 2px;
  margin: 0 8px;
  background: rgba(255,255,255,.15);
  border-radius: 4px;
}

/* done */
.step.done .dot {
  background: #22d3ee;
}

.step.done .label {
  color: #e5e7eb;
}

.step.done .line {
  background: linear-gradient(
    90deg,
    #22d3ee,
    #60a5fa
  );
}

/* ================= PLACED (calm) ================= */
.step.active:not(.done) .dot {
  background: #38bdf8;
  box-shadow: 0 0 6px rgba(56,189,248,.5);
}

/* ================= IN PROGRESS (animated) ================= */
.step.active:nth-child(2) .dot {
  animation: breathe 1.6s ease-in-out infinite;
}

.step.active:nth-child(2) .line {
  position: relative;
  overflow: hidden;
}

.step.active:nth-child(2) .line::before {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent,
    #38bdf8,
    transparent
  );
  animation: flow 1.2s linear infinite;
}

/* ================= COMPLETED = SILENT ================= */
.tracker-wrap.completed .dot,
.tracker-wrap.completed .line::before {
  animation: none !important;
  box-shadow: none !important;
}

/* animations */
@keyframes breathe {
  0% { transform: scale(1); opacity: .6; }
  50% { transform: scale(1.6); opacity: 1; }
  100% { transform: scale(1); opacity: .6; }
}

@keyframes flow {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(100%); }
}
`;
