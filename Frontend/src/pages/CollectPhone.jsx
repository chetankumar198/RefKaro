import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { auth } from "../firebase";
import { updateProfile } from "firebase/auth";

const CollectPhone = () => {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSave = async (e) => {
    e.preventDefault();

    if (!phone || phone.length < 10) {
      toast.error("Enter a valid phone number");
      return;
    }

    try {
      setLoading(true);

      await updateProfile(auth.currentUser, {
        phoneNumber: phone,
      });

      toast.success("Phone number saved");
      navigate("/");
    } catch (error) {
      toast.error("Failed to save phone number");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <form
        onSubmit={handleSave}
        className="bg-white p-6 rounded-xl shadow w-full max-w-sm"
      >
        <h2 className="text-xl font-bold text-center mb-4">
          Add Phone Number
        </h2>

        <input
          type="tel"
          placeholder="Enter phone number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          disabled={loading}
          className="w-full border px-4 py-2 rounded-lg mb-4 text-center"
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold"
        >
          {loading ? "Saving…" : "Continue"}
        </button>

        <p className="text-xs text-gray-400 mt-4 text-center">
          You can update this later in profile
        </p>
      </form>
    </div>
  );
};

export default CollectPhone;
