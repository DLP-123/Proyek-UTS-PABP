import { useState } from "react";
import type { FormEvent } from "react";
import { login } from "../api/auth";

interface Props {
  onSukses: () => void;
}

export default function LoginPage({ onSukses }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!username.trim() || !password) {
      setFormError("Username dan password wajib diisi.");
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      await login(username.trim(), password);
      onSukses();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Gagal login.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Login Petugas</h2>
      <div>
        <label>
          Username:{" "}
          <input value={username} onChange={(e) => setUsername(e.target.value)} />
        </label>
      </div>
      <div>
        <label>
          Password:{" "}
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
      </div>
      <button type="submit" disabled={submitting}>
        {submitting ? "Memproses..." : "Masuk"}
      </button>
      {formError && <p style={{ color: "red" }}>{formError}</p>}
    </form>
  );
}