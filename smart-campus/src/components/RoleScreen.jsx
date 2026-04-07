// src/components/RoleScreen.jsx
import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../App.jsx";

export default function RoleScreen() {
  const { setUser } = useContext(UserContext);
  const [role, setRole] = useState("participant");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  const handleContinue = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      alert("Please enter name and email");
      return;
    }
    setUser({ name, email, role });
    navigate("/events");
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-icon">📅</div>
        <h1 className="auth-title">Campus Events</h1>
        <p className="auth-subtitle">Smart Event Management System</p>

        <form onSubmit={handleContinue} className="auth-form">
          <h2 className="section-title">Welcome</h2>

          <label className="field-label">Full Name</label>
          <input
            className="field-input"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label className="field-label">Email Address</label>
          <input
            className="field-input"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label className="field-label">Select Your Role</label>
          <div className="role-toggle">
            <button
              type="button"
              className={
                role === "participant"
                  ? "role-option selected"
                  : "role-option"
              }
              onClick={() => setRole("participant")}
            >
              <strong>Participant</strong>
              <span>Join & attend events</span>
            </button>
            <button
              type="button"
              className={
                role === "organizer" ? "role-option selected" : "role-option"
              }
              onClick={() => setRole("organizer")}
            >
              <strong>Organizer</strong>
              <span>Create & manage events</span>
            </button>
          </div>

          <button type="submit" className="primary-btn full">
            Continue
          </button>
        </form>
      </div>
    </div>
  );
}
