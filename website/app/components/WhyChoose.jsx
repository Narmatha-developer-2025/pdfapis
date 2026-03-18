"use client";
import { useState, useEffect } from "react";
import { ShieldCheck, Zap, Clock } from "lucide-react";

const reasons = [
  { icon: <ShieldCheck size={24} color="#16a34a" strokeWidth={1.8} />, title: "Secure & Reliable", desc: "Enterprise-grade security with API key authentication and encrypted connections." },
  { icon: <Zap size={24} color="#16a34a" strokeWidth={1.8} />, title: "Lightning Fast", desc: "Optimized processing engine delivers sub-second response times for all operations." },
  { icon: <Clock size={24} color="#16a34a" strokeWidth={1.8} />, title: "Always Available", desc: "99.9% uptime guarantee with distributed infrastructure and automatic failover." },
];

export default function WhyChoose() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <section style={{ background: "#ffffff", padding: isMobile ? "48px 20px" : "72px 40px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>

        <h2 style={{
          textAlign: "center", fontSize: isMobile ? 24 : 32, fontWeight: 800,
          color: "#111827", margin: "0 0 40px", letterSpacing: "-0.5px"
        }}>
          Why Choose PDF API Hub?
        </h2>

        <div style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "repeat(3,1fr)",
          gap: isMobile ? 32 : 40,
        }}>
          {reasons.map(({ icon, title, desc }) => (
            <div key={title} style={{ textAlign: "center" }}>
              <div style={{
                width: 64, height: 64, borderRadius: "50%",
                background: "#f0fdf4",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 16px",
              }}>
                {icon}
              </div>
              <h3 style={{ margin: "0 0 8px", fontSize: 17, fontWeight: 700, color: "#111827" }}>
                {title}
              </h3>
              <p style={{ margin: 0, fontSize: 14, color: "#6b7280", lineHeight: 1.7, maxWidth: 260, marginInline: "auto" }}>
                {desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}