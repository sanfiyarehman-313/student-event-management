// src/components/CheckInPage.jsx
import React, { useContext, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

import { UserContext } from "../App.jsx";
import {
  getEventById,
  getRegistrationById,
  markRegistrationCheckedIn,
} from "../services/eventService.js";
// import { sendTicketEmail } from "../services/mailService"; // if you have it

export default function CheckInPage() {
  const { user } = useContext(UserContext);
  const { eventId, regId } = useParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState("loading"); // loading | ok | error
  const [message, setMessage] = useState("");
  const [event, setEvent] = useState(null);
  const [registration, setRegistration] = useState(null);

  useEffect(() => {
    async function runCheckIn() {
      try {
        // 1. Must be logged in as organizer
        if (!user) {
          setStatus("error");
          setMessage("You must be logged in to check in participants.");
          return;
        }
        if (user.role !== "organizer") {
          setStatus("error");
          setMessage("Only organizers can perform check-in.");
          return;
        }

        // 2. Load event + registration
        const ev = await getEventById(eventId);
        if (!ev) {
          setStatus("error");
          setMessage("Event not found.");
          return;
        }
        setEvent(ev);

        const reg = await getRegistrationById(eventId, regId);
        if (!reg) {
          setStatus("error");
          setMessage("Registration not found.");
          return;
        }
        setRegistration(reg);

        // 3. Check that check-in is open (on or after event date)
        // assumes ev.date is "YYYY-MM-DD"
        if (ev.date) {
          const todayStr = new Date().toISOString().slice(0, 10);
          if (ev.date > todayStr) {
            setStatus("error");
            setMessage("Check-in is not open yet for this event.");
            return;
          }
        }

        // 4. If already checked in, just show info
        if (reg.checkedIn) {
          setStatus("ok");
          setMessage(
            `Already checked in at this event for ${reg.name} (${reg.email}).`
          );
          return;
        }

        // 5. Mark as checked-in
        await markRegistrationCheckedIn(eventId, regId);

        // 6. (Optional) send ticket email here
        // await sendTicketEmail({ event: ev, registration: reg });

        setStatus("ok");
        setMessage(
          `Check-in successful for ${reg.name} (${reg.email}).`
        );
      } catch (err) {
        console.error("Check-in error:", err);
        setStatus("error");
        setMessage(err.message || "Something went wrong during check-in.");
      }
    }

    if (eventId && regId) {
      runCheckIn();
    } else {
      setStatus("error");
      setMessage("Invalid QR code link.");
    }
  }, [user, eventId, regId]);

  const goBack = () => {
    navigate("/events");
  };

  return (
    <motion.div
      className="page"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.25 }}
    >
      <section className="hero">
        <div>
          <h1>QR Check-In</h1>
          <p>Scan participant QR codes to confirm their entry.</p>
        </div>
        <button className="secondary-btn" onClick={goBack}>
          ← Back to Events
        </button>
      </section>

      <div className="card" style={{ maxWidth: 640, margin: "0 auto" }}>
        {status === "loading" && <p>Checking registration…</p>}

        {status !== "loading" && (
          <>
            <p
              style={{
                fontWeight: 600,
                marginBottom: 8,
                color: status === "ok" ? "#16a34a" : "#dc2626",
              }}
            >
              {message}
            </p>

            {event && registration && (
              <div style={{ marginTop: 16, fontSize: 14 }}>
                <p>
                  <strong>Event:</strong> {event.title}
                </p>
                <p>
                  <strong>Date:</strong> {event.date} {event.time && `• ${event.time}`}
                </p>
                <p>
                  <strong>Participant:</strong> {registration.name} (
                  {registration.email})
                </p>
                {registration.checkedIn && (
                  <p>
                    <strong>Already checked-in.</strong>
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  );
}
