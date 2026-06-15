import { useState } from "react";
import { NavLink, useNavigate } from "react-router";
import { Menu, X, Flower } from "lucide-react";

export function Navigation() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const links = [
    { to: "/", label: "Bemutatkozás" },
    { to: "/idopontfoglalas", label: "Időpontfoglalás" },
    { to: "/kapcsolat", label: "Kapcsolat" },
  ];

  return (
    <nav style={{ backgroundColor: "#8B596B" }} className="sticky top-0 z-50 shadow-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 cursor-pointer"
          >
            <Flower size={22} style={{ color: "#EDD8DC" }} />
            <div className="text-left">
              <div
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: "#ffffff",
                  fontSize: "1rem",
                  fontWeight: 600,
                  lineHeight: 1.1,
                }}
              >
                Dr. Ludescher Gabriella
              </div>
              <div style={{ color: "#EDD8DC", fontSize: "0.7rem", letterSpacing: "0.05em" }}>
                Intim Medical Tréner
              </div>
            </div>
          </button>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                style={({ isActive }) => ({
                  fontFamily: "'Lato', sans-serif",
                  color: isActive ? "#ffffff" : "#EDD8DC",
                  backgroundColor: isActive ? "rgba(255,255,255,0.15)" : "transparent",
                  padding: "0.4rem 1rem",
                  borderRadius: "4px",
                  fontSize: "0.9rem",
                  letterSpacing: "0.03em",
                  textDecoration: "none",
                  transition: "all 0.2s",
                })}
                onMouseEnter={(e) => {
                  const el = e.currentTarget;
                  if (!el.getAttribute("aria-current")) {
                    el.style.backgroundColor = "rgba(255,255,255,0.1)";
                    el.style.color = "#ffffff";
                  }
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget;
                  if (!el.getAttribute("aria-current")) {
                    el.style.backgroundColor = "transparent";
                    el.style.color = "#EDD8DC";
                  }
                }}
              >
                {l.label}
              </NavLink>
            ))}
            <button
              onClick={() => navigate("/admin")}
              style={{
                fontFamily: "'Lato', sans-serif",
                color: "#8B596B",
                backgroundColor: "#EDD8DC",
                border: "none",
                padding: "0.4rem 1rem",
                borderRadius: "4px",
                fontSize: "0.85rem",
                cursor: "pointer",
                marginLeft: "0.5rem",
                letterSpacing: "0.03em",
                transition: "background-color 0.2s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#e8b8c8";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#EDD8DC";
              }}
            >
              Admin
            </button>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden"
            style={{ color: "#EDD8DC" }}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div style={{ backgroundColor: "#7A4F62", borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <div className="flex flex-col px-4 py-2">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                onClick={() => setOpen(false)}
                style={({ isActive }) => ({
                  fontFamily: "'Lato', sans-serif",
                  color: isActive ? "#ffffff" : "#EDD8DC",
                  padding: "0.75rem 0.5rem",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                  textDecoration: "none",
                  fontSize: "0.95rem",
                })}
              >
                {l.label}
              </NavLink>
            ))}
            <button
              onClick={() => { navigate("/admin"); setOpen(false); }}
              style={{
                fontFamily: "'Lato', sans-serif",
                color: "#8B596B",
                backgroundColor: "#EDD8DC",
                border: "none",
                padding: "0.6rem",
                borderRadius: "4px",
                fontSize: "0.9rem",
                cursor: "pointer",
                margin: "0.75rem 0",
              }}
            >
              Admin bejelentkezés
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
