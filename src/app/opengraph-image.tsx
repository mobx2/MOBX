import { ImageResponse } from "next/og";

export const alt = "MOBX Studio — We think. We design. We build.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0D0D0F",
          color: "#F3EFE6",
          padding: "56px 64px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #2B2A2F",
            paddingBottom: "24px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: 22,
              letterSpacing: "0.08em",
              color: "#CFA876",
            }}
          >
            <span>MOBX STUDIO</span>
          </div>
          <div style={{ fontSize: 20, color: "#999185" }}>mobx.site</div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}
        >
          <div
            style={{
              fontSize: 78,
              lineHeight: 1.02,
              letterSpacing: "-0.02em",
              color: "#F3EFE6",
            }}
          >
            MOBX Studio
          </div>
          <div
            style={{
              fontSize: 34,
              color: "#CFA876",
            }}
          >
            We think. We design. We build. We ship. We scale.
          </div>
          <div
            style={{
              fontSize: 24,
              lineHeight: 1.45,
              color: "#BAB3A8",
              maxWidth: "880px",
            }}
          >
            Websites, mobile apps, digital products, and brand systems —
            shaped by strategy, brought to life through design and technology.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #2B2A2F",
            paddingTop: "24px",
            fontSize: 20,
            color: "#999185",
          }}
        >
          <span>Egypt</span>
          <span>github.com/mobx2</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
