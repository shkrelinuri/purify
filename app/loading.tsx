export default function Loading() {
  return (
    <main className="content">
      <div className="streak-ring" style={{ width: 80, height: 80, margin: "0 auto" }}>
        <svg viewBox="0 0 240 240" style={{ width: "100%", height: "100%", transform: "rotate(-90deg)" }}>
          <circle className="ring-track" cx="120" cy="120" r="105" />
          <circle
            className="ring-progress"
            cx="120"
            cy="120"
            r="105"
            style={{ strokeDashoffset: 330 }}
          />
        </svg>
      </div>
      <p className="soft" style={{ textAlign: "center", marginTop: 16 }}>
        Loading…
      </p>
    </main>
  );
}