import { useState } from "react";
import { Check, LoaderCircle, LogOut, Trash2 } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function ProfilePage({ policyCount }) {
  const { user, setUser, logout } = useAuth();
  const [name, setName] = useState(user.name);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [confirmDelete, setConfirmDelete] = useState(false);

  const initials = user.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const joined = new Date(user.createdAt).toLocaleDateString();

  const saveName = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: "", text: "" });
    try {
      const res = await api.put("/users/me", { name });
      setUser(res.data.user);
      setMessage({ type: "success", text: "Profile updated." });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Could not update profile." });
    } finally {
      setSaving(false);
    }
  };

  const deleteAccount = async () => {
    try {
      await api.delete("/users/me");
      logout();
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Could not delete account." });
      setConfirmDelete(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-xs font-bold tracking-widest text-primary-dark">YOUR ACCOUNT</p>
      <h1 className="mb-6 text-3xl font-extrabold">Profile</h1>

      <section className="rounded-2xl border border-beige-dark bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-xl font-bold text-white">
            {initials}
          </div>
          <div>
            <h2 className="text-xl font-bold">{user.name}</h2>
            <p className="text-sm text-muted">{user.isGuest ? "Guest session" : user.email}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-beige-light p-3">
            <span className="text-xs text-muted">Account type</span>
            <strong className="block text-sm">{user.isGuest ? "Guest" : "Member"}</strong>
          </div>
          <div className="rounded-xl bg-beige-light p-3">
            <span className="text-xs text-muted">Policies uploaded</span>
            <strong className="block text-sm">{policyCount}</strong>
          </div>
          <div className="rounded-xl bg-beige-light p-3">
            <span className="text-xs text-muted">Joined</span>
            <strong className="block text-sm">{joined}</strong>
          </div>
        </div>

        {user.isGuest && (
          <p className="mt-4 rounded-xl bg-beige p-3 text-sm">
            You are using a guest session. It lasts one day, so create an account to keep your policies.
          </p>
        )}

        {message.text && (
          <div
            className={`mt-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium ${
              message.type === "success" ? "bg-primary-light text-primary-dark" : "bg-accent-light text-accent"
            }`}
          >
            {message.type === "success" && <Check size={16} />} {message.text}
          </div>
        )}

        <form onSubmit={saveName} className="mt-6">
          <label className="text-sm font-semibold">Display name</label>
          <div className="mt-2 flex gap-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1 rounded-xl border border-beige-dark bg-beige-light px-4 py-2 text-sm outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={saving || !name.trim() || name.trim() === user.name}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:opacity-50"
            >
              {saving && <LoaderCircle size={16} className="animate-spin" />} Save
            </button>
          </div>
        </form>
      </section>

      <section className="mt-6 rounded-2xl border border-beige-dark bg-white p-6">
        <h3 className="font-bold">Session</h3>
        <button
          onClick={logout}
          className="mt-3 inline-flex items-center gap-2 rounded-xl border border-beige-dark px-4 py-2 text-sm font-semibold transition hover:bg-beige"
        >
          <LogOut size={16} /> Log out
        </button>
      </section>

      <section className="mt-6 rounded-2xl border border-accent/40 bg-accent-light p-6">
        <h3 className="font-bold text-accent">Delete account</h3>
        <p className="mt-1 text-sm">This removes your account and all your uploaded policies. It cannot be undone.</p>
        {confirmDelete ? (
          <div className="mt-3 flex gap-2">
            <button
              onClick={deleteAccount}
              className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
            >
              <Trash2 size={16} /> Yes, delete everything
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="rounded-xl border border-beige-dark bg-white px-4 py-2 text-sm font-semibold"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirmDelete(true)}
            className="mt-3 inline-flex items-center gap-2 rounded-xl border border-accent px-4 py-2 text-sm font-semibold text-accent transition hover:bg-accent hover:text-white"
          >
            <Trash2 size={16} /> Delete my account
          </button>
        )}
      </section>
    </div>
  );
}

export default ProfilePage;