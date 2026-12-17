import { useState } from "preact/hooks";

export function AuthGate({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await onLogin(username.trim(), password);
    } catch (err) {
      setError(err.message || "Invalid username or password");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div class="auth-page" role="main" aria-labelledby="auth-title">
      <div class="modal-panel">
        <div class="modal-head">
          <div class="brand-mark">
            <span class="brand-square" />
            <h1 id="auth-title" style={{ margin: 0, fontSize: "16px" }}>MusicTagger</h1>
          </div>
        </div>

        {error && <div class="error-banner" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div class="field">
            <label for="login-username">Username</label>
            <input
              id="login-username"
              type="text"
              required
              autoFocus
              autocomplete="username"
              value={username}
              onInput={(e) => setUsername(e.currentTarget.value)}
              placeholder="admin"
            />
          </div>
          <div class="field">
            <label for="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              required
              autocomplete="current-password"
              value={password}
              onInput={(e) => setPassword(e.currentTarget.value)}
              placeholder="Password"
            />
          </div>
          <div class="modal-foot">
            <button type="submit" class="btn btn-primary" disabled={submitting} style={{ width: "100%" }}>
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
