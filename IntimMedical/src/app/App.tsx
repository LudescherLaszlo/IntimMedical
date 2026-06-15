import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router";
import { Navigation } from "./components/Navigation";
import { AboutPage } from "./components/AboutPage";
import { AppointmentPage } from "./components/AppointmentPage";
import { ContactPage } from "./components/ContactPage";
import { AdminLogin } from "./components/AdminLogin";
import { AdminPanel } from "./components/AdminPanel";
import { api } from "./lib/api";

function AdminRoute() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api
      .get<{ authenticated: boolean }>("/auth/me")
      .then((data) => setLoggedIn(data.authenticated))
      .catch(() => setLoggedIn(false))
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAF5F0",
          color: "#8B596B",
          fontFamily: "'Playfair Display', serif",
        }}
      >
        Betöltés...
      </div>
    );
  }

  if (!loggedIn) {
    return <AdminLogin onLogin={() => setLoggedIn(true)} />;
  }
  return <AdminPanel onLogout={() => setLoggedIn(false)} />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/admin"
          element={<AdminRoute />}
        />
        <Route
          path="/*"
          element={
            <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
              <Navigation />
              <main style={{ flex: 1 }}>
                <Routes>
                  <Route path="/" element={<AboutPage />} />
                  <Route path="/idopontfoglalas" element={<AppointmentPage />} />
                  <Route path="/kapcsolat" element={<ContactPage />} />
                </Routes>
              </main>
              <footer
                style={{
                  background: "linear-gradient(135deg, #5E3D4E, #8B596B)",
                  color: "#F2D4DA",
                  textAlign: "center",
                  padding: "1.25rem",
                  fontSize: "0.8rem",
                }}
              >
                <div style={{ marginBottom: "0.3rem", fontFamily: "'Playfair Display', serif", fontSize: "0.9rem", color: "#ffffff" }}>
                  Dr. Ludescher Gabriella – Intim Medical Tréner
                </div>
                <div>Nyíregyháza, Bocskai utca 18-20. · Tel: 06 20 587 2105 · hegedus.urologia@gmail.com</div>
                <div style={{ marginTop: "0.3rem", fontSize: "0.72rem", color: "#C4789A" }}>
                  © {new Date().getFullYear()} Minden jog fenntartva.
                </div>
              </footer>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
