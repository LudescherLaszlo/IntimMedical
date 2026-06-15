import { useState } from "react";
import { Lock, Flower, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router";
import { api, ApiError } from "../lib/api";

interface Props {
  onLogin: () => void;
}

export function AdminLogin({ onLogin }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/auth/login", { username, password });
      onLogin();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Hibás felhasználónév vagy jelszó.");
      } else {
        setError("Nem sikerült kapcsolódni a szerverhez. Próbálja újra később.");
      }
    } finally {
      setLoading(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "0.7rem 1rem",
    border: "1px solid #EDD8DC",
    borderRadius: "8px",
    fontSize: "0.95rem",
    color: "#3D1822",
    backgroundColor: "#fdfbfc",
    outline: "none",
    fontFamily: "'Lato', sans-serif",
    boxSizing: "border-box",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#FAF5F0",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
      }}
    >
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: "20px",
          padding: "2.5rem",
          width: "100%",
          maxWidth: "400px",
          boxShadow: "0 8px 40px rgba(125,42,74,0.15)",
          border: "1px solid #EDD8DC",
        }}
      >
        <button
          onClick={() => navigate("/")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#8B596B",
            fontSize: "0.85rem",
            marginBottom: "1.5rem",
            padding: 0,
            fontFamily: "'Lato', sans-serif",
          }}
        >
          <ArrowLeft size={16} /> Vissza a főoldalra
        </button>

        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #8B596B, #C9A0B0)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1rem",
            }}
          >
            <Lock size={26} style={{ color: "#ffffff" }} />
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#8B596B", fontSize: "1.5rem", marginBottom: "0.25rem" }}>
            Admin belépés
          </h1>
          <p style={{ color: "#9A5F72", fontSize: "0.85rem" }}>Dr. Ludescher Gabriella – kezelőrendszer</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#8B596B", marginBottom: "0.4rem" }}>
              Felhasználónév
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={inputStyle}
              placeholder="admin"
              autoComplete="username"
              disabled={loading}
            />
          </div>
          <div style={{ marginBottom: "1.5rem" }}>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, color: "#8B596B", marginBottom: "0.4rem" }}>
              Jelszó
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
              placeholder="••••••••"
              autoComplete="current-password"
              disabled={loading}
            />
          </div>

          {error && (
            <div
              style={{
                backgroundColor: "#fde8ec",
                border: "1px solid #f5b8c4",
                borderRadius: "8px",
                padding: "0.6rem 0.9rem",
                color: "#9B2335",
                fontSize: "0.85rem",
                marginBottom: "1rem",
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              backgroundColor: "#8B596B",
              color: "#ffffff",
              border: "none",
              borderRadius: "10px",
              padding: "0.85rem",
              fontSize: "0.95rem",
              fontWeight: 700,
              cursor: loading ? "default" : "pointer",
              opacity: loading ? 0.75 : 1,
              fontFamily: "'Lato', sans-serif",
              transition: "background-color 0.2s",
            }}
            onMouseEnter={(e) => { if (!loading) (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#6A2340"; }}
            onMouseLeave={(e) => { if (!loading) (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#8B596B"; }}
          >
            {loading ? "Bejelentkezés..." : "Bejelentkezés"}
          </button>
        </form>

        <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
          <div className="flex items-center justify-center gap-2" style={{ color: "#C9A0B0" }}>
            <Flower size={14} />
            <span style={{ fontSize: "0.75rem", color: "#9A5F72" }}>Intim Medical Tréning</span>
            <Flower size={14} />
          </div>
        </div>
      </div>
    </div>
  );
}
