import { Phone, Mail, Globe, MapPin, Clock } from "lucide-react";

export function ContactPage() {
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
          ELÉRHETŐSÉGEK
        </div>
        <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#ffffff", fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>
          Kapcsolat
        </h1>
        <p style={{ color: "#EDD8DC", marginTop: "0.5rem", fontSize: "0.9rem" }}>
          Vegye fel velünk a kapcsolatot – szívesen segítünk
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6" style={{ paddingTop: "2.5rem", paddingBottom: "4rem" }}>
        <div className="grid md:grid-cols-2 gap-8">

          {/* Contact info */}
          <div>
            <div
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                padding: "2rem",
                boxShadow: "0 4px 24px rgba(125,42,74,0.08)",
                border: "1px solid #EDD8DC",
              }}
            >
              <h2 style={{ fontFamily: "'Playfair Display', serif", color: "#8B596B", fontSize: "1.4rem", marginBottom: "1.5rem" }}>
                Elérhetőségeim
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                <ContactItem
                  icon={<Phone size={20} />}
                  label="Telefonszám"
                  value="06 20 587 2105"
                  href="tel:+36205872105"
                />
                <ContactItem
                  icon={<Mail size={20} />}
                  label="E-mail cím"
                  value="hegedus.urologia@gmail.com"
                  href="mailto:hegedus.urologia@gmail.com"
                />
                <ContactItem
                  icon={<Globe size={20} />}
                  label="Honlap"
                  value="hegedus-urologia.hu"
                  href="https://hegedus-urologia.hu"
                  subtitle="(Intim Medical menüpont)"
                />
                <ContactItem
                  icon={<MapPin size={20} />}
                  label="Rendelési helyszín"
                  value="Nyíregyháza, Bocskai utca 18-20."
                />
              </div>
            </div>

            {/* Hours */}
            <div
              style={{
                marginTop: "1.25rem",
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                padding: "1.75rem",
                boxShadow: "0 4px 24px rgba(125,42,74,0.08)",
                border: "1px solid #EDD8DC",
              }}
            >
              <div className="flex items-center gap-2" style={{ marginBottom: "1rem" }}>
                <Clock size={18} style={{ color: "#8B596B" }} />
                <h3 style={{ fontFamily: "'Playfair Display', serif", color: "#8B596B", fontSize: "1.1rem" }}>
                  Rendelési idők
                </h3>
              </div>
              {[
                { day: "Hétfő – Péntek", time: "08:00 – 17:00" },
                { day: "Szombat", time: "08:00 – 11:00" },
                { day: "Vasárnap", time: "Zárva" },
              ].map((r) => (
                <div
                  key={r.day}
                  className="flex justify-between items-center"
                  style={{
                    padding: "0.5rem 0",
                    borderBottom: "1px solid #EDD8DC",
                    fontSize: "0.88rem",
                  }}
                >
                  <span style={{ color: "#5A2535" }}>{r.day}</span>
                  <span style={{ fontWeight: 600, color: r.time === "Zárva" ? "#9A5F72" : "#8B596B" }}>{r.time}</span>
                </div>
              ))}
              <p style={{ marginTop: "0.75rem", fontSize: "0.8rem", color: "#9A5F72" }}>
                Bejelentkezés alapján, előre egyeztetett időpontban.
              </p>
            </div>

          </div>

          {/* Map */}
          <div>
            <div
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                overflow: "hidden",
                boxShadow: "0 4px 24px rgba(125,42,74,0.1)",
                border: "1px solid #EDD8DC",
              }}
            >
              <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid #EDD8DC" }}>
                <h3 style={{ fontFamily: "'Playfair Display', serif", color: "#8B596B", fontSize: "1.1rem", margin: 0 }}>
                  Helyszín
                </h3>
                <p style={{ color: "#9A5F72", fontSize: "0.85rem", margin: "0.25rem 0 0" }}>
                  Nyíregyháza, Bocskai utca 18-20.
                </p>
              </div>
              <iframe
                title="Rendelő helyszín"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2672.7060530042447!2d21.716029!3d47.955610!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x4738b1c7a0c9e2f3%3A0x0!2zQm9jc2thaSB1dGNhIDE4LTIwLCBOecOtcmVneWjDoXphLCA0NDAwIEh1bmdhcnk!5e0!3m2!1sen!2shu!4v1620000000000!5m2!1sen!2shu"
                style={{ width: "100%", height: "320px", border: "none" }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* Appointment button */}
            <div style={{ marginTop: "1.25rem" }}>
              <a
                href="/idopontfoglalas"
                style={{
                  display: "block",
                  background: "linear-gradient(135deg, #8B596B, #A8758A)",
                  color: "#ffffff",
                  borderRadius: "12px",
                  padding: "1rem 1.5rem",
                  textAlign: "center",
                  textDecoration: "none",
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "1rem",
                  boxShadow: "0 4px 16px rgba(125,42,74,0.25)",
                }}
              >
                Időpontot foglalok →
              </a>
            </div>

            {/* Quote */}
            <div
              style={{
                marginTop: "1.25rem",
                background: "linear-gradient(135deg, #8B596B, #A8758A)",
                borderRadius: "16px",
                padding: "1.75rem",
                color: "#ffffff",
              }}
            >
              <p
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "1rem",
                  lineHeight: 1.65,
                  fontStyle: "italic",
                  margin: 0,
                  color: "#F9E8EC",
                }}
              >
                „Lépj közelebb önmagadhoz, és éld meg teljesebben a nőiességedet!"
              </p>
              <p style={{ marginTop: "0.75rem", fontSize: "0.82rem", color: "#EDD8DC" }}>
                – Dr. Ludescher Gabriella
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ContactItem({
  icon,
  label,
  value,
  href,
  subtitle,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
  subtitle?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div
        style={{
          width: "40px",
          height: "40px",
          borderRadius: "10px",
          backgroundColor: "#EDD8DC",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#8B596B",
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div>
        <div style={{ fontSize: "0.75rem", color: "#9A5F72", marginBottom: "2px" }}>{label}</div>
        {href ? (
          <a
            href={href}
            style={{ color: "#8B596B", fontWeight: 600, textDecoration: "none", fontSize: "0.92rem" }}
          >
            {value}
          </a>
        ) : (
          <div style={{ color: "#3D1822", fontWeight: 600, fontSize: "0.92rem" }}>{value}</div>
        )}
        {subtitle && <div style={{ fontSize: "0.78rem", color: "#9A5F72", marginTop: "1px" }}>{subtitle}</div>}
      </div>
    </div>
  );
}
