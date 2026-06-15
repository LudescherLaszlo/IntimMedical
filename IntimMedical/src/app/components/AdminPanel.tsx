import { useState, useEffect } from "react";
import {
  Appointment,
  loadAppointments,
  deleteAppointment,
  updateAppointment,
  addAppointment,
  DEFAULT_TIMES,
} from "../appointmentStore";
import { api, ApiError } from "../lib/api";
import { LogOut, Plus, Trash2, Edit2, Check, X, ChevronDown, ChevronUp, Calendar } from "lucide-react";

const HU_MONTHS = [
  "Január","Február","Március","Április","Május","Június",
  "Július","Augusztus","Szeptember","Október","November","December",
];

function formatHuDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-");
  return `${y}. ${HU_MONTHS[parseInt(m) - 1]} ${parseInt(d)}.`;
}

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiError ? err.message : fallback;
}

interface Props {
  onLogout: () => void;
}

type SortKey = "date" | "name" | "status";

export function AdminPanel({ onLogout }: Props) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Appointment>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAppt, setNewAppt] = useState<Partial<Appointment>>({ status: "szabad", time: "09:00" });
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortAsc, setSortAsc] = useState(true);
  const [filterStatus, setFilterStatus] = useState<"all" | "foglalt" | "szabad">("all");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => {
    refresh();
  }, []);

  async function refresh() {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await loadAppointments();
      setAppointments(data);
    } catch (err) {
      setLoadError(errorMessage(err, "Nem sikerült betölteni az időpontokat."));
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await api.post("/auth/logout");
    } catch {
      // Even if the request fails, clear the local session so the
      // admin is sent back to the login screen.
    }
    onLogout();
  }

  async function handleDelete(id: string) {
    setActionError(null);
    try {
      await deleteAppointment(id);
      setConfirmDelete(null);
      await refresh();
    } catch (err) {
      setActionError(errorMessage(err, "Nem sikerült törölni az időpontot."));
    }
  }

  function startEdit(appt: Appointment) {
    setEditingId(appt.id);
    setEditForm({ ...appt });
    setShowAddForm(false);
    setActionError(null);
  }

  async function saveEdit() {
    if (!editingId) return;
    setActionError(null);
    try {
      await updateAppointment({ ...editForm, id: editingId });
      setEditingId(null);
      await refresh();
    } catch (err) {
      setActionError(errorMessage(err, "Nem sikerült elmenteni a módosítást."));
    }
  }

  async function handleAdd() {
    if (!newAppt.date || !newAppt.time) return;
    setActionError(null);
    try {
      await addAppointment({
        date: newAppt.date!,
        time: newAppt.time!,
        name: newAppt.name || "",
        phone: newAppt.phone || "",
        email: newAppt.email || "",
        status: (newAppt.status as "foglalt" | "szabad") || "szabad",
        notes: newAppt.notes || undefined,
      });
      setNewAppt({ status: "szabad", time: "09:00" });
      setShowAddForm(false);
      await refresh();
    } catch (err) {
      setActionError(errorMessage(err, "Nem sikerült hozzáadni az időpontot."));
    }
  }

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortAsc((a) => !a);
    else { setSortKey(key); setSortAsc(true); }
  }

  const filtered = appointments
    .filter((a) => filterStatus === "all" || a.status === filterStatus)
    .sort((a, b) => {
      let cmp = 0;
      if (sortKey === "date") cmp = `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`);
      else if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      else if (sortKey === "status") cmp = a.status.localeCompare(b.status);
      return sortAsc ? cmp : -cmp;
    });

  const foglaltCount = appointments.filter((a) => a.status === "foglalt").length;
  const szabadCount = appointments.filter((a) => a.status === "szabad").length;

  const inputStyle: React.CSSProperties = {
    padding: "0.45rem 0.7rem",
    border: "1px solid #EDD8DC",
    borderRadius: "6px",
    fontSize: "0.83rem",
    color: "#3D1822",
    fontFamily: "'Lato', sans-serif",
    backgroundColor: "#fdfbfc",
  };

  function SortIcon({ k }: { k: SortKey }) {
    if (sortKey !== k) return null;
    return sortAsc ? <ChevronUp size={14} style={{ display: "inline" }} /> : <ChevronDown size={14} style={{ display: "inline" }} />;
  }

  return (
    <div style={{ backgroundColor: "#FAF5F0", minHeight: "100vh" }}>
      {/* Admin header */}
      <div style={{ background: "linear-gradient(135deg, #8B596B, #A8758A)", padding: "1rem 1.5rem" }}>
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <div style={{ color: "#EDD8DC", fontSize: "0.75rem", letterSpacing: "0.15em" }}>ADMINISZTRÁCIÓ</div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#ffffff", fontSize: "1.3rem" }}>
              Időpontkezelés
            </h1>
          </div>
          <button
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              backgroundColor: "rgba(255,255,255,0.15)",
              color: "#ffffff",
              border: "1px solid rgba(255,255,255,0.3)",
              borderRadius: "8px",
              padding: "0.5rem 1rem",
              cursor: "pointer",
              fontSize: "0.85rem",
              fontFamily: "'Lato', sans-serif",
            }}
          >
            <LogOut size={16} /> Kilépés
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6" style={{ paddingTop: "1.75rem", paddingBottom: "3rem" }}>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4" style={{ marginBottom: "1.5rem" }}>
          {[
            { label: "Összes időpont", value: appointments.length, color: "#8B596B" },
            { label: "Foglalt", value: foglaltCount, color: "#A8758A" },
            { label: "Szabad", value: szabadCount, color: "#C9A0B0" },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "12px",
                padding: "1rem 1.25rem",
                border: "1px solid #EDD8DC",
                boxShadow: "0 2px 12px rgba(125,42,74,0.06)",
              }}
            >
              <div style={{ fontSize: "1.6rem", fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: "0.78rem", color: "#9A5F72", marginTop: "3px" }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Error banners */}
        {loadError && (
          <div
            style={{
              backgroundColor: "#fde8ec",
              border: "1px solid #f5b8c4",
              borderRadius: "8px",
              padding: "0.75rem 1rem",
              color: "#9B2335",
              fontSize: "0.85rem",
              marginBottom: "1rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
            }}
          >
            <span>{loadError}</span>
            <button
              onClick={refresh}
              style={{ background: "#9B2335", color: "#fff", border: "none", borderRadius: "6px", padding: "0.35rem 0.9rem", cursor: "pointer", fontSize: "0.8rem", flexShrink: 0 }}
            >
              Újratöltés
            </button>
          </div>
        )}
        {actionError && (
          <div
            style={{
              backgroundColor: "#fde8ec",
              border: "1px solid #f5b8c4",
              borderRadius: "8px",
              padding: "0.75rem 1rem",
              color: "#9B2335",
              fontSize: "0.85rem",
              marginBottom: "1rem",
            }}
          >
            {actionError}
          </div>
        )}

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3" style={{ marginBottom: "1rem" }}>
          <div className="flex items-center gap-2">
            <span style={{ fontSize: "0.8rem", color: "#9A5F72" }}>Szűrés:</span>
            {(["all", "foglalt", "szabad"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilterStatus(f)}
                style={{
                  padding: "0.3rem 0.85rem",
                  borderRadius: "6px",
                  border: "1px solid",
                  borderColor: filterStatus === f ? "#8B596B" : "#EDD8DC",
                  backgroundColor: filterStatus === f ? "#8B596B" : "#ffffff",
                  color: filterStatus === f ? "#ffffff" : "#8B596B",
                  fontSize: "0.8rem",
                  cursor: "pointer",
                  fontFamily: "'Lato', sans-serif",
                }}
              >
                {f === "all" ? "Összes" : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <button
            onClick={() => { setShowAddForm(!showAddForm); setEditingId(null); }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              backgroundColor: "#8B596B",
              color: "#ffffff",
              border: "none",
              borderRadius: "8px",
              padding: "0.5rem 1.1rem",
              cursor: "pointer",
              fontSize: "0.85rem",
              fontFamily: "'Lato', sans-serif",
            }}
          >
            <Plus size={16} /> Új időpont
          </button>
        </div>

        {/* Add form */}
        {showAddForm && (
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "12px",
              padding: "1.5rem",
              marginBottom: "1rem",
              border: "2px solid #EDD8DC",
              boxShadow: "0 4px 16px rgba(125,42,74,0.1)",
            }}
          >
            <h3 style={{ fontFamily: "'Playfair Display', serif", color: "#8B596B", marginBottom: "1rem", fontSize: "1rem" }}>
              Új időpont hozzáadása
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "#8B596B", fontWeight: 600, marginBottom: "3px" }}>Dátum</label>
                <input type="date" value={newAppt.date || ""} onChange={(e) => setNewAppt({ ...newAppt, date: e.target.value })} style={inputStyle} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "#8B596B", fontWeight: 600, marginBottom: "3px" }}>Időpont</label>
                <select value={newAppt.time || ""} onChange={(e) => setNewAppt({ ...newAppt, time: e.target.value })} style={inputStyle}>
                  {DEFAULT_TIMES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.75rem", color: "#8B596B", fontWeight: 600, marginBottom: "3px" }}>Státusz</label>
                <select value={newAppt.status || "szabad"} onChange={(e) => setNewAppt({ ...newAppt, status: e.target.value as "foglalt" | "szabad", name: "", phone: "", email: "" })} style={inputStyle}>
                  <option value="szabad">Szabad</option>
                  <option value="foglalt">Foglalt</option>
                </select>
              </div>
            </div>

            {newAppt.status === "foglalt" && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3" style={{ marginTop: "0.75rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.75rem", color: "#8B596B", fontWeight: 600, marginBottom: "3px" }}>Név</label>
                  <input type="text" value={newAppt.name || ""} onChange={(e) => setNewAppt({ ...newAppt, name: e.target.value })} style={inputStyle} placeholder="Páciens neve" />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.75rem", color: "#8B596B", fontWeight: 600, marginBottom: "3px" }}>Telefon</label>
                  <input type="text" value={newAppt.phone || ""} onChange={(e) => setNewAppt({ ...newAppt, phone: e.target.value })} style={inputStyle} placeholder="+36 20 ..." />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.75rem", color: "#8B596B", fontWeight: 600, marginBottom: "3px" }}>E-mail</label>
                  <input type="email" value={newAppt.email || ""} onChange={(e) => setNewAppt({ ...newAppt, email: e.target.value })} style={inputStyle} placeholder="email@..." />
                </div>
              </div>
            )}

            <div style={{ marginTop: "0.75rem" }}>
              <label style={{ display: "block", fontSize: "0.75rem", color: "#8B596B", fontWeight: 600, marginBottom: "3px" }}>Megjegyzés</label>
              <input type="text" value={newAppt.notes || ""} onChange={(e) => setNewAppt({ ...newAppt, notes: e.target.value })} style={{ ...inputStyle, width: "100%" }} placeholder="Opcionális megjegyzés" />
            </div>
            <div className="flex gap-2" style={{ marginTop: "1rem" }}>
              <button
                onClick={handleAdd}
                style={{ backgroundColor: "#8B596B", color: "#fff", border: "none", borderRadius: "7px", padding: "0.5rem 1.25rem", cursor: "pointer", fontSize: "0.85rem", fontFamily: "'Lato', sans-serif" }}
              >
                Mentés
              </button>
              <button
                onClick={() => setShowAddForm(false)}
                style={{ backgroundColor: "#EDD8DC", color: "#8B596B", border: "none", borderRadius: "7px", padding: "0.5rem 1rem", cursor: "pointer", fontSize: "0.85rem", fontFamily: "'Lato', sans-serif" }}
              >
                Mégsem
              </button>
            </div>
          </div>
        )}

        {/* Table */}
        <div
          style={{
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            border: "1px solid #EDD8DC",
            boxShadow: "0 4px 20px rgba(125,42,74,0.07)",
            overflow: "hidden",
          }}
        >
          {/* Table header */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1.8fr 1fr 1.5fr 1fr 1fr 1fr auto",
              gap: "0.5rem",
              padding: "0.75rem 1rem",
              backgroundColor: "#FDF0F3",
              borderBottom: "1px solid #EDD8DC",
              fontSize: "0.78rem",
              fontWeight: 700,
              color: "#8B596B",
            }}
          >
            {[
              { k: "date" as SortKey, label: "Dátum / Idő" },
              null,
              { k: "name" as SortKey, label: "Páciens neve" },
              { k: null, label: "Telefon" },
              { k: null, label: "E-mail" },
              { k: "status" as SortKey, label: "Státusz" },
              { k: null, label: "" },
            ].map((col, i) =>
              col === null ? <div key={i} /> :
              col.k ? (
                <button
                  key={i}
                  onClick={() => toggleSort(col.k!)}
                  style={{ background: "none", border: "none", cursor: "pointer", color: "#8B596B", fontWeight: 700, fontSize: "0.78rem", textAlign: "left", padding: 0, fontFamily: "'Lato', sans-serif" }}
                >
                  {col.label} <SortIcon k={col.k} />
                </button>
              ) : (
                <div key={i}>{col.label}</div>
              )
            )}
          </div>

          {loading ? (
            <div style={{ padding: "3rem", textAlign: "center", color: "#9A5F72" }}>
              <p style={{ fontFamily: "'Playfair Display', serif" }}>Betöltés...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: "3rem", textAlign: "center", color: "#9A5F72" }}>
              <Calendar size={32} style={{ margin: "0 auto 0.75rem", color: "#C9A0B0" }} />
              <p style={{ fontFamily: "'Playfair Display', serif" }}>Nincs megjeleníthető időpont.</p>
            </div>
          ) : (
            filtered.map((appt) => {
              const isEditing = editingId === appt.id;
              return (
                <div
                  key={appt.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1.8fr 1fr 1.5fr 1fr 1fr 1fr auto",
                    gap: "0.5rem",
                    padding: "0.75rem 1rem",
                    borderBottom: "1px solid #fdf0f3",
                    alignItems: "center",
                    fontSize: "0.82rem",
                    backgroundColor: isEditing ? "#fdf5f7" : appt.status === "foglalt" ? "#ffffff" : "#fafefa",
                  }}
                >
                  {isEditing ? (
                    <>
                      <input type="date" value={editForm.date || ""} onChange={(e) => setEditForm({ ...editForm, date: e.target.value })} style={inputStyle} />
                      <select value={editForm.time || ""} onChange={(e) => setEditForm({ ...editForm, time: e.target.value })} style={inputStyle}>
                        {DEFAULT_TIMES.map((t) => <option key={t} value={t}>{t}</option>)}
                      </select>
                      <input type="text" value={editForm.name || ""} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} style={inputStyle} placeholder="Név" />
                      <input type="text" value={editForm.phone || ""} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} style={inputStyle} placeholder="Telefon" />
                      <input type="email" value={editForm.email || ""} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} style={inputStyle} placeholder="E-mail" />
                      <select value={editForm.status || "szabad"} onChange={(e) => setEditForm({ ...editForm, status: e.target.value as "foglalt" | "szabad" })} style={inputStyle}>
                        <option value="szabad">Szabad</option>
                        <option value="foglalt">Foglalt</option>
                      </select>
                      <div className="flex gap-1">
                        <button onClick={saveEdit} style={{ background: "#8B596B", color: "#fff", border: "none", borderRadius: "6px", padding: "4px 8px", cursor: "pointer" }}>
                          <Check size={14} />
                        </button>
                        <button onClick={() => setEditingId(null)} style={{ background: "#EDD8DC", color: "#8B596B", border: "none", borderRadius: "6px", padding: "4px 8px", cursor: "pointer" }}>
                          <X size={14} />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <div style={{ fontWeight: 600, color: "#3D1822" }}>{formatHuDate(appt.date)}</div>
                        {appt.notes && <div style={{ fontSize: "0.72rem", color: "#9A5F72", marginTop: "1px" }}>{appt.notes}</div>}
                      </div>
                      <div style={{ fontWeight: 600, color: "#8B596B" }}>{appt.time}</div>
                      <div style={{ color: appt.name ? "#3D1822" : "#C9A0B0" }}>{appt.name || "–"}</div>
                      <div style={{ color: appt.phone ? "#3D1822" : "#C9A0B0", fontSize: "0.8rem" }}>{appt.phone || "–"}</div>
                      <div style={{ color: appt.email ? "#3D1822" : "#C9A0B0", fontSize: "0.78rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{appt.email || "–"}</div>
                      <div>
                        <span
                          style={{
                            display: "inline-block",
                            padding: "2px 10px",
                            borderRadius: "20px",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            backgroundColor: appt.status === "foglalt" ? "#EDD8DC" : "#D8F0E4",
                            color: appt.status === "foglalt" ? "#8B596B" : "#2A6845",
                          }}
                        >
                          {appt.status === "foglalt" ? "Foglalt" : "Szabad"}
                        </span>
                      </div>
                      <div className="flex gap-1">
                        <button
                          onClick={() => startEdit(appt)}
                          style={{ background: "#EDD8DC", color: "#8B596B", border: "none", borderRadius: "6px", padding: "5px 8px", cursor: "pointer" }}
                          title="Szerkesztés"
                        >
                          <Edit2 size={14} />
                        </button>
                        {confirmDelete === appt.id ? (
                          <>
                            <button
                              onClick={() => handleDelete(appt.id)}
                              style={{ background: "#d4183d", color: "#fff", border: "none", borderRadius: "6px", padding: "5px 8px", cursor: "pointer", fontSize: "0.7rem" }}
                            >
                              Töröl
                            </button>
                            <button
                              onClick={() => setConfirmDelete(null)}
                              style={{ background: "#eee", color: "#555", border: "none", borderRadius: "6px", padding: "5px 8px", cursor: "pointer" }}
                            >
                              <X size={13} />
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => setConfirmDelete(appt.id)}
                            style={{ background: "#fde8ec", color: "#d4183d", border: "none", borderRadius: "6px", padding: "5px 8px", cursor: "pointer" }}
                            title="Törlés"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>

        <p style={{ fontSize: "0.75rem", color: "#9A5F72", marginTop: "0.75rem", textAlign: "right" }}>
          {filtered.length} / {appointments.length} időpont megjelenítve
        </p>
      </div>
    </div>
  );
}
