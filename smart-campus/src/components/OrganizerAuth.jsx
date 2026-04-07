// src/components/OrganizerAuth.jsx
import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser, loginUser } from "../services/authService.js";
import { UserContext } from "../App.jsx";

export default function OrganizerAuth() {
  const { setUser } = useContext(UserContext);
  const navigate = useNavigate();

  const [mode, setMode] = useState("login"); // "login" | "register"
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password.trim()) {
      setError("Email and password are required.");
      return;
    }
    if (!isLogin && !form.name.trim()) {
      setError("Name is required for registration.");
      return;
    }

    setLoading(true);
    try {
      let user;
      if (isLogin) {
        user = await loginUser({
          role: "organizer",
          email: form.email,
          password: form.password,
        });
      } else {
        user = await registerUser({
          role: "organizer",
          name: form.name,
          email: form.email,
          password: form.password,
        });
      }

      setUser(user);
      // Send organizers to create/manage events
      navigate("/events");
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page auth-page">
      <section className="hero">
        <div>
          <h1>Organizer {isLogin ? "Login" : "Register"}</h1>
          <p>
            {isLogin
              ? "Sign in to manage and create campus events."
              : "Create an organizer account to start creating events."}
          </p>
        </div>
      </section>

      <div className="form-card auth-card">
        <div className="auth-tabs">
          <button
            type="button"
            className={isLogin ? "auth-tab active" : "auth-tab"}
            onClick={() => setMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            className={!isLogin ? "auth-tab active" : "auth-tab"}
            onClick={() => setMode("register")}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {!isLogin && (
            <label>
              Name
              <input
                className="field-input"
                value={form.name}
                onChange={handleChange("name")}
                placeholder="Your name"
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              className="field-input"
              value={form.email}
              onChange={handleChange("email")}
              placeholder="you@example.com"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              className="field-input"
              value={form.password}
              onChange={handleChange("password")}
              placeholder="••••••••"
            />
          </label>

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="primary-btn" disabled={loading}>
            {loading
              ? isLogin
                ? "Logging in…"
                : "Registering…"
              : isLogin
              ? "Login as Organizer"
              : "Register as Organizer"}
          </button>
        </form>

        <div className="auth-switch-role">
          <span>Not an organizer?</span>{" "}
          <Link to="/participant-auth">Go to participant login</Link>
        </div>
      </div>
    </div>
  );
}
