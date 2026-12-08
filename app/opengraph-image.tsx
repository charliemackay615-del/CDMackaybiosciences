import { ImageResponse } from "next/og";

export const alt = "CDMackaybiosciences — biology learning and peer community";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{
      width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
      padding: "72px", color: "#123344", background: "linear-gradient(130deg, #eaf5f4 0%, #ffffff 55%, #e8f3f7 100%)",
      fontFamily: "Arial, sans-serif",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, color: "#187c78", fontSize: 26, fontWeight: 700 }}>
        <span style={{ display: "flex", width: 50, height: 50, borderRadius: 16, alignItems: "center", justifyContent: "center", background: "#d3ece7", fontSize: 32 }}>✳</span>
        CDMackaybiosciences
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ color: "#39827d", fontSize: 22, fontWeight: 700, letterSpacing: 2 }}>LEARN · EXPLORE · CONNECT</div>
        <div style={{ maxWidth: 930, fontSize: 66, lineHeight: 1.1, fontWeight: 700 }}>Find your next step in biology.</div>
        <div style={{ color: "#536d78", fontSize: 28 }}>A learning and peer community for students and early career researchers.</div>
      </div>
      <div style={{ color: "#71878e", fontSize: 20 }}>Open science · Evidence · Discovery</div>
    </div>,
    { ...size },
  );
}
