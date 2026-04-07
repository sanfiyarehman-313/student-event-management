// src/components/EventDetails.jsx
import React, { useEffect, useState, useContext, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import QRCode from "react-qr-code";
import EventCountdown from "./EventCountdown";

import {
  getEventById,
  registerForEvent,
  getEventRegistrations,
  getUserRegistrationForEvent,
} from "../services/eventService.js";
import { UserContext } from "../App.jsx";

function toEventDateTime(dateStr, timeStr) {
  if (!dateStr) return null;
  const safeTime = timeStr && timeStr.trim() ? timeStr : "00:00";
  const iso = `${dateStr}T${safeTime}:00`;
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

function normalizeCoordinator(raw, fallback) {
  // raw can be object/string/null
  if (typeof raw === "string" && raw.trim()) {
    return { name: raw.trim(), email: "", phone: "", role: "" };
  }

  if (raw && typeof raw === "object") {
    return {
      name: raw.name || "",
      email: raw.email || "",
      phone: raw.phone || "",
      role: raw.role || "",
    };
  }

  return fallback;
}

export default function EventDetails() {
  const { id } = useParams();
  const eventId = id;
  const { user } = useContext(UserContext);

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  const [registrations, setRegistrations] = useState([]);
  const [registered, setRegistered] = useState(false);
  const [registrationId, setRegistrationId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    college: "",
    department: "",
  });

  const role = (user?.role || "").toLowerCase();
  const isOrganizer = role === "organizer";

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        if (!eventId) return;

        const ev = await getEventById(eventId);
        setEvent(ev);

        // Prefill from logged-in user
        setForm((prev) => ({
          ...prev,
          name: user?.name || "",
          email: user?.email || "",
        }));

        // Organizer: load all registrations
        if (ev && isOrganizer) {
          const regs = await getEventRegistrations(eventId);
          setRegistrations(regs);
        }

        // Participant: check if already registered
        if (ev && user && !isOrganizer && user.email) {
          const reg = await getUserRegistrationForEvent(eventId, user.email);
          if (reg) {
            setRegistered(true);
            setRegistrationId(reg.id);
          }
        }
      } catch (e) {
        console.error("Load event error:", e);
      } finally {
        setLoading(false);
      }
    }

    load();
    // ✅ keep deps stable (don't add whole user object)
  }, [eventId, user?.email, user?.name, isOrganizer]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  // ✅ Determine if event has started
  const hasStarted = useMemo(() => {
    if (!event) return false;
    const dt = toEventDateTime(event.date, event.time);
    if (!dt) return false;
    return dt.getTime() <= Date.now();
  }, [event]);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (saving || !eventId) return;

    if (hasStarted) {
      setError("Event has already started. Registration is closed.");
      return;
    }

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.college.trim() ||
      !form.department.trim()
    ) {
      setError("Please fill in all fields.");
      return;
    }

    setError("");
    setSaving(true);

    try {
      const regId = await registerForEvent(eventId, {
        ...form,
        uid: user?.uid || null,
      });

      setRegistered(true);
      setRegistrationId(regId);
      setEvent((prev) =>
        prev
          ? { ...prev, registeredCount: (prev.registeredCount || 0) + 1 }
          : prev
      );
    } catch (err) {
      console.error(err);
      setError("Error registering. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <p>Loading event...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="page">
        <p>Event not found.</p>
        <Link to="/events" className="primary-btn">
          Back to Events
        </Link>
      </div>
    );
  }

  const capacity = Number(event.capacity) || 0;
  const registeredCount = Number(event.registeredCount) || 0;
  const progressPercent =
    capacity > 0 ? Math.round((registeredCount / capacity) * 100) : 0;

  const qrValue =
    registrationId &&
    `${window.location.origin}/checkin/${eventId}/${registrationId}`;

  const mapsLink =
    event && (event.mapsUrl || event.college)
      ? event.mapsUrl && event.mapsUrl.trim() !== ""
        ? event.mapsUrl
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            event.college ? `${event.venue}, ${event.college}` : event.venue
          )}`
      : "";

  // ✅ Coordinator: support MANY firestore patterns
  const coordinatorFallback = {
    name: event?.coordinatorName || "",
    email: event?.coordinatorEmail || "",
    phone: event?.coordinatorPhone || "",
    role: event?.coordinatorRole || "",
  };

  const rawCoordinator =
    event?.coordinator ||
    event?.eventCoordinator ||
    event?.coordinatorInfo ||
    event?.coordinatorDetails ||
    event?.coordinator_detail ||
    event?.coordinator_detailes || // if typo happened
    null;

  const finalCoordinator = normalizeCoordinator(rawCoordinator, coordinatorFallback);

  const showCoordinator =
    finalCoordinator &&
    (finalCoordinator.name ||
      finalCoordinator.email ||
      finalCoordinator.phone ||
      finalCoordinator.role);

  return (
    <div className="page event-detail-page">
      {/* Top banner */}
      <section className="hero hero-detail">
        <div className="hero-detail-left">
          {event.category && (
            <div className="hero-pill hero-pill-category">
              {event.category.toUpperCase()}
            </div>
          )}
          <h1 className="hero-detail-title">{event.title}</h1>
          <p className="hero-detail-organizer">
            Organized by{" "}
            <span className="hero-organizer-name">
              {event.organizerName || "Unknown"}
            </span>
          </p>
        </div>

        <div className="hero-detail-right">
          <Link to="/events" className="secondary-btn">
            ← Back to Events
          </Link>
        </div>
      </section>

      <EventCountdown date={event.date} time={event.time} />

      <div className="event-detail-layout">
        {/* LEFT */}
        <section className="event-about-card">
          <h2 className="section-title">About this event</h2>

          {event.description && (
            <p className="event-description">{event.description}</p>
          )}

          <div className="event-info-list">
            <div className="info-row">
              <span className="info-label">Date</span>
              <span className="info-value">{event.date}</span>
            </div>

            <div className="info-row">
              <span className="info-label">Time</span>
              <span className="info-value">{event.time}</span>
            </div>

            <div className="info-row">
              <span className="info-label">Venue</span>
              <span className="info-value">{event.venue}</span>
            </div>

            {event.college && (
              <div className="info-row">
                <span className="info-label">College</span>
                <span className="info-value">{event.college}</span>
              </div>
            )}

            <div className="info-row">
              <span className="info-label">Capacity</span>
              <span className="info-value">
                {registeredCount} / {capacity} registered
              </span>
            </div>

            {/* ✅ Coordinator */}
            {showCoordinator && (
              <>
                <div className="info-row">
                  <span className="info-label">Coordinator</span>
                  <span className="info-value">{finalCoordinator.name || "—"}</span>
                </div>

                {finalCoordinator.role && (
                  <div className="info-row">
                    <span className="info-label">Role</span>
                    <span className="info-value">{finalCoordinator.role}</span>
                  </div>
                )}

                {finalCoordinator.email && (
                  <div className="info-row">
                    <span className="info-label">Email</span>
                    <a
                      className="info-value info-link"
                      href={`mailto:${finalCoordinator.email}`}
                    >
                      {finalCoordinator.email}
                    </a>
                  </div>
                )}

                {finalCoordinator.phone && (
                  <div className="info-row">
                    <span className="info-label">Phone</span>
                    <a
                      className="info-value info-link"
                      href={`tel:${finalCoordinator.phone}`}
                    >
                      {finalCoordinator.phone}
                    </a>
                  </div>
                )}
              </>
            )}

            {!isOrganizer && registered && mapsLink && (
              <div className="info-row">
                <span className="info-label">Directions</span>
                <a
                  href={mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="info-value info-link"
                >
                  Open in Google Maps
                </a>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT */}
        {!isOrganizer ? (
          <section className="event-register-card">
            {hasStarted ? (
              <div className="event-register-success">
                <p style={{ marginBottom: 6 }}>
                  ⛔ Event has started. Registration is closed.
                </p>
                <small>Please contact the organizer/coordinator if you need help.</small>
              </div>
            ) : !registered ? (
              <>
                <h2 className="section-title">Register for this event</h2>

                <form onSubmit={handleRegister} className="event-register-form">
                  <div className="reg-row">
                    <div className="reg-label">Name</div>
                    <input
                      className="reg-input"
                      value={form.name}
                      onChange={handleChange("name")}
                    />
                  </div>

                  <div className="reg-row">
                    <div className="reg-label">Email</div>
                    <input
                      type="email"
                      className="reg-input"
                      value={form.email}
                      onChange={handleChange("email")}
                    />
                  </div>

                  <div className="reg-row">
                    <div className="reg-label">Phone</div>
                    <input
                      className="reg-input"
                      value={form.phone}
                      onChange={handleChange("phone")}
                    />
                  </div>

                  <div className="reg-row">
                    <div className="reg-label">College</div>
                    <input
                      className="reg-input"
                      placeholder="e.g., KG College of Arts and Science"
                      value={form.college}
                      onChange={handleChange("college")}
                    />
                  </div>

                  <div className="reg-row">
                    <div className="reg-label">Department</div>
                    <input
                      className="reg-input"
                      placeholder="e.g., B.Sc Computer Science"
                      value={form.department}
                      onChange={handleChange("department")}
                    />
                  </div>

                  {error && <p className="form-error">{error}</p>}

                  <button type="submit" className="primary-btn" disabled={saving}>
                    {saving ? "Registering…" : "Register Now"}
                  </button>
                </form>
              </>
            ) : (
              <>
                <div className="event-register-success">
                  <p>
                    ✅ You have already registered for this event with{" "}
                    <strong>{user?.email}</strong>.
                  </p>
                </div>

                {registrationId && (
                  <div className="event-qr-section">
                    <h3>Your Entry QR Code</h3>
                    <p className="event-qr-text">
                      Show this at the registration desk. The organizer will scan it to confirm you.
                    </p>
                    <div className="event-qr-wrapper">
                      <QRCode
                        value={qrValue}
                        size={160}
                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                      />
                    </div>
                    <p className="event-qr-id">
                      Registration ID: <code>{registrationId}</code>
                    </p>
                  </div>
                )}
              </>
            )}

            <div className="event-progress-section">
              <div className="event-progress-label">
                Registration Progress ({registeredCount} / {capacity} registered)
              </div>
              <div className="progress-bar-bg">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <small>{progressPercent}% full</small>
            </div>
          </section>
        ) : (
          <section className="event-register-card">
            <h2 className="section-title">Participants</h2>
            <p className="event-participant-summary">
              {registeredCount} / {capacity} registered ({progressPercent}% full)
            </p>

            {registrations.length === 0 ? (
              <p>No registrations yet.</p>
            ) : (
              <div className="participants-table-wrapper">
                <table className="participants-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Name</th>
                      <th>College</th>
                      <th>Department</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Checked-in</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.map((r, idx) => (
                      <tr key={r.id}>
                        <td>{idx + 1}</td>
                        <td>{r.name}</td>
                        <td>{r.college}</td>
                        <td>{r.department}</td>
                        <td>{r.email}</td>
                        <td>{r.phone}</td>
                        <td>{r.checkedIn ? "✅" : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
