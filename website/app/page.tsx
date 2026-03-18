"use client";
import { useState, useEffect } from "react";
import FeatureCards from "../app/components/FeatureCards";
import WhyChoose from "../app/components/WhyChoose";
import ReadyToStart from "../app/components/ReadyToStart";

export default function Home() {
  const [scrolled, setScrolled] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    const onResize = () => setIsMobile(window.innerWidth < 768);
    onResize();
    window.addEventListener("scroll", onScroll);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <main style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif", background: "#ffffff", minHeight: "100vh", color: "#111827" }}>

      {/* Navbar */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: scrolled ? "rgba(255,255,255,0.95)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: scrolled ? "1px solid #e5e7eb" : "none",
        transition: "all 0.3s ease",
        padding: isMobile ? "0 16px" : "0 40px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: "64px"
      }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{
            width: 34, height: 34, borderRadius: 8,
            background: "linear-gradient(135deg, #22c55e, #16a34a)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16
          }}>📄</div>
          <span style={{ fontWeight: 800, fontSize: isMobile ? 16 : 20, letterSpacing: "-0.5px" }}>
            <span style={{ color: "#111827" }}>pdf</span>
            <span style={{ color: "#22c55e" }}>apihub</span>
          </span>
        </div>

        {/* Buttons */}
        <div style={{ display: "flex", gap: isMobile ? "8px" : "12px", alignItems: "center" }}>
          <button
            style={{
              background: "transparent", color: "#374151",
              border: "1.5px solid #d1d5db", borderRadius: 8,
              padding: isMobile ? "7px 14px" : "9px 22px",
              fontWeight: 600, fontSize: isMobile ? 13 : 14, cursor: "pointer",
              transition: "border-color 0.2s, color 0.2s"
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#22c55e"; e.currentTarget.style.color = "#16a34a"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "#d1d5db"; e.currentTarget.style.color = "#374151"; }}
          >Sign In</button>

          <button
            style={{
              background: "linear-gradient(135deg, #22c55e, #16a34a)",
              color: "#fff", border: "none", borderRadius: 8,
              padding: isMobile ? "7px 14px" : "9px 22px",
              fontWeight: 700, fontSize: isMobile ? 13 : 14, cursor: "pointer",
              boxShadow: "0 2px 12px rgba(34,197,94,0.3)",
              transition: "transform 0.2s, box-shadow 0.2s"
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(34,197,94,0.45)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 12px rgba(34,197,94,0.3)"; }}
          >Get Started</button>
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        minHeight: "100vh",
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        textAlign: "center",
        padding: isMobile ? "100px 20px 60px" : "120px 24px 80px",
        background: "#ffffff",
      }}>

        {/* Headline */}
        <h1 style={{
          fontSize: isMobile ? "clamp(30px, 8vw, 42px)" : "clamp(42px, 6vw, 78px)",
          fontWeight: 900, lineHeight: 1.1, letterSpacing: "-1.5px",
          margin: "0 0 20px", maxWidth: 900, color: "#111827"
        }}>
          Powerful document APIs,{" "}
          <span style={{
            background: "linear-gradient(90deg, #16a34a, #22c55e, #4ade80)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
          }}>simple</span>
          <br />
          <span style={{
            background: "linear-gradient(90deg, #22c55e, #16a34a, #15803d)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent"
          }}>integration</span>
        </h1>

        {/* Subtext */}
        <p style={{
          fontSize: isMobile ? 15 : 17, color: "#6b7280",
          maxWidth: 580, lineHeight: 1.7, margin: "0 0 40px"
        }}>
          Generate PDFs and images, run OCR, convert PDF↔image, fetch URL HTML,
          and automate high-volume workflows.
        </p>

        {/* CTA Buttons */}
        <div style={{
          display: "flex", gap: 12,
          flexDirection: isMobile ? "column" : "row",
          alignItems: "center", width: isMobile ? "100%" : "auto",
          maxWidth: isMobile ? 320 : "none"
        }}>
          <button
            style={{
              background: "linear-gradient(135deg, #22c55e, #16a34a)",
              color: "#fff", border: "none", borderRadius: 10,
              padding: "14px 32px", fontWeight: 700, fontSize: 16, cursor: "pointer",
              boxShadow: "0 4px 20px rgba(34,197,94,0.35)",
              transition: "transform 0.2s, box-shadow 0.2s",
              width: isMobile ? "100%" : "auto"
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 30px rgba(34,197,94,0.5)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 4px 20px rgba(34,197,94,0.35)"; }}
          >Start for free →</button>

          <button
            style={{
              background: "transparent", color: "#374151",
              border: "1.5px solid #d1d5db", borderRadius: 10,
              padding: "14px 32px", fontWeight: 600, fontSize: 16, cursor: "pointer",
              transition: "border-color 0.2s, color 0.2s",
              width: isMobile ? "100%" : "auto"
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#22c55e"; e.currentTarget.style.color = "#16a34a"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "#d1d5db"; e.currentTarget.style.color = "#374151"; }}
          >View documentation</button>
        </div>
      </section>

      <FeatureCards />
      <WhyChoose />
      <ReadyToStart />

      {/* Footer */}
      <footer style={{
        borderTop: "1px solid #e5e7eb",
        padding: isMobile ? "20px 16px" : "28px 40px",
        textAlign: "center", color: "#9ca3af", fontSize: 13
      }}>
        © 2026 pdfapihub. All rights reserved.
      </footer>
    </main>
  );
}