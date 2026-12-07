import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import AuthShell from "../components/AuthShell";
import { Button, Field, Input } from "../components/ui";

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.username.trim(), form.password);
      toast.success("Welcome back!");
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.detail || "Could not sign in. Check your details."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Pick up right where you left off."
      blurb="Sign in to see today's tasks, your upcoming reminders, and how your study time is trending."
    >
      <h2 className="font-display text-2xl font-semibold text-ink">Sign in</h2>
      <p className="mt-1 text-sm text-ink-muted">
        New here?{" "}
        <Link to="/register" className="font-medium text-focus-500 hover:underline">
          Create an account
        </Link>
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Field label="Username" required>
          <Input
            autoFocus
            value={form.username}
            onChange={(e) => update("username", e.target.value)}
            placeholder="your username"
            autoComplete="username"
            required
          />
        </Field>

        <Field label="Password" required>
          <Input
            type="password"
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
            required
          />
        </Field>

        {error && (
          <p className="rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-600">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" loading={loading} size="lg">
          Sign in
        </Button>
      </form>
    </AuthShell>
  );
}
