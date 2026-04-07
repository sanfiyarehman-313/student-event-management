// src/components/OrganizerDashboard.jsx
import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createEvent } from "../services/eventService.js";
import { UserContext } from "../App.jsx";

const CATEGORIES = [
  "Technology",
  "Cultural",
  "Career",
  "Sports",
  "Academic",
  "Workshop",
  "Other",
];

export default function OrganizerDashboard() {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    time: "",
    venue: "",
    college: "",
    capacity: "",
    category: "Technology",
    imageUrl: "",
    subEventText: "",

    // ✅ NEW: coordinator details
    coordinatorName: "",
    coordinatorEmail: "",
    coordinatorPhone: "",
    coordinatorDepartment: "",
  });

  const [uploadedImageDataUrl, setUploadedImageDataUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;

    if (!file) {
      setUploadedImageDataUrl("");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result || "";
      setUploadedImageDataUrl(result.toString());
      setForm((f) => ({ ...f, imageUrl: "" }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    if (
      !form.title.trim() ||
      !form.date.trim() ||
      !form.venue.trim() ||
      !form.college.trim() ||
      !form.capacity
    ) {
      alert("Please fill all required fields (including College).");
      return;
    }

    setSaving(true);

    try {
      const finalImageUrl = form.imageUrl.trim() || uploadedImageDataUrl || "";

      const subEvents = form.subEventText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      await createEvent({
        ...form,
        imageUrl: finalImageUrl,
        subEvents,
        capacity: Number(form.capacity),
        organizerName: user.name,
        organizerEmail: user.email,

        // ✅ NEW: store coordinator as object in event doc
        coordinator: {
          name: form.coordinatorName.trim(),
          email: form.coordinatorEmail.trim(),
          phone: form.coordinatorPhone.trim(),
          department: form.coordinatorDepartment.trim(),
        },
      });

      navigate("/my-events");
    } catch (err) {
      console.error(err);
      alert("Error creating event. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <section className="hero hero-create">
        <div className="hero-create-left">
          <div className="hero-icon">
            <span role="img" aria-label="calendar">
              📅
            </span>
          </div>

          <div>
            <div className="hero-pill">Organizer Mode</div>
            <h1 className="hero-create-title">Create a campus-ready event</h1>
            <p className="hero-create-sub">
              Add clear details, categories and tracks so students instantly
              know why they should join.
            </p>
          </div>
        </div>

        <div className="hero-create-right">
          <div className="hero-stat">
            <span className="hero-stat-label">Signed in as</span>
            <span className="hero-stat-value">{user.name}</span>
            <span className="hero-stat-role">{user.role}</span>
          </div>

          <Link to="/my-events" className="secondary-btn hero-my-events">
            My Events
          </Link>
        </div>
      </section>

      <div className="form-card form-card-create">
        <div className="form-section-header">
          <div>
            <h2>Event details</h2>
            <p>
              This information appears on the public event page that students
              and staff see.
            </p>
          </div>
          <ul className="form-tips">
            <li>✓ Use an action-oriented title</li>
            <li>✓ Highlight what participants will gain</li>
            <li>✓ Add an attractive banner image</li>
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="event-form">
          <div className="form-row">
            <label>
              <span>Event Title *</span>
              <input
                className="field-input"
                placeholder="e.g., National Level Hackathon"
                value={form.title}
                onChange={handleChange("title")}
              />
            </label>
          </div>

          <div className="form-row">
            <label>
              <span>Description *</span>
              <textarea
                className="field-input"
                rows={4}
                placeholder="Describe who this is for, what will happen, and why it’s exciting…"
                value={form.description}
                onChange={handleChange("description")}
              />
            </label>
          </div>

          <div className="form-row two-col">
            <label>
              <span>Date *</span>
              <input
                type="date"
                className="field-input"
                value={form.date}
                onChange={handleChange("date")}
              />
            </label>
            <label>
              <span>Time *</span>
              <input
                type="time"
                className="field-input"
                value={form.time}
                onChange={handleChange("time")}
              />
            </label>
          </div>

          <div className="form-row two-col">
            <label>
              <span>Venue *</span>
              <input
                className="field-input"
                placeholder="e.g., Main Auditorium, Building A"
                value={form.venue}
                onChange={handleChange("venue")}
              />
            </label>

            <label>
              <span>College *</span>
              <input
                className="field-input"
                placeholder="e.g., KG College of Arts and Science"
                value={form.college}
                onChange={handleChange("college")}
              />
            </label>
          </div>

          <div className="form-row two-col">
            <label>
              <span>Category *</span>
              <select
                className="field-input"
                value={form.category}
                onChange={handleChange("category")}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>Capacity *</span>
              <input
                type="number"
                className="field-input"
                placeholder="e.g., 150"
                value={form.capacity}
                onChange={handleChange("capacity")}
              />
            </label>
          </div>

          <div className="form-row">
            <label>
              <span>Event Types / Tracks (optional)</span>
              <input
                className="field-input"
                placeholder="e.g., Coding Contest, Paper Presentation, Quiz"
                value={form.subEventText}
                onChange={handleChange("subEventText")}
              />
            </label>
          </div>

          <div className="form-row two-col">
            <label>
              <span>Image URL (optional)</span>
              <input
                className="field-input"
                placeholder="https://example.com/banner.jpg"
                value={form.imageUrl}
                onChange={handleChange("imageUrl")}
              />
            </label>

            <label>
              <span>Or Upload Image (optional)</span>
              <input
                type="file"
                className="field-input"
                accept="image/*"
                onChange={handleFileChange}
              />
              {uploadedImageDataUrl && (
                <small style={{ marginTop: 4, display: "block" }}>
                  Image selected and will be saved with the event.
                </small>
              )}
            </label>
          </div>

          {/* ✅ NEW: Coordinator section */}
          <div className="form-row">
            <h3 style={{ marginTop: 20 }}>Coordinator Details (optional)</h3>
          </div>

          <div className="form-row two-col">
            <label>
              <span>Coordinator Name</span>
              <input
                className="field-input"
                placeholder="e.g., Mr. Kumar"
                value={form.coordinatorName}
                onChange={handleChange("coordinatorName")}
              />
            </label>

            <label>
              <span>Coordinator Department</span>
              <input
                className="field-input"
                placeholder="e.g., Computer Science"
                value={form.coordinatorDepartment}
                onChange={handleChange("coordinatorDepartment")}
              />
            </label>
          </div>

          <div className="form-row two-col">
            <label>
              <span>Coordinator Email</span>
              <input
                type="email"
                className="field-input"
                placeholder="e.g., kumar@gmail.com"
                value={form.coordinatorEmail}
                onChange={handleChange("coordinatorEmail")}
              />
            </label>

            <label>
              <span>Coordinator Phone</span>
              <input
                className="field-input"
                placeholder="e.g., 9876543210"
                value={form.coordinatorPhone}
                onChange={handleChange("coordinatorPhone")}
              />
            </label>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => navigate("/events")}
              disabled={saving}
            >
              Cancel
            </button>
            <button type="submit" className="primary-btn" disabled={saving}>
              {saving ? "Creating…" : "Create Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
