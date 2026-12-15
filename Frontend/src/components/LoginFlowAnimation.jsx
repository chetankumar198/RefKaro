import { useEffect, useRef } from "react";

const LoginFlowAnimation = () => {
  const sceneRef = useRef(null);

  // 3D camera parallax
  useEffect(() => {
    const el = sceneRef.current;

    const move = (e) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 20;
      const y = (e.clientY / innerHeight - 0.5) * 20;

      el.style.transform = `rotateX(${-y}deg) rotateY(${x}deg)`;
    };

    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <div className="absolute inset-0 perspective-1000 overflow-hidden pointer-events-none">
      <div ref={sceneRef} className="absolute inset-0 transition-transform duration-200 ease-out">

        {/* ================= HOLOGRAPHIC GRID ================= */}
        <div className="absolute inset-0 hologrid" />

        {/* ================= NEURAL MESH ================= */}
        {[...Array(25)].map((_, i) => (
          <span
            key={i}
            className="absolute w-2 h-2 bg-indigo-400 rounded-full animate-neuronPulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.3}s`,
            }}
          />
        ))}

        {/* ================= CONNECTION LINES ================= */}
        {[...Array(15)].map((_, i) => (
          <span
            key={i}
            className="absolute h-px w-40 bg-gradient-to-r from-indigo-500/0 via-indigo-500/60 to-indigo-500/0 animate-neuralBeam"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.5}s`,
            }}
          />
        ))}

        {/* ================= MARKET HUB ================= */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="w-28 h-28 rounded-full bg-indigo-500/20 blur-2xl animate-pulseSlow" />
          <div className="absolute inset-0 w-10 h-10 m-auto bg-indigo-400 rounded-full" />
        </div>

        {/* ================= USER NODE ================= */}
        <div className="absolute top-[18%] left-[18%] animate-userOrbit">
          <div className="node">👤</div>
        </div>

        {/* ================= PROVIDERS ================= */}
        <div className="absolute top-[28%] right-[20%] animate-providerOrbit">
          <div className="node">🧑‍💼</div>
        </div>

        <div className="absolute bottom-[25%] left-[20%] animate-providerOrbit delay-1000">
          <div className="node">🧑‍🔧</div>
        </div>

        <div className="absolute bottom-[22%] right-[18%] animate-providerOrbit delay-2000">
          <div className="node">🧑‍💻</div>
        </div>

        {/* ================= DEAL PACKET ================= */}
        <div className="absolute w-4 h-4 bg-purple-400 rounded-full animate-dealTravel shadow-[0_0_20px_#a855f7]" />

        {/* ================= WIN RING ================= */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-winPulse">
          <div className="w-36 h-36 rounded-full border border-purple-500/40" />
        </div>

        {/* ================= LIVE TRACKING DOT ================= */}
        <div className="absolute bottom-[15%] left-[35%] animate-trackDot">
          <div className="w-3 h-3 bg-emerald-400 rounded-full shadow-[0_0_16px_#34d399]" />
        </div>

      </div>
    </div>
  );
};

export default LoginFlowAnimation;
