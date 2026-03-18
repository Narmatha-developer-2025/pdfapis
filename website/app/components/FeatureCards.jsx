"use client";
import { useState, useEffect } from "react";
import {
  Code2, FileSearch, Merge, Scissors, Minimize2,
  Lock, LockOpen, Stamp, FileImage, ImagePlus,
} from "lucide-react";

const ICON_COLOR = "#16a34a";
const ICON_SIZE = 20;

const cards = [
  { icon: <Code2 size={ICON_SIZE} color={ICON_COLOR} strokeWidth={1.8} />, title: "Generate PDF", desc: "Convert any URL or HTML content into a pixel-perfect PDF document." },
  { icon: <FileSearch size={ICON_SIZE} color={ICON_COLOR} strokeWidth={1.8} />, title: "Parse & Extract", desc: "Extract text and metadata from PDFs in plain text or structured mode." },
  { icon: <Merge size={ICON_SIZE} color={ICON_COLOR} strokeWidth={1.8} />, title: "Merge PDFs", desc: "Combine multiple PDF files into a single document with ease." },
  { icon: <Scissors size={ICON_SIZE} color={ICON_COLOR} strokeWidth={1.8} />, title: "Split PDFs", desc: "Split PDFs by page ranges, intervals, or into equal chunks." },
  { icon: <Minimize2 size={ICON_SIZE} color={ICON_COLOR} strokeWidth={1.8} />, title: "Compress PDFs", desc: "Reduce PDF file size while maintaining document quality." },
  { icon: <Lock size={ICON_SIZE} color={ICON_COLOR} strokeWidth={1.8} />, title: "Lock PDF", desc: "Protect your PDFs with password encryption." },
  { icon: <LockOpen size={ICON_SIZE} color={ICON_COLOR} strokeWidth={1.8} />, title: "Unlock PDF", desc: "Remove password protection from encrypted PDFs." },
  { icon: <Stamp size={ICON_SIZE} color={ICON_COLOR} strokeWidth={1.8} />, title: "Add Watermark", desc: "Add custom text watermarks with adjustable opacity, size, and rotation." },
  { icon: <FileImage size={ICON_SIZE} color={ICON_COLOR} strokeWidth={1.8} />, title: "PDF to Image", desc: "Convert PDF pages to high-quality PNG or JPG images." },
  { icon: <ImagePlus size={ICON_SIZE} color={ICON_COLOR} strokeWidth={1.8} />, title: "Image to PDF", desc: "Convert multiple images into a single PDF document." },
];

export default function FeatureCards() {
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth < 640);
      setIsTablet(window.innerWidth >= 640 && window.innerWidth < 1024);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const cols = isMobile ? "1fr" : isTablet ? "repeat(2,1fr)" : "repeat(3,1fr)";

  return (
    <section style={{ background: "#f3f4f6", padding: isMobile ? "40px 16px 60px" : "60px 40px 80px" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>

        <div style={{ textAlign: "center", marginBottom: isMobile ? 32 : 48 }}>
          <h2 style={{ fontSize: isMobile ? 24 : 32, fontWeight: 800, color: "#111827", margin: "0 0 10px", letterSpacing: "-0.5px" }}>
            Powerful Features
          </h2>
          <p style={{ fontSize: isMobile ? 14 : 16, color: "#6b7280", margin: 0 }}>
            Everything you need to process PDFs at scale
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: cols, gap: 14 }}>
          {cards.map(({ icon, title, desc }) => (
            <div
              key={title}
              style={{
                background: "#ffffff", border: "1px solid #e5e7eb",
                borderRadius: 14, padding: "18px 20px",
                boxShadow: "0 2px 12px rgba(0,0,0,0.05)",
                transition: "transform 0.22s, box-shadow 0.22s, border-color 0.22s",
                cursor: "default",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-5px)";
                e.currentTarget.style.boxShadow = "0 0 0 2px #22c55e, 0 16px 40px rgba(34,197,94,0.15)";
                e.currentTarget.style.borderColor = "#22c55e";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.05)";
                e.currentTarget.style.borderColor = "#e5e7eb";
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 8, background: "#f0fdf4",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>{icon}</div>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#111827" }}>{title}</h3>
              </div>
              <p style={{ margin: 0, fontSize: 13, color: "#6b7280", lineHeight: 1.65 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}