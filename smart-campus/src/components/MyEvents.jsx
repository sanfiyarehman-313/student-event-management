// src/components/MyEvents.jsx
import React, { useContext, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { UserContext } from "../App.jsx";
import {
  getEventsByOrganizer,
  getEventsByParticipant,
} from "../services/eventService.js";

function toEventDateTime(dateStr, timeStr) {
  if (!dateStr) return null;
  const safeTime = timeStr && timeStr.trim() ? timeStr : "00:00";
  const dt = new Date(`${dateStr}T${safeTime}:00`);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

function getEventStatus(event) {
  const dt = toEventDateTime(event?.date, event?.time);
  if (!dt) return { label: "Upcoming", key: "upcoming" };

  const now = Date.now();
  const start = dt.getTime();

  // Optional: if you store endDate/endTime later, you can make "Completed" accurate.
  // For now: mark Completed when it is 1 day past start.
  const oneDay = 24 * 60 * 60 * 1000;

  if (now >= start + oneDay) return { label: "Completed", key: "completed" };
  if (now >= start) return { label: "Started", key: "started" };
  return { label: "Upcoming", key: "upcoming" };
}

export default function MyEvents() {
  const { user } = useContext(UserContext);

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const email = user?.email || "";
  const role = (user?.role || "").toLowerCase();
  const isOrganizer = role === "organizer";

  useEffect(() => {
    let alive = true;

    async function load() {
      if (!email) {
        if (!alive) return;
        setEvents([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const data = isOrganizer
          ? await getEventsByOrganizer(email)
          : await getEventsByParticipant(email);

        if (!alive) return;
        setEvents(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error loading my events:", err);
        if (!alive) return;
        setEvents([]);
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    }

    load();
    return () => {
      alive = false;
    };
  }, [email, isOrganizer]);

  // Sort nearest first (date+time)
  const sortedEvents = useMemo(() => {
    const list = [...events];

    list.sort((a, b) => {
      const da = toEventDateTime(a.date, a.time)?.getTime() ?? Number.MAX_SAFE_INTEGER;
      const db = toEventDateTime(b.date, b.time)?.getTime() ?? Number.MAX_SAFE_INTEGER;
      return da - db;
    });

    return list;
  }, [events]);

  return (
    <div className="page">
      <section className="hero">
        <div>
          <h1>{isOrganizer ? "My Created Events" : "My Events"}</h1>
          <p>
            {isOrganizer
              ? "Manage and track your organized events"
              : "View the events you’ve registered for"}
          </p>
        </div>

        {isOrganizer && (
          <Link to="/create" className="primary-btn">
            + Create Event
          </Link>
        )}
      </section>

      <div className="my-events-content">
        {loading ? (
          <p>Loading…</p>
        ) : sortedEvents.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📅</div>
            <h3>
              {isOrganizer
                ? "No events created yet"
                : "You haven’t registered for any events yet"}
            </h3>
            <p>
              {isOrganizer
                ? "Start creating events to see them here."
                : "Browse upcoming events and register for the ones you like."}
            </p>
            <Link to="/events" className="primary-btn">
              {isOrganizer ? "Create Your First Event" : "Browse Events"}
            </Link>
          </div>
        ) : (
          <div className="event-grid">
            {sortedEvents.map((event) => {
              const status = getEventStatus(event);

              return (
                <Link
                  key={event.id}
                  to={`/events/${event.id}`}
                  className="event-card"
                >
                  {event.imageUrl ? (
                    <div className="event-image-wrapper">
                      <img
                        src={event.imageUrl}
                        alt={event.title || "Event"}
                        className="event-image"
                        loading="lazy"
                      />

                      {/* Category badge */}
                      {event.category && (
                        <span className="event-tag top-right">
                          {event.category}
                        </span>
                      )}

                      {/* Status badge */}
                      <span className={`event-tag status-badge ${status.key}`}>
                        {status.label}
                      </span>
                    </div>
                  ) : (
                    <div className="event-image-placeholder">
                      {event.category && (
                        <span className="event-tag top-right">
                          {event.category}
                        </span>
                      )}
                      <span className={`event-tag status-badge ${status.key}`}>
                        {status.label}
                      </span>
                      <span className="event-placeholder-icon">📅</span>
                    </div>
                  )}

                  <div className="event-body">
                    <h3>{event.title || "Untitled event"}</h3>

                    <p className="event-meta">
                      {event.date || "Date TBA"} • {event.time || "Time TBA"}
                    </p>

                    <p className="event-venue">{event.venue || "Venue TBA"}</p>

                    {event.capacity ? (
                      <p className="event-capacity">
                        {event.registeredCount || 0} / {event.capacity} registered
                      </p>
                    ) : null}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
