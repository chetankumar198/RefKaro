import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";

import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import { auth } from "../../firebase";
import api from "../../services/api";

import LoginFlowAnimation from "../../components/LoginFlowAnimation";
import { useParallax } from "../../hooks/useParallax";
import { useMagnetic } from "../../hooks/useMagnetic";
import { useGestureTilt } from "../../hooks/useGestureTilt";

const Signup = () => {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const parallax = useParallax();
  const magnetic = useMagnetic();
  const gesture = useGestureTilt();

  /* ---------------- EMAIL SIGNUP ---------------- */
  const handleSignup = async (e) => {
    e.preventDefault();

    if (!email || !password || !confirmPassword || !phone) {
      toast.error("All fields are required");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      // 1. Firebase account
      const res = await createUserWithEmailAndPassword(auth, email, password);

      // 2. Save user in backend
      await api.post("/auth/register", {
        firebaseUid: res.user.uid,
        email: res.user.email,
        phone,
        provider: "password",
        role: "user",
      });

      toast.success("Account created successfully");
      navigate("/");
    } catch (error) {
      toast.error(error.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- GOOGLE SIGNUP ---------------- */
  const handleGoogleSignup = async () => {
    try {
      setLoading(true);

      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);

      await api.post("/auth/google", {
        firebaseUid: res.user.uid,
        email: res.user.email,
        name: res.user.displayName,
        provider: "google",
      });

      toast.success("Signed up with Google");
      navigate("/");
    } catch (error) {
      toast.error("Google signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#020617] overflow-hidden">
      <div className="absolute inset-0 z-0">
        <LoginFlowAnimation />
      </div>

      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/30 via-black/10 to-black/40" />

      <div className="relative z-30 min-h-screen flex items-center justify-center px-4">
        <div className="relative w-full max-w-sm perspective-1000">
          <div
            ref={parallax.ref}
            onMouseMove={parallax.handleMouseMove}
            onMouseLeave={parallax.handleMouseLeave}
            onTouchMove={gesture.handleTouchMove}
            onTouchEnd={gesture.handleTouchEnd}
            className="bg-white/95 backdrop-blur-2xl rounded-3xl p-8 sm:p-10 shadow-[0_40px_120px_rgba(0,0,0,0.4)]"
          >
            <div className="text-center mb-8">
              <h2 className="text-3xl font-extrabold text-gray-900">
                Ref<span className="text-indigo-600">Karo</span>
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Create your account
              </p>
            </div>

            <form onSubmit={handleSignup} className="space-y-4">
              <input
                type="email"
                placeholder="Email"
                value={email}
                disabled={loading}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full text-center px-6 py-4 rounded-xl border"
              />

              <input
                type="tel"
                placeholder="Phone number"
                value={phone}
                disabled={loading}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full text-center px-6 py-4 rounded-xl border"
              />

              <input
                type="password"
                placeholder="Password"
                value={password}
                disabled={loading}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full text-center px-6 py-4 rounded-xl border"
              />

              <input
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                disabled={loading}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full text-center px-6 py-4 rounded-xl border"
              />

              <button
                ref={magnetic.ref}
                onMouseMove={magnetic.handleMouseMove}
                onMouseLeave={magnetic.handleMouseLeave}
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl text-lg font-bold text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600"
              >
                {loading ? "Creating account…" : "Sign up"}
              </button>
            </form>

            <div className="mt-4 text-center text-sm">
              Already have an account?{" "}
              <Link to="/login" className="text-indigo-600 font-semibold">
                Login
              </Link>
            </div>

            <div className="mt-4 text-center text-xs text-gray-400">
              Phone number required for orders · No OTP · No spam
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
