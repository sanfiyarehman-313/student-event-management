// src/components/AuthPage.jsx
import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import { UserContext } from "../App.jsx";
import { registerUser, loginUser, loginWithGoogle } from "../services/authService.js";

export default function AuthPage() {
  const { setUser } = useContext(UserContext);
  const navigate = useNavigate();

  // Top pill: organizer vs participant
  const [role, setRole] = useState("organizer"); // "organizer" | "participant"
  // Inner toggle: login vs register
  const [mode, setMode] = useState("login"); // "login" | "register"

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isLogin = mode === "login";
  const roleLabel = role === "organizer" ? "Organizer" : "Participant";

  const resetForm = () => {
    setForm({ name: "", email: "", password: "" });
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const email = form.email.trim();
    const password = form.password.trim();
    const name = form.name.trim();

    if (!email || !password) {
      setError("Email and password are required.");
      return;
    }

    if (!isLogin && !name) {
      setError("Name is required for registration.");
      return;
    }

    setLoading(true);
    try {
      let userData;

      if (isLogin) {
        userData = await loginUser({ role, email, password });
      } else {
        userData = await registerUser({ role, name, email, password });
      }

      setUser(userData);
      navigate("/events");
    } catch (err) {
      console.error("Auth error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError("");
    setLoading(true);

    try {
      const userData = await loginWithGoogle({ role });
      setUser(userData);
      navigate("/events");
    } catch (err) {
      console.error("Google auth error:", err);
      setError(err.message || "Google login failed.");
    } finally {
      setLoading(false);
    }
  };

  // When switching role or mode, clear errors & fields
  const changeRole = (newRole) => {
    if (role === newRole) return;
    setRole(newRole);
    setError("");
    resetForm();
  };

  const changeMode = (newMode) => {
    if (mode === newMode) return;
    setMode(newMode);
    setError("");
    resetForm();
  };

  return (
    <motion.div
      className="auth-page-wrapper"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
    >
      <div className="auth-3d-container">
        <div className="auth-card">
          {/* Top pill toggle (Organizer / Participant) */}
          <div className="auth-role-toggle">
            <motion.button
              type="button"
              className={role === "organizer" ? "role-pill active" : "role-pill"}
              onClick={() => changeRole("organizer")}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              ORGANIZER
            </motion.button>

            <motion.button
              type="button"
              className={role === "participant" ? "role-pill active" : "role-pill"}
              onClick={() => changeRole("participant")}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              PARTICIPANT
            </motion.button>
          </div>

          {/* Login / Register toggle labels */}
          <div className="auth-mode-toggle">
            <motion.button
              type="button"
              style={{ background: "none", border: "none" }}
              className={isLogin ? "mode-link active" : "mode-link"}
              onClick={() => changeMode("login")}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
            >
              Login
            </motion.button>

            <motion.button
              type="button"
              style={{ background: "none", border: "none" }}
              className={!isLogin ? "mode-link active" : "mode-link"}
              onClick={() => changeMode("register")}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
            >
              Register
            </motion.button>
          </div>

          {/* Title */}
          <h3 className="auth-title">
            {roleLabel} – {isLogin ? "Login" : "Register"}
          </h3>

          {/* Form */}
          <form onSubmit={handleSubmit} className="auth-form">
            <motion.div
              key={mode + role}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
            >
              {!isLogin && (
                <input
                  className="auth-input"
                  placeholder="Full name"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange("name")}
                  style={{ marginBottom: 10 }}
                />
              )}

              <input
                type="email"
                className="auth-input"
                placeholder="Email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange("email")}
                style={{ marginBottom: 10 }}
              />

              <input
                type="password"
                className="auth-input"
                placeholder="Password"
                autoComplete={isLogin ? "current-password" : "new-password"}
                value={form.password}
                onChange={handleChange("password")}
              />
            </motion.div>

            {error && <p className="auth-error">{error}</p>}

            <motion.button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
              whileHover={!loading ? { scale: 1.02, y: -1 } : {}}
              whileTap={!loading ? { scale: 0.98, y: 0 } : {}}
            >
              {loading ? "Please wait…" : isLogin ? "Login" : "Register"}
            </motion.button>

            <motion.button
              type="button"
              className="auth-google-btn"
              onClick={handleGoogle}
              disabled={loading}
              whileHover={!loading ? { scale: 1.01 } : {}}
              whileTap={!loading ? { scale: 0.97 } : {}}
            >
              Continue with Google
            </motion.button>
          </form>
        </div>
      </div>
    </motion.div>
  );
}
