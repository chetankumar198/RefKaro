import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Confetti from "react-confetti";
import toast from "react-hot-toast";

import {
  registerProvider,
  getMyProvider,
} from "../services/provider.service";

/* ✅ MUST MATCH BACKEND ENUM EXACTLY */
const categories = [
  { label: "Food & Catering", value: "FOOD" },
  { label: "Electrician", value: "ELECTRICIAN" },
  { label: "Plumber", value: "PLUMBER" },
  { label: "Job / Hiring", value: "JOB" },
];

export default function BecomeProvider() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");

  const [checking, setChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  /* 🔒 CHECK IF PROVIDER ALREADY EXISTS (SAFE) */
  useEffect(() => {
    const checkProvider = async () => {
      try {
        const provider = await getMyProvider();
        if (provider) {
          navigate("/provider/dashboard", { replace: true });
          return;
        }
      } catch (err) {
        // ✅ 403 / 404 = not a provider → allowed
      } finally {
        setChecking(false);
      }
    };

    checkProvider();
  }, [navigate]);

  /* ---------- HELPERS ---------- */
  const invalid = () => {
    setShake(true);
    setTimeout(() => setShake(false), 400);
  };

  const nextFromStep1 = () => {
    if (!category) return invalid();
    setStep(2);
  };

  const submit = async () => {
    if (!description.trim()) return invalid();

    try {
      setLoading(true);
      setError("");

      await registerProvider({
        category,
        description: description.trim(),
      });

      setSuccess(true);
      toast.success("Provider registered successfully");

      setTimeout(() => {
        navigate("/provider/dashboard", { replace: true });
      }, 1500);
    } catch (e) {
      // ✅ HANDLE ALREADY PROVIDER
      if (e?.status === 409) {
        toast.success("You are already a provider");
        navigate("/provider/dashboard", { replace: true });
        return;
      }

      setError(e?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const progress = (step / 2) * 100;

  if (checking) return null; // ⛔ prevent flicker

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-sky-50 to-indigo-50 dark:from-slate-900 dark:to-slate-800">
      {success && <Confetti />}

      <motion.div
        animate={shake ? { x: [-8, 8, -6, 6, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-6 relative"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-slate-200 rounded-t-2xl">
          <motion.div
            animate={{ width: `${progress}%` }}
            className="h-full bg-green-500"
          />
        </div>

        <h1 className="text-2xl font-bold">Become a Provider</h1>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="mt-6 space-y-6"
            >
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border px-4 py-3"
              >
                <option value="">Choose category</option>
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>

              <PrimaryButton text="Next" onClick={nextFromStep1} />
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="mt-6 space-y-6"
            >
              {loading ? (
                <Skeleton />
              ) : (
                <>
                  <textarea
                    rows={4}
                    placeholder="Describe your service"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border px-4 py-3"
                  />

                  {error && (
                    <p className="text-sm text-red-500">{error}</p>
                  )}

                  <PrimaryButton text="Submit" onClick={submit} purple />
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

/* ---------- COMPONENTS ---------- */

function PrimaryButton({ text, onClick, purple }) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className="w-full h-12 rounded-xl text-white font-bold"
      style={{
        background: purple
          ? "linear-gradient(#8b5cf6,#4f46e5)"
          : "linear-gradient(#9ae14f,#4caf0a)",
      }}
    >
      {text}
    </motion.button>
  );
}

function Skeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-24 bg-slate-200 rounded-xl" />
      <div className="h-12 bg-slate-200 rounded-xl" />
    </div>
  );
}
