"use client";
import { useState, useEffect } from "react";

export default function ReadyToStart() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  return (
    <section style={{
      background: "linear-gradient(135deg, #16a34a 0%, #22c55e 100%)",
      padding: isMobile ? "60px 20px" : "80px 40px",
      textAlign: "center",
    }}>
      <div style={{ maxWidth: 700, margin: "0 auto" }}>

        <h2 style={{
          fontSize: isMobile ? 26 : 36, fontWeight: 800, color: "#ffffff",
          margin: "0 0 14px", letterSpacing: "-0.5px", lineHeight: 1.2
        }}>
          Ready to{" "}
          <span style={{ color: "#dcfce7" }}>get started?</span>
        </h2>

        <p style={{
          fontSize: isMobile ? 14 : 16, color: "rgba(255,255,255,0.85)",
          margin: "0 0 32px", lineHeight: 1.7,
          paddingInline: isMobile ? "8px" : 0
        }}>
          Join thousands of developers using pdfapihub to power their PDF workflows.
          Start free, upgrade when you're ready.
        </p>

        <button
          style={{
            background: "#ffffff", color: "#16a34a",
            border: "none", borderRadius: 12,
            padding: isMobile ? "13px 28px" : "15px 36px",
            fontWeight: 700, fontSize: isMobile ? 15 : 16,
            cursor: "pointer",
            boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
            transition: "transform 0.2s, box-shadow 0.2s",
            width: isMobile ? "100%" : "auto",
            maxWidth: isMobile ? 320 : "none",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = "translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 8px 28px rgba(0,0,0,0.18)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.12)";
          }}
        >
          Create free account →
        </button>
      </div>
    </section>
  );
}