import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import AuthShell from "../components/AuthShell";
import { Button, Field, Input } from "../components/ui";

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function update(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords don't match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Use at least 6 characters for your password.");
      return;
    }

    setLoading(true);
    try {
      await register({
        name: form.name.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast.success("Account created — you're all set.");
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          "Could not create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Get started"
      title="Turn study time into visible progress."
      blurb="Organise subjects and goals, log focused sessions, and track your completion rate over time."
    >
      <h2 className="font-display text-2xl font-semibold text-ink">
        Create your account
      </h2>
      <p className="mt-1 text-sm text-ink-muted">
        Already have one?{" "}
        <Link to="/login" className="font-medium text-focus-500 hover:underline">
          Sign in
        </Link>
      </p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <Field label="Full name" required>
          <Input
            autoFocus
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            placeholder="Jordan Lee"
            autoComplete="name"
            required
          />
        </Field>

        <Field label="Username" required>
          <Input
            value={form.username}
            onChange={(e) => update("username", e.target.value)}
            placeholder="jordanlee"
            autoComplete="username"
            required
          />
        </Field>

        <Field label="Email" required>
          <Input
            type="email"
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            placeholder="jordan@example.com"
            autoComplete="email"
            required
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Password" required>
            <Input
              type="password"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
              required
            />
          </Field>
          <Field label="Confirm" required>
            <Input
              type="password"
              value={form.confirmPassword}
              onChange={(e) => update("confirmPassword", e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
              required
            />
          </Field>
        </div>

        {error && (
          <p className="rounded-lg bg-danger-50 px-3 py-2 text-sm text-danger-600">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full" loading={loading} size="lg">
          Create account
        </Button>
      </form>
    </AuthShell>
  );
}
