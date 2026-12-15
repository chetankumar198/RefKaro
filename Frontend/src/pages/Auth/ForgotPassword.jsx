import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../../firebase";

import LoginFlowAnimation from "../../components/LoginFlowAnimation";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Email is required");
      return;
    }

    try {
      setLoading(true);

      await sendPasswordResetEmail(
        auth,
        email.trim().toLowerCase()
        // optional actionCodeSettings can go here later
      );

      toast.success("Password reset link sent. Check your inbox.");
    } catch (error) {
      if (error.code === "auth/user-not-found") {
        toast.error("No account found with this email");
      } else if (error.code === "auth/invalid-email") {
        toast.error("Invalid email address");
      } else if (error.code === "auth/operation-not-allowed") {
        toast.error("Password login not enabled for this account");
      } else {
        toast.error("Failed to send reset email");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#020617] overflow-hidden">
      <div className="absolute inset-0">
        <LoginFlowAnimation />
      </div>

      <div className="relative z-20 min-h-screen flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-xl">
          <h2 className="text-2xl font-bold text-center mb-6">
            Reset Password
          </h2>

          <form onSubmit={handleReset} className="space-y-4">
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="w-full px-4 py-3 border rounded-lg text-center"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-indigo-600 text-white rounded-lg font-semibold"
            >
              {loading ? "Sending…" : "Send reset link"}
            </button>
          </form>

          <div className="mt-4 text-center text-sm">
            <Link to="/login" className="text-indigo-600 font-semibold">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
