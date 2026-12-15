import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";

import {
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { auth } from "../../firebase";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import LoginFlowAnimation from "../../components/LoginFlowAnimation";
import { useParallax } from "../../hooks/useParallax";
import { useMagnetic } from "../../hooks/useMagnetic";
import { useGestureTilt } from "../../hooks/useGestureTilt";

/* ---------------- LIVE ACTIVITY ---------------- */

const liveFeed = [
  "🍛 Home food accepted ₹180",
  "🍕 Pizza offer ₹299 nearby",
  "🍔 Burger order placed in 30 sec",
  "🥗 Healthy meal booked",
  "🍜 Chinese combo in 2 min",
];

const Login = () => {
  const [identifier, setIdentifier] = useState(""); // email or phone
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [feedIndex, setFeedIndex] = useState(0);

  const navigate = useNavigate();
  const { login } = useAuth();

  const parallax = useParallax();
  const magnetic = useMagnetic();
  const gesture = useGestureTilt();

  /* ---------------- LIVE FEED ROTATION ---------------- */
  useEffect(() => {
    const interval = setInterval(() => {
      setFeedIndex((prev) => (prev + 1) % liveFeed.length);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  /* ================= EMAIL / PHONE LOGIN ================= */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!identifier.trim()) {
      toast.error("Email or phone is required");
      return;
    }

    if (!password) {
      toast.error("Password is required");
      return;
    }

    try {
      setLoading(true);

      let emailToUse = identifier.trim();

      // 📞 If phone number → resolve to email
      if (/^\d{8,15}$/.test(emailToUse)) {
        const { data } = await api.post("/auth/resolve-phone", {
          phone: emailToUse,
        });
        emailToUse = data.email;
      }

      // 🔐 Firebase email/password login
      const res = await signInWithEmailAndPassword(
        auth,
        emailToUse,
        password
      );

      const idToken = await res.user.getIdToken();

      // 🔑 Backend JWT login
      const { data } = await api.post("/auth/login", { idToken });

      login(data.user, data.token);
      toast.success("Welcome to RefKaro");
      navigate("/");
    } catch (error) {
      toast.error("Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  /* ================= GOOGLE LOGIN ================= */
  const handleGoogleLogin = async () => {
    try {
      setLoading(true);

      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);

      const idToken = await res.user.getIdToken();

      const { data } = await api.post("/auth/login", { idToken });

      login(data.user, data.token);
      toast.success("Welcome to RefKaro");
      navigate("/");
    } catch {
      toast.error("Google login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#020617] overflow-hidden">
      {/* ================= BACKGROUND ================= */}
      <div className="absolute inset-0 z-0">
        <LoginFlowAnimation />
      </div>

      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/30 via-black/10 to-black/40" />

      {/* ================= HERO ================= */}
      {!showLogin && (
        <div className="relative z-20 min-h-screen flex flex-col items-center justify-center text-center px-5">
          <div className="max-w-6xl w-full space-y-10">
            <div className="flex justify-center items-center gap-2">
              <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight">
                Ref<span className="text-indigo-500">Karo</span>
              </h1>
            </div>

            <p className="text-xl sm:text-2xl font-semibold text-indigo-200">
              Post your need. Get offers. Choose the best.
            </p>

            <p className="max-w-3xl mx-auto text-gray-300 text-sm sm:text-base leading-relaxed">
              Kitchens and service providers compete for your request in real-time.
              No searching. No spam. Just the best offer near you.
            </p>

            <div className="flex justify-center gap-6 flex-wrap text-sm text-gray-300">
              <span>⚡ Avg response under 60 sec</span>
              <span>🛡️ Verified providers</span>
              <span>💸 Transparent pricing</span>
            </div>

            <div className="mt-12">
              <button
                onClick={() => setShowLogin(true)}
                className="
                  px-14 py-4 rounded-full
                  text-lg font-bold text-white
                  bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600
                  shadow-[0_25px_80px_rgba(99,102,241,0.8)]
                  hover:scale-[1.04]
                  transition-all
                "
              >
                Get Started →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= LOGIN MODAL ================= */}
      {showLogin && (
        <div className="relative z-30 min-h-screen flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

          <div className="relative w-full max-w-sm perspective-1000">
            <div
              ref={parallax.ref}
              onMouseMove={parallax.handleMouseMove}
              onMouseLeave={parallax.handleMouseLeave}
              onTouchMove={gesture.handleTouchMove}
              onTouchEnd={gesture.handleTouchEnd}
              className="
                bg-white/95 backdrop-blur-2xl
                rounded-3xl p-8 sm:p-10
                shadow-[0_40px_120px_rgba(0,0,0,0.4)]
              "
            >
              <button
                onClick={() => setShowLogin(false)}
                className="absolute top-4 left-4 text-gray-400 hover:text-gray-700"
              >
                ← Back
              </button>

              <div className="text-center mb-8">
                <h2 className="text-3xl font-extrabold text-gray-900">
                  Ref<span className="text-indigo-600">Karo</span>
                </h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  disabled={loading}
                  placeholder="Email or phone"
                  className="
                    w-full text-center
                    px-6 py-4 rounded-xl
                    text-lg font-medium
                    border border-gray-300
                    focus:ring-4 focus:ring-indigo-500/30
                    focus:border-indigo-600
                  "
                />

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  placeholder="Enter your password"
                  className="
                    w-full text-center
                    px-6 py-4 rounded-xl
                    text-lg font-medium
                    border border-gray-300
                    focus:ring-4 focus:ring-indigo-500/30
                    focus:border-indigo-600
                  "
                />

                <button
                  ref={magnetic.ref}
                  onMouseMove={magnetic.handleMouseMove}
                  onMouseLeave={magnetic.handleMouseLeave}
                  type="submit"
                  disabled={loading}
                  className="
                    w-full py-4 rounded-xl
                    text-lg font-bold text-white
                    bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600
                    shadow-[0_20px_60px_rgba(99,102,241,0.6)]
                  "
                >
                  {loading ? "Signing in…" : "Continue"}
                </button>
              </form>

              <button
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full mt-4 py-3 rounded-xl border"
              >
                Continue with Google
              </button>

              <div className="mt-4 text-center text-sm">
                <Link to="/forgot-password" className="text-indigo-600">
                  Forgot password?
                </Link>
              </div>
              <div className="mt-2 text-center text-sm text-gray-500">
  New user?{" "}
  <Link to="/signup" className="text-indigo-600 font-semibold">
    Create account
  </Link>
</div>

              <div className="mt-2 text-center text-xs text-gray-400">
                Secure login · Live offers · Verified providers
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
