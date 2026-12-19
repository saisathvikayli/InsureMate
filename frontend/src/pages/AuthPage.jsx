import { useState } from "react";
import {
  ArrowLeft,
  LoaderCircle,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const input =
  "w-full rounded-xl border border-beige-dark bg-beige-light px-4 py-3 text-sm outline-none focus:border-primary";

function AuthPage({ onBack }) {
  const { login, register, guestLogin } = useAuth();

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const run = async (action) => {
    setError("");
    setBusy(true);

    try {
      await action();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    run(() =>
      mode === "login"
        ? login(form.email, form.password)
        : register(form.name, form.email, form.password)
    );
  };

  const switchMode = () => {
    setMode(mode === "login" ? "register" : "login");
    setError("");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-beige p-4 text-ink">
      <div className="w-full max-w-md rounded-3xl border border-beige-dark bg-white p-8 shadow-sm">

        {onBack && (
          <button
            onClick={onBack}
            className="mb-6 flex items-center gap-2 text-sm font-medium text-muted transition hover:text-primary-dark"
          >
            <ArrowLeft size={16} />
            Back to homepage
          </button>
        )}

        <div className="mb-6 flex items-center justify-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
            <ShieldCheck size={24} />
          </div>
          <span className="text-2xl font-extrabold">
            Insure<span className="text-primary">Mate</span>
          </span>
        </div>

        <h1 className="text-center text-xl font-bold">
          {mode === "login"
            ? "Welcome back"
            : "Create your account"}
        </h1>

        <p className="mb-6 mt-1 text-center text-sm text-muted">
          {mode === "login"
            ? "Log in to see your policies."
            : "Save your policies and come back to them anytime."}
        </p>

        {error && (
          <div className="mb-4 rounded-xl bg-accent-light px-4 py-3 text-sm font-medium text-accent">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {mode === "register" && (
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Full name"
              className={input}
              required
            />
          )}

          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email address"
            className={input}
            required
          />

          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Password (at least 6 characters)"
            className={input}
            required
          />

          <button
            type="submit"
            disabled={busy}
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:opacity-50"
          >
            {busy && (
              <LoaderCircle size={17} className="animate-spin" />
            )}
            {mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-muted">
          <hr className="flex-1 border-beige-dark" />
          or
          <hr className="flex-1 border-beige-dark" />
        </div>

        <button
          onClick={() => run(guestLogin)}
          disabled={busy}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary px-5 py-3 text-sm font-semibold text-primary-dark transition hover:bg-primary-light disabled:opacity-50"
        >
          <UserRound size={17} />
          Continue as guest
        </button>

        <p className="mt-2 text-center text-xs text-muted">
          Try the app without signing up. Guest sessions last one day.
        </p>

        <p className="mt-6 text-center text-sm text-muted">
          {mode === "login"
            ? "New to InsureMate?"
            : "Already have an account?"}{" "}
          <button
            onClick={switchMode}
            className="font-bold text-primary-dark hover:underline"
          >
            {mode === "login"
              ? "Create an account"
              : "Log in"}
          </button>
        </p>
      </div>
    </div>
  );
}

export default AuthPage;