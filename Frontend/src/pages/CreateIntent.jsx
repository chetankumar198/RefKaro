import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { createIntent } from "../services/intent.service";

/* ✅ MUST MATCH BACKEND ENUM */
const categories = [
  { label: "Food", value: "FOOD" },
  { label: "Grocery", value: "GROCERY" },
  { label: "Service", value: "SERVICE" },
];

const CreateIntent = () => {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [budget, setBudget] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }

    if (!category) {
      toast.error("Category is required");
      return;
    }

    if (budget && isNaN(Number(budget))) {
      toast.error("Budget must be a number");
      return;
    }

    try {
      setLoading(true);

      await createIntent({
        title: title.trim(),
        category,
        budget: budget ? Number(budget) : undefined,
        deliveryTime,
      });

      toast.success("Request created");
      navigate("/");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to create request"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-bold mb-4">Create Request</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border rounded-lg px-4 py-2"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full border rounded-lg px-4 py-2"
          >
            <option value="">Choose category</option>
            {categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Budget (optional)"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full border rounded-lg px-4 py-2"
          />

          <input
            placeholder="Delivery Time"
            value={deliveryTime}
            onChange={(e) => setDeliveryTime(e.target.value)}
            className="w-full border rounded-lg px-4 py-2"
          />

          <button
            disabled={loading}
            className="w-full h-12 rounded-lg bg-indigo-600 text-white font-semibold disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateIntent;
