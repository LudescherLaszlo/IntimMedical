import doctorImg from "../../imports/doctor-1.jpg";

const LotusIcon = () => (
  <svg width="32" height="32" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M32 52 C32 52 14 42 14 28 C14 20 22 14 32 14 C42 14 50 20 50 28 C50 42 32 52 32 52Z" fill="#EDD8DC" stroke="#C9A0B0" strokeWidth="1.5"/>
    <path d="M32 14 C32 14 20 8 12 16 C8 20 10 30 20 34 C24 22 32 14 32 14Z" fill="#F9E8EC" stroke="#C9A0B0" strokeWidth="1.5"/>
    <path d="M32 14 C32 14 44 8 52 16 C56 20 54 30 44 34 C40 22 32 14 32 14Z" fill="#F9E8EC" stroke="#C9A0B0" strokeWidth="1.5"/>
    <path d="M32 14 C32 14 26 4 16 6 C10 8 8 16 14 22 C20 14 32 14 32 14Z" fill="#fdf0f3" stroke="#C9A0B0" strokeWidth="1.5"/>
    <path d="M32 14 C32 14 38 4 48 6 C54 8 56 16 50 22 C44 14 32 14 32 14Z" fill="#fdf0f3" stroke="#C9A0B0" strokeWidth="1.5"/>
    <circle cx="32" cy="28" r="4" fill="#C9A0B0"/>
  </svg>
);

const DividerFlower = () => (
  <div className="flex items-center gap-3 my-6">
    <div style={{ flex: 1, height: "1px", background: "linear-gradient(to right, transparent, #C9A0B0)" }} />
    <LotusIcon />
    <div style={{ flex: 1, height: "1px", background: "linear-gradient(to left, transparent, #C9A0B0)" }} />
  </div>
);

