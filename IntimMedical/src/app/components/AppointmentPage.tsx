import { useState, useEffect } from "react";
import { bookAppointment, getAvailableTimesForDate } from "../appointmentStore";
import { ApiError } from "../lib/api";
import { ChevronLeft, ChevronRight, Clock, CheckCircle } from "lucide-react";

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1; // Mon=0 ... Sun=6
}

const HU_MONTHS = [
  "Január","Február","Március","Április","Május","Június",
  "Július","Augusztus","Szeptember","Október","November","December",
];

const HU_DAYS_SHORT = ["H","K","Sze","Cs","P","Szo","V"];

type Step = "calendar" | "time" | "form" | "confirm";

export function AppointmentPage() {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState<Step>("calendar");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [loadingTimes, setLoadingTimes] = useState(false);
  const [timesError, setTimesError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  }
  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  }

  function formatDate(year: number, month: number, day: number): string {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  function isPast(day: number): boolean {
    return formatDate(viewYear, viewMonth, day) < todayStr;
  }

  function selectDay(day: number) {
    const d = formatDate(viewYear, viewMonth, day);
    if (d < todayStr) return;
    const dow = new Date(viewYear, viewMonth, day).getDay();
    if (dow === 0) return; // Sunday closed
    setSelectedDate(d);
    setSelectedTime(null);
    setStep("time");
  }

  async function loadTimes(date: string) {
    setLoadingTimes(true);
    setTimesError(null);
    try {
      const times = await getAvailableTimesForDate(date);
      setAvailableTimes(times);
    } catch (err) {
      setAvailableTimes([]);
      setTimesError(
        err instanceof ApiError ? err.message : "Nem sikerült betölteni a szabad időpontokat."
      );
    } finally {
      setLoadingTimes(false);
    }
  }

  useEffect(() => {
    if (selectedDate) {
      loadTimes(selectedDate);
    } else {
      setAvailableTimes([]);
      setTimesError(null);
    }
  }, [selectedDate]);

  function pickTime(t: string) {
    setSelectedTime(t);
    setSubmitError(null);
    setStep("form");
  }

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "A név megadása kötelező.";
    if (!phone.trim()) e.phone = "A telefonszám megadása kötelező.";
    if (!email.trim() || !email.includes("@")) e.email = "Érvényes e-mail cím szükséges.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit() {
    if (!validate()) return;
    if (!selectedDate || !selectedTime) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      await bookAppointment({
        date: selectedDate,
        time: selectedTime,
        name,
        phone,
        email,
      });
      setSubmitted(true);
      setStep("confirm");
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setSubmitError("Sajnáljuk, ezt az időpontot épp most foglalták le. Kérjük válasszon másik időpontot.");
        setSelectedTime(null);
        setStep("time");
        loadTimes(selectedDate);
      } else {
        setSubmitError("Hiba történt a foglalás során. Kérjük, próbálja újra később.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setSelectedDate(null);
    setSelectedTime(null);
    setName("");
    setPhone("");
    setEmail("");
    setErrors({});
    setSubmitted(false);
    setSubmitError(null);
    setStep("calendar");
  }

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "0.65rem 0.9rem",
    border: "1px solid #EDD8DC",
    borderRadius: "8px",
    fontSize: "0.9rem",
    color: "#3D1822",
    backgroundColor: "#fdfbfc",
    outline: "none",
    fontFamily: "'Lato', sans-serif",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "0.85rem",
    fontWeight: 600,
    color: "#8B596B",
    marginBottom: "0.4rem",
    fontFamily: "'Lato', sans-serif",
  };

  const errorStyle: React.CSSProperties = {
    color: "#d4183d",
    fontSize: "0.78rem",
    marginTop: "0.25rem",
  };

  function formatHuDate(dateStr: string): string {
    const [y, m, d] = dateStr.split("-");
    return `${y}. ${HU_MONTHS[parseInt(m) - 1]} ${parseInt(d)}.`;
  }

  return (
    <div style={{ backgroundColor: "#FAF5F0", minHeight: "100vh" }}>
      {/* Header */}
      <div
        style={{
          background: "linear-gradient(135deg, #8B596B 0%, #A8758A 100%)",
          padding: "2.5rem 1.5rem",
          textAlign: "center",
        }}
      >
        <div style={{ color: "#EDD8DC", fontSize: "0.78rem", letterSpacing: "0.2em", marginBottom: "0.5rem" }}>
          ONLINE FOGLALÁS
        </div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#ffffff", fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>
          Időpontfoglalás
        </h1>
        <p style={{ color: "#EDD8DC", marginTop: "0.5rem", fontSize: "0.9rem" }}>
          Válasszon szabad időpontot az alábbi naptárból
        </p>
      </div>

      {/* Steps indicator */}
      <div style={{ backgroundColor: "#ffffff", borderBottom: "1px solid #EDD8DC" }}>
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-2 justify-center">
          {[
            { key: "calendar", label: "Nap kiválasztása" },
            { key: "time", label: "Időpont" },
            { key: "form", label: "Adatok" },
            { key: "confirm", label: "Megerősítés" },
          ].map((s, i) => {
            const steps: Step[] = ["calendar", "time", "form", "confirm"];
            const currentIdx = steps.indexOf(step);
            const sIdx = steps.indexOf(s.key as Step);
            const active = s.key === step;
            const done = sIdx < currentIdx;
            return (
              <div key={s.key} className="flex items-center">
                {i > 0 && (
                  <div style={{ width: "24px", height: "1px", backgroundColor: done ? "#8B596B" : "#E8D0D8", margin: "0 4px" }} />
                )}
                <div className="flex flex-col items-center gap-0.5">
                  <div
                    style={{
                      width: "24px",
                      height: "24px",
                      borderRadius: "50%",
                      backgroundColor: active ? "#8B596B" : done ? "#C9A0B0" : "#EDD8DC",
                      color: active || done ? "#ffffff" : "#C9A0B0",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.75rem",
                      fontWeight: 700,
                    }}
                  >
                    {done ? "✓" : i + 1}
                  </div>
                  <span style={{ fontSize: "0.65rem", color: active ? "#8B596B" : "#9A5F72", display: "none" }} className="sm:block">
                    {s.label}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4" style={{ paddingTop: "2rem", paddingBottom: "4rem" }}>

        {/* STEP 1: Calendar */}
        {step === "calendar" && (
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "1.75rem",
              boxShadow: "0 4px 24px rgba(125,42,74,0.1)",
              border: "1px solid #EDD8DC",
            }}
          >
            <div className="flex items-center justify-between" style={{ marginBottom: "1.25rem" }}>
              <button
                onClick={prevMonth}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#8B596B", padding: "4px" }}
              >
                <ChevronLeft size={20} />
              </button>
              <h2
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: "#8B596B",
                  fontSize: "1.2rem",
                }}
              >
                {HU_MONTHS[viewMonth]} {viewYear}
              </h2>
              <button
                onClick={nextMonth}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#8B596B", padding: "4px" }}
              >
                <ChevronRight size={20} />
              </button>
            </div>

            {/* Day headers */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, 1fr)",
                gap: "4px",
                marginBottom: "6px",
              }}
            >
              {HU_DAYS_SHORT.map((d) => (
                <div
                  key={d}
                  style={{
                    textAlign: "center",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    color: "#C9A0B0",
                    padding: "4px 0",
                  }}
                >
                  {d}
                </div>
              ))}
            </div>

            {/* Days grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "4px" }}>
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                const dateStr = formatDate(viewYear, viewMonth, day);
                const past = isPast(day);
                const isSunday = new Date(viewYear, viewMonth, day).getDay() === 0;
                const isToday = dateStr === todayStr;
                const disabled = past || isSunday;
                return (
                  <button
                    key={day}
                    onClick={() => !disabled && selectDay(day)}
                    style={{
                      padding: "0.5rem",
                      borderRadius: "8px",
                      border: isToday ? "2px solid #8B596B" : "1px solid transparent",
                      backgroundColor: disabled ? "#faf5f0" : "#fff",
                      color: disabled ? "#d4aab8" : isToday ? "#8B596B" : "#3D1822",
                      cursor: disabled ? "not-allowed" : "pointer",
                      fontWeight: isToday ? 700 : 400,
                      fontSize: "0.9rem",
                      transition: "all 0.15s",
                    }}
                    onMouseEnter={(e) => {
                      if (!disabled) {
                        (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#EDD8DC";
                        (e.currentTarget as HTMLButtonElement).style.color = "#8B596B";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!disabled) {
                        (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#fff";
                        (e.currentTarget as HTMLButtonElement).style.color = isToday ? "#8B596B" : "#3D1822";
                      }
                    }}
                    disabled={disabled}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            <p style={{ marginTop: "1rem", fontSize: "0.78rem", color: "#9A5F72", textAlign: "center" }}>
              Vasárnap nincs rendelés. A szürke napok már elmúltak.
            </p>
          </div>
        )}

        {/* STEP 2: Time slots */}
        {step === "time" && selectedDate && (
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "1.75rem",
              boxShadow: "0 4px 24px rgba(125,42,74,0.1)",
              border: "1px solid #EDD8DC",
            }}
          >
            <button
              onClick={() => setStep("calendar")}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#9A5F72", fontSize: "0.85rem", marginBottom: "1rem", padding: 0, display: "flex", alignItems: "center", gap: "4px" }}
            >
              <ChevronLeft size={16} /> Vissza
            </button>
            <h2 style={{ fontFamily: "'Playfair Display', serif", color: "#8B596B", fontSize: "1.3rem", marginBottom: "0.25rem" }}>
              {formatHuDate(selectedDate)}
            </h2>
            <p style={{ color: "#9A5F72", fontSize: "0.85rem", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "6px" }}>
              <Clock size={14} /> Válasszon szabad időpontot
            </p>

            {submitError && (
              <div
                style={{
                  backgroundColor: "#fde8ec",
                  border: "1px solid #f5b8c4",
                  borderRadius: "10px",
                  padding: "0.75rem 1rem",
                  color: "#9B2335",
                  fontSize: "0.85rem",
                  marginBottom: "1.25rem",
                }}
              >
                {submitError}
              </div>
            )}

            {loadingTimes ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "2rem",
                  backgroundColor: "#fdf5f7",
                  borderRadius: "12px",
                  color: "#9A5F72",
                }}
              >
                <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.05rem" }}>
                  Szabad időpontok betöltése...
                </p>
              </div>
            ) : timesError ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "2rem",
                  backgroundColor: "#fdf5f7",
                  borderRadius: "12px",
                  color: "#9B2335",
                }}
              >
                <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.05rem", marginBottom: "1rem" }}>
                  {timesError}
                </p>
                <button
                  onClick={() => loadTimes(selectedDate)}
                  style={{
                    backgroundColor: "#8B596B",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "0.6rem 1.5rem",
                    cursor: "pointer",
                    fontSize: "0.9rem",
                    fontFamily: "'Lato', sans-serif",
                  }}
                >
                  Újra próbálom
                </button>
              </div>
            ) : availableTimes.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "2rem",
                  backgroundColor: "#fdf5f7",
                  borderRadius: "12px",
                  color: "#9A5F72",
                }}
              >
                <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", marginBottom: "0.5rem" }}>
                  Erre a napra nincs szabad időpont.
                </p>
                <p style={{ fontSize: "0.85rem" }}>Kérjük válasszon másik napot.</p>
                <button
                  onClick={() => setStep("calendar")}
                  style={{
                    marginTop: "1rem",
                    backgroundColor: "#8B596B",
                    color: "#fff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "0.6rem 1.5rem",
                    cursor: "pointer",
                    fontSize: "0.9rem",
                  }}
                >
                  Másik nap
                </button>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: "10px" }}>
                {availableTimes.map((t) => (
                  <button
                    key={t}
                    onClick={() => pickTime(t)}
                    style={{
                      padding: "0.75rem",
                      borderRadius: "10px",
                      border: "2px solid #EDD8DC",
                      backgroundColor: "#fff",
                      color: "#8B596B",
                      fontWeight: 600,
                      fontSize: "1rem",
                      cursor: "pointer",
                      transition: "all 0.15s",
                      fontFamily: "'Lato', sans-serif",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#8B596B";
                      (e.currentTarget as HTMLButtonElement).style.color = "#fff";
                      (e.currentTarget as HTMLButtonElement).style.borderColor = "#8B596B";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#fff";
                      (e.currentTarget as HTMLButtonElement).style.color = "#8B596B";
                      (e.currentTarget as HTMLButtonElement).style.borderColor = "#EDD8DC";
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STEP 3: Form */}
        {step === "form" && (
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "1.75rem",
              boxShadow: "0 4px 24px rgba(125,42,74,0.1)",
              border: "1px solid #EDD8DC",
            }}
          >
            <button
              onClick={() => setStep("time")}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#9A5F72", fontSize: "0.85rem", marginBottom: "1rem", padding: 0, display: "flex", alignItems: "center", gap: "4px" }}
            >
              <ChevronLeft size={16} /> Vissza
            </button>

            {/* Selected slot summary */}
            <div
              style={{
                backgroundColor: "#EDD8DC",
                borderRadius: "10px",
                padding: "0.9rem 1.2rem",
                marginBottom: "1.5rem",
                display: "flex",
                gap: "1rem",
                alignItems: "center",
              }}
            >
              <Clock size={18} style={{ color: "#8B596B", flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 700, color: "#8B596B", fontSize: "0.95rem" }}>
                  {selectedDate && formatHuDate(selectedDate)} — {selectedTime}
                </div>
                <div style={{ fontSize: "0.8rem", color: "#9A5F72" }}>Kiválasztott időpont</div>
              </div>
            </div>

            <h2 style={{ fontFamily: "'Playfair Display', serif", color: "#8B596B", fontSize: "1.3rem", marginBottom: "1.5rem" }}>
              Adja meg adatait
            </h2>

            {submitError && (
              <div
                style={{
                  backgroundColor: "#fde8ec",
                  border: "1px solid #f5b8c4",
                  borderRadius: "10px",
                  padding: "0.75rem 1rem",
                  color: "#9B2335",
                  fontSize: "0.85rem",
                  marginBottom: "1.25rem",
                }}
              >
                {submitError}
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
              <div>
                <label style={labelStyle}>Teljes név *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Pl. Kovács Mária"
                  style={{ ...inputStyle, borderColor: errors.name ? "#d4183d" : "#EDD8DC" }}
                  disabled={submitting}
                />
                {errors.name && <p style={errorStyle}>{errors.name}</p>}
              </div>
              <div>
                <label style={labelStyle}>Telefonszám *</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+36 20 123 4567"
                  style={{ ...inputStyle, borderColor: errors.phone ? "#d4183d" : "#EDD8DC" }}
                  disabled={submitting}
                />
                {errors.phone && <p style={errorStyle}>{errors.phone}</p>}
              </div>
              <div>
                <label style={labelStyle}>E-mail cím *</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pelda@email.hu"
                  style={{ ...inputStyle, borderColor: errors.email ? "#d4183d" : "#EDD8DC" }}
                  disabled={submitting}
                />
                {errors.email && <p style={errorStyle}>{errors.email}</p>}
              </div>
            </div>

            <button
              onClick={submit}
              disabled={submitting}
              style={{
                marginTop: "1.75rem",
                width: "100%",
                backgroundColor: "#8B596B",
                color: "#ffffff",
                border: "none",
                borderRadius: "10px",
                padding: "0.9rem",
                fontSize: "1rem",
                fontWeight: 700,
                cursor: submitting ? "default" : "pointer",
                opacity: submitting ? 0.75 : 1,
                fontFamily: "'Lato', sans-serif",
                letterSpacing: "0.03em",
                transition: "background-color 0.2s",
              }}
              onMouseEnter={(e) => { if (!submitting) (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#6A2340"; }}
              onMouseLeave={(e) => { if (!submitting) (e.currentTarget as HTMLButtonElement).style.backgroundColor = "#8B596B"; }}
            >
              {submitting ? "Foglalás..." : "Időpont foglalása"}
            </button>

            <p style={{ fontSize: "0.75rem", color: "#9A5F72", textAlign: "center", marginTop: "0.75rem" }}>
              Az adatait csak az időpontfoglalás céljából tároljuk.
            </p>
          </div>
        )}

        {/* STEP 4: Confirmation */}
        {step === "confirm" && submitted && (
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "2.5rem 2rem",
              boxShadow: "0 4px 24px rgba(125,42,74,0.1)",
              border: "1px solid #EDD8DC",
              textAlign: "center",
            }}
          >
            <CheckCircle size={56} style={{ color: "#8B596B", margin: "0 auto 1rem" }} />
            <h2 style={{ fontFamily: "'Playfair Display', serif", color: "#8B596B", fontSize: "1.5rem", marginBottom: "0.5rem" }}>
              Sikeres foglalás!
            </h2>
            <p style={{ color: "#5A2535", marginBottom: "1.5rem", fontSize: "0.95rem", lineHeight: 1.6 }}>
              Időpontja rögzítve lett:<br />
              <strong>{selectedDate && formatHuDate(selectedDate)}, {selectedTime}</strong>
            </p>
            <div
              style={{
                backgroundColor: "#EDD8DC",
                borderRadius: "10px",
                padding: "1rem 1.25rem",
                marginBottom: "1.5rem",
                textAlign: "left",
                fontSize: "0.88rem",
                color: "#5A2535",
              }}
            >
              <div><strong>Név:</strong> {name}</div>
              <div><strong>Telefon:</strong> {phone}</div>
              <div><strong>E-mail:</strong> {email}</div>
            </div>
            <p style={{ fontSize: "0.85rem", color: "#9A5F72", marginBottom: "1.5rem" }}>
              Hamarosan felvesszük Önnel a kapcsolatot a megerősítés céljából.
            </p>
            <button
              onClick={reset}
              style={{
                backgroundColor: "#8B596B",
                color: "#fff",
                border: "none",
                borderRadius: "10px",
                padding: "0.75rem 2rem",
                cursor: "pointer",
                fontSize: "0.95rem",
                fontFamily: "'Lato', sans-serif",
              }}
            >
              Új foglalás
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
