import { ImageResponse } from "next/og";

export const alt = "Vaishnav Shah, Java Cloud Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80,
        background: "linear-gradient(135deg,#03140f,#062a1f)", color: "#f3f1e7" }}>
        <div style={{ fontSize: 28, color: "#c9a961" }}>vaishnav.dev</div>
        <div style={{ fontSize: 84, fontWeight: 700, marginTop: 16 }}>Vaishnav Shah</div>
        <div style={{ fontSize: 44, color: "#2fbf8f", marginTop: 8 }}>Java Cloud Developer</div>
        <div style={{ fontSize: 28, color: "#9fb6aa", marginTop: 32 }}>Spring Boot · Microservices · Azure · Oracle Cloud</div>
      </div>
    ),
    size,
  );
}