export function AboutPage() {
  return (
    <div style={{ backgroundColor: "#FAF5F0", minHeight: "100vh" }}>
      {/* Hero section */}
      <div
        style={{
          background: "linear-gradient(135deg, #8B596B 0%, #A8758A 50%, #C9A0B0 100%)",
          padding: "3rem 1.5rem 4rem",
        }}
      >
        <div className="max-w-6xl mx-auto text-center">
          <div style={{ color: "#EDD8DC", fontSize: "0.8rem", letterSpacing: "0.2em", marginBottom: "0.5rem" }}>
            INTIM MEDICAL TRÉNING
          </div>
          <h1
            style={{
              fontFamily: "'Playfair Display', serif",
              color: "#ffffff",
              fontSize: "clamp(1.8rem, 4vw, 2.8rem)",
              lineHeight: 1.2,
              marginBottom: "1rem",
            }}
          >
            Dr. Ludescher Gabriella
          </h1>
          <p style={{ color: "#EDD8DC", fontSize: "1rem", maxWidth: "480px", margin: "0 auto" }}>
            Intim medical tréner &amp; mentálhigiéna szakember
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6" style={{ paddingTop: "3rem", paddingBottom: "4rem" }}>
        <DividerFlower />
        <div className="grid md:grid-cols-2 gap-12 items-start">

          {/* Doctor photo */}
          <div className="flex flex-col items-center">
            <div
              style={{
                borderRadius: "16px",
                overflow: "hidden",
                boxShadow: "0 20px 60px rgba(125, 42, 74, 0.25)",
                border: "4px solid #EDD8DC",
                maxWidth: "420px",
                width: "100%",
              }}
            >
              <img
                src={doctorImg}
                alt="Dr. Ludescher Gabriella"
                style={{ width: "100%", height: "auto", display: "block", objectFit: "cover" }}
              />
            </div>
            {/* Credentials box */}
            <div
              style={{
                marginTop: "1.5rem",
                backgroundColor: "#ffffff",
                border: "1px solid #EDD8DC",
                borderLeft: "4px solid #8B596B",
                borderRadius: "8px",
                padding: "1.25rem 1.5rem",
                maxWidth: "420px",
                width: "100%",
              }}
            >
              <div style={{ fontFamily: "'Playfair Display', serif", color: "#8B596B", fontSize: "1rem", marginBottom: "0.75rem" }}>
                Szakterületek
              </div>
              {[
                "Intim medical tréning",
                "Mentálhigiéna szakember",
                "Medencefenék erősítés",
                "Inkontinencia kezelés",
                "Műtét utáni rehabilitáció",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2" style={{ marginBottom: "0.4rem" }}>
                  <div style={{ width: "6px", height: "6px", borderRadius: "50%", backgroundColor: "#C9A0B0", flexShrink: 0 }} />
                  <span style={{ color: "#5A2535", fontSize: "0.88rem" }}>{item}</span>
                </div>
              ))}
            </div>

            {/* Philosophy quote — left column */}
            <div
              style={{
                marginTop: "1.5rem",
                backgroundColor: "#FDF0F3",
                borderRadius: "12px",
                padding: "1.75rem",
                borderLeft: "4px solid #C9A0B0",
                maxWidth: "420px",
                width: "100%",
              }}
            >
              <p
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: "#8B596B",
                  fontSize: "1rem",
                  lineHeight: 1.7,
                  fontStyle: "italic",
                  margin: 0,
                }}
              >
                „Hiszem, hogy a női egészség alapja a test és a lélek harmóniája. A tudatos törődés, a megfelelő mozgás és a belső egyensúly segít abban, hogy minden nő magabiztosabban, felszabadultabban és teljesebben élhesse meg nőiességét."
              </p>
            </div>
          </div>

          {/* Bio text */}
          <div>
            <div
              style={{
                backgroundColor: "#ffffff",
                borderRadius: "12px",
                padding: "2rem",
                boxShadow: "0 4px 20px rgba(125, 42, 74, 0.08)",
                border: "1px solid #EDD8DC",
              }}
            >
              <h2
                style={{
                  fontFamily: "'Playfair Display', serif",
                  color: "#8B596B",
                  fontSize: "1.5rem",
                  marginBottom: "1.25rem",
                }}
              >
                Tisztelt Páciensünk!
              </h2>

              <div style={{ color: "#4A2030", lineHeight: 1.75, fontSize: "0.94rem" }}>
                <p style={{ marginBottom: "1rem" }}>
                  Dr. Ludescher Gabriella vagyok, intim medical tréner és mentálhigiénés szakember, valamint négy gyermekes édesanya.
                </p>
                <p style={{ marginBottom: "1rem" }}>
                  Több évtizedes tapasztalat és megfigyelés során, férjemmel, <strong>Dr. Hegedűs Ernővel</strong> közösen arra a felismerésre jutottunk, hogy a női egészség megőrzésében és helyreállításában kiemelkedően fontos szerepe van a konzervatív terápiás támogatásnak.
                </p>
                <p style={{ marginBottom: "1rem" }}>
                  Pácienseink történeteit látva egyértelművé vált számunkra, hogy sok esetben nem csupán betegségekről van szó, hanem olyan testi és lelki elakadásokból kialakuló problémákról, amelyek megfelelő támogatással, tudatos mozgással és célzott tréninggel <strong>jelentősen javíthatók</strong>.
                </p>
              </div>
            </div>

            {/* Mission box */}
            <div
              style={{
                marginTop: "1.5rem",
                background: "linear-gradient(135deg, #8B596B, #A8758A)",
                borderRadius: "12px",
                padding: "1.75rem",
                color: "#ffffff",
              }}
            >
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.1rem", marginBottom: "1rem", color: "#EDD8DC" }}>
                Az Intim Medical Tréning célja
              </h3>
              <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                {[
                  "A medencefenék izmainak erősítése",
                  "Az intim problémák megelőzése",
                  "Az inkontinencia tüneteinek enyhítése",
                  "Műtétek elkerülése vagy műtét utáni regeneráció támogatása",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2" style={{ marginBottom: "0.6rem" }}>
                    <span style={{ color: "#EDD8DC", marginTop: "0.15rem", flexShrink: 0 }}>✦</span>
                    <span style={{ fontSize: "0.9rem", lineHeight: 1.5 }}>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>

        <DividerFlower />

        {/* Training info */}
        <div
          style={{
            backgroundColor: "#ffffff",
            borderRadius: "12px",
            padding: "2rem",
            border: "1px solid #EDD8DC",
            textAlign: "center",
            boxShadow: "0 4px 20px rgba(125, 42, 74, 0.07)",
          }}
        >
          <h3 style={{ fontFamily: "'Playfair Display', serif", color: "#8B596B", marginBottom: "1rem" }}>
            Tréningek
          </h3>
          <p style={{ color: "#5A2535", lineHeight: 1.7, maxWidth: "600px", margin: "0 auto", fontSize: "0.95rem" }}>
            A tréningeket előre egyeztetett időpontokban tartom <strong>egyéni és csoportos formában</strong>, diszkrét és nyugodt környezetben.
            Időpontfoglalás telefonon vagy e-mailben lehetséges.
          </p>
          <div
            style={{
              marginTop: "1.5rem",
              display: "inline-flex",
              gap: "0.5rem",
              alignItems: "center",
              backgroundColor: "#EDD8DC",
              padding: "0.6rem 1.25rem",
              borderRadius: "6px",
            }}
          >
            <span style={{ fontSize: "0.85rem", color: "#8B596B", fontWeight: 600 }}>
              📍 Nyíregyháza, Bocskai utca 18-20.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
