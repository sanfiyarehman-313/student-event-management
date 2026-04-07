// src/App.jsx
import React, { useState, useEffect, useContext } from "react";
import {
  Routes,
  Route,
  Navigate,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import Layout from "./components/Layout.jsx";
import AuthPage from "./components/AuthPage.jsx";
import EventList from "./components/EventList.jsx";
import OrganizerDashboard from "./components/OrganizerDashboard.jsx";
import MyEvents from "./components/MyEvents.jsx";
import EventDetails from "./components/EventDetails.jsx";
import CheckInPage from "./components/CheckInPage.jsx";

import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { logoutUser } from "./services/authService.js";

/* ===================== CONTEXT ===================== */

export const UserContext = React.createContext(null);

/* ===================== HEADER ===================== */

function Header() {
  const { user } = useContext(UserContext);
  const location = useLocation();
  const navigate = useNavigate();

  if (!user) return null;

  const navActive = (path) =>
    location.pathname.startsWith(path) ? "nav-link active" : "nav-link";

  const handleLogout = async () => {
    try {
      await logoutUser(); // sign out from Firebase
      // onAuthStateChanged in <App /> will clear user state
      navigate("/", { replace: true }); // back to login/register
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <header className="app-header">
      <div className="logo-area">
        <span className="logo-icon">📅</span>
        <span className="logo-text">Campus Events</span>
      </div>

      <nav className="nav-links">
        <Link className={navActive("/events")} to="/events">
          Events
        </Link>

        {user.role === "organizer" && (
          <>
            <Link className={navActive("/create")} to="/create">
              Create Event
            </Link>
            <Link className={navActive("/my-events")} to="/my-events">
              My Events
            </Link>
          </>
        )}

        {user.role === "participant" && (
          <Link className={navActive("/my-events")} to="/my-events">
            My Events
          </Link>
        )}
      </nav>

      <div className="user-info">
        <div>
          <div className="user-name">{user.name}</div>
          <div className="user-role">{user.role}</div>
        </div>

        {/* Door-exit style logout button */}
        <button
          className="logout-btn"
          onClick={handleLogout}
          title="Logout"
          aria-label="Logout"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            width="20"
            height="20"
          >
            {/* Arrow → */}
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
            {/* Door | */}
            <path d="M21 3v18" />
          </svg>
        </button>
      </div>
    </header>
  );
}

/* ===================== APP ROOT ===================== */

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        if (currentUser) {
          const userDoc = await getDoc(doc(db, "users", currentUser.uid));
          if (userDoc.exists()) {
            setUser(userDoc.data());
          } else {
            console.warn("User authenticated but no profile found");
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#666",
        }}
      >
        Loading...
      </div>
    );
  }

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <div className="app-root">
        {user && <Header />}

        <Layout>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              {user ? (
                <>
                  <Route path="/events" element={<EventList />} />
                  <Route
                    path="/create"
                    element={
                      user.role === "organizer" ? (
                        <OrganizerDashboard />
                      ) : (
                        <Navigate to="/events" replace />
                      )
                    }
                  />
                  <Route path="/my-events" element={<MyEvents />} />
                  <Route path="/events/:id" element={<EventDetails />} />

                  {/* QR check-in route – used by organizers when they scan */}
                  <Route
                    path="/checkin/:eventId/:regId"
                    element={<CheckInPage />}
                  />

                  <Route path="/" element={<Navigate to="/events" replace />} />
                  <Route path="*" element={<Navigate to="/events" replace />} />
                </>
              ) : (
                <>
                  <Route path="/" element={<AuthPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </>
              )}
            </Routes>
          </AnimatePresence>
        </Layout>
      </div>
    </UserContext.Provider>
  );
}
