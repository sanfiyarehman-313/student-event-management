// src/components/EventList.jsx
import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import {
  getEvents,
  getEventsByOrganizer,
} from "../services/eventService.js";
import { UserContext } from "../App.jsx";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORIES = [
  "All",
  "Technology",
  "Cultural",
  "Career",
  "Sports",
  "Academic",
  "Workshop",
  "Other",
];

const MotionLink = motion.create(Link);

export default function EventList() {
  const { user } = useContext(UserContext);

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const role = (user?.role || "").toLowerCase();
  const isOrganizer = role === "organizer";

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        let data;

        if (user && isOrganizer && user.email) {
          // Organizer sees only their own events
          data = await getEventsByOrganizer(user.email);
        } else {
          // Participant (or no user) sees all events
          data = await getEvents();
        }

        setEvents(data);
      } catch (err) {
        console.error("Error loading events:", err);
        setEvents([]);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [user?.email, role, isOrganizer]);

  // ---- filtering for search & category ----
  const filtered = events.filter((ev) => {
    const q = search.toLowerCase().trim();

    const matchesSearch =
      !q ||
      ev.title?.toLowerCase().includes(q) ||
      ev.description?.toLowerCase().includes(q) ||
      ev.venue?.toLowerCase().includes(q);

    const matchesCategory =
      categoryFilter === "All" || ev.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  // ---- simple stats (based on visible events) ----
  const totalEvents = filtered.length;
  const totalRegistrations = filtered.reduce(
    (sum, ev) => sum + (Number(ev.registeredCount) || 0),
    0
  );
  const todayISO = new Date().toISOString().slice(0, 10);
  const upcomingEvents = filtered.filter((ev) => ev.date >= todayISO).length;

  return (
    <motion.div
      className="page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Hero header */}
      <section className="hero hero--events">
        <div className="hero-left">
          <h1 className="hero-title">Upcoming Events</h1>
          <p className="hero-subtitle">
            Discover and register for exciting campus events
          </p>
        </div>

        <div className="hero-right">
          {isOrganizer && (
            <MotionLink
              to="/create"
              className="primary-btn"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
            >
              + Create Event
            </MotionLink>
          )}
        </div>
      </section>

      {/* Stats row */}
      <motion.div
        className="event-stats-row"
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
      >
        <div className="event-stat-card">
          <span className="event-stat-label">Total Events</span>
          <span className="event-stat-value">{totalEvents}</span>
        </div>
        <div className="event-stat-card">
          <span className="event-stat-label">Total Registrations</span>
          <span className="event-stat-value">{totalRegistrations}</span>
        </div>
        <div className="event-stat-card">
          <span className="event-stat-label">Upcoming Events</span>
          <span className="event-stat-value">{upcomingEvents}</span>
        </div>
      </motion.div>

      {/* Search + category filter */}
      <div className="event-filters">
        <div className="filter-left">
          <input
            className="search-input"
            placeholder="Search by title, venue, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-right">
          <select
            className="category-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === "All" ? "All categories" : c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Event cards */}
      {loading ? (
        <p>Loading events...</p>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📅</div>
          <h3>No events found</h3>
          <p>
            {isOrganizer
              ? "You haven’t created any events yet."
              : "Try a different search or category."}
          </p>
          {isOrganizer && (
            <Link to="/create" className="primary-btn">
              + Create Your First Event
            </Link>
          )}
        </div>
      ) : (
        <motion.div
          className="event-grid"
          layout
        >
          <AnimatePresence>
            {filtered.map((event) => (
              <MotionLink
                layout
                key={event.id}
                to={`/events/${event.id}`}
                className="event-card"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                whileHover={{
                  y: -6,
                  boxShadow:
                    "0 18px 40px rgba(15, 23, 42, 0.12)",
                }}
                transition={{ duration: 0.18 }}
              >
                {event.imageUrl ? (
                  <div className="event-image-wrapper">
                    <img
                      src={event.imageUrl}
                      alt={event.title}
                      className="event-image"
                    />
                    {event.category && (
                      <span className="event-tag top-right">
                        {event.category}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="event-image-placeholder">
                    {event.category && (
                      <span className="event-tag top-right">
                        {event.category}
                      </span>
                    )}
                    <span className="event-placeholder-icon">📅</span>
                  </div>
                )}

                <div className="event-body">
                  <h3 className="event-title">{event.title}</h3>
                  <p className="event-meta">
                    {event.date} • {event.time || "Time TBA"}
                  </p>
                  <p className="event-venue">{event.venue}</p>
                  {event.capacity && (
                    <p className="event-capacity">
                      {event.registeredCount || 0} / {event.capacity} registered
                    </p>
                  )}
                </div>
              </MotionLink>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </motion.div>
  );
}
