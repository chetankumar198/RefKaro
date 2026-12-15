import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getProfile,
  updateProfile,
  addAddress,
} from "../services/user.service";

const Profile = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ name: "", email: "" });
  const [address, setAddress] = useState({
    label: "",
    addressText: "",
    lat: "",
    lng: "",
    isDefault: false,
  });

  /* ---------- Guard ---------- */
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const res = await getProfile();
      const data = res?.data;

      setUser(data);
      setForm({
        name: data?.name || "",
        email: data?.email || "",
      });
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to load profile"
      );
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Save profile ---------- */
  const saveProfile = async () => {
    if (!form.name.trim()) {
      toast.error("Name is required");
      return;
    }

    try {
      setSaving(true);
      const res = await updateProfile({
        name: form.name.trim(),
        email: form.email.trim(),
      });

      setUser(res?.data);
      toast.success("Profile updated");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  /* ---------- Save address ---------- */
  const saveAddress = async () => {
    if (!address.label || !address.addressText) {
      toast.error("Address label and text are required");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...address,
        lat: address.lat ? Number(address.lat) : undefined,
        lng: address.lng ? Number(address.lng) : undefined,
      };

      const res = await addAddress(payload);

      setUser((prev) => ({
        ...prev,
        addresses: res?.data || [],
      }));

      setAddress({
        label: "",
        addressText: "",
        lat: "",
        lng: "",
        isDefault: false,
      });

      toast.success("Address added");
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to add address"
      );
    } finally {
      setSaving(false);
    }
  };

  /* ---------- Loading ---------- */
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen text-slate-500">
        Loading profile…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 py-10">
      <div className="max-w-3xl mx-auto px-4 space-y-10">

        {/* PROFILE */}
        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <h2 className="text-xl font-semibold mb-6">
            My Profile
          </h2>

          <div className="grid gap-4">
            <input
              className="w-full rounded-xl border px-4 py-3"
              placeholder="Name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />
            <input
              className="w-full rounded-xl border px-4 py-3"
              placeholder="Email"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />
          </div>

          <button
            onClick={saveProfile}
            disabled={saving}
            className="mt-6 px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold disabled:opacity-60"
          >
            Save Profile
          </button>
        </div>

        {/* ADD ADDRESS */}
        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <h3 className="text-lg font-semibold mb-6">
            Add Address
          </h3>

          <div className="grid gap-4">
            <input
              className="rounded-xl border px-4 py-3"
              placeholder="Label (Home / Office)"
              value={address.label}
              onChange={(e) =>
                setAddress({ ...address, label: e.target.value })
              }
            />
            <input
              className="rounded-xl border px-4 py-3"
              placeholder="Full Address"
              value={address.addressText}
              onChange={(e) =>
                setAddress({
                  ...address,
                  addressText: e.target.value,
                })
              }
            />

            <div className="grid grid-cols-2 gap-4">
              <input
                className="rounded-xl border px-4 py-3"
                placeholder="Latitude"
                value={address.lat}
                onChange={(e) =>
                  setAddress({ ...address, lat: e.target.value })
                }
              />
              <input
                className="rounded-xl border px-4 py-3"
                placeholder="Longitude"
                value={address.lng}
                onChange={(e) =>
                  setAddress({ ...address, lng: e.target.value })
                }
              />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={address.isDefault}
                onChange={(e) =>
                  setAddress({
                    ...address,
                    isDefault: e.target.checked,
                  })
                }
              />
              Set as default address
            </label>
          </div>

          <button
            onClick={saveAddress}
            disabled={saving}
            className="mt-6 px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold disabled:opacity-60"
          >
            Add Address
          </button>
        </div>

        {/* SAVED ADDRESSES */}
        <div className="bg-white rounded-2xl shadow-sm border p-6">
          <h3 className="text-lg font-semibold mb-6">
            Saved Addresses
          </h3>

          {user?.addresses?.length === 0 && (
            <p className="text-slate-500 text-sm">
              No addresses saved
            </p>
          )}

          <div className="space-y-4">
            {user?.addresses?.map((a) => (
              <div
                key={a._id}
                className="border rounded-xl p-4"
              >
                <p className="font-medium">
                  {a.label}
                  {a.isDefault && (
                    <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                      Default
                    </span>
                  )}
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  {a.addressText}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;
