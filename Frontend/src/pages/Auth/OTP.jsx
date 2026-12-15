import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { loginUser } from "../../services/auth.service";
import { useAuth } from "../../context/AuthContext";

const OTP = () => {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  // ✅ Phone passed from login screen
  const phone = location.state?.phone;

  /* ---------- Guard ---------- */
  if (!phone) {
    navigate("/login", { replace: true });
    return null;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!otp.trim() || otp.length < 4) {
      toast.error("Enter a valid OTP");
      return;
    }

    try {
      setLoading(true);

      /**
       * TEMP (DEV):
       * Backend ignores OTP for now.
       * Later this becomes: verifyOtp(phone, otp)
       */
      const res = await loginUser(phone);

      login(res.user, res.token);

      toast.success("Login successful");

      // ✅ Always choose mode after login
      navigate("/choose-mode", { replace: true });
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "OTP verification failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm bg-white p-6 rounded-xl shadow"
      >
        <h2 className="text-xl font-semibold mb-2 text-center">
          Enter OTP
        </h2>

        <p className="text-sm text-gray-500 mb-4 text-center">
          Sent to {phone}
        </p>

        <input
          type="text"
          placeholder="Enter OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          disabled={loading}
          className="w-full border rounded-lg px-4 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700 transition disabled:opacity-60"
        >
          {loading ? "Verifying…" : "Verify"}
        </button>
      </form>
    </div>
  );
};

export default OTP;
