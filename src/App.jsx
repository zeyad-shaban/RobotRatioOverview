import { useState, useMemo } from "react";

const MATERIALS = {
  air:      { label: "Air",           density: 1.2,    color: "#e0f7ff" },
  plastic:  { label: "Plastic (ABS)", density: 1050,   color: "#f9d342" },
  aluminum: { label: "Aluminum",      density: 2700,   color: "#c0c0c0" },
  steel:    { label: "Steel",         density: 7850,   color: "#708090" },
  carbon:   { label: "Carbon Fiber",  density: 1600,   color: "#2a2a2a" },
  wood:     { label: "Wood (Pine)",   density: 530,    color: "#c8a26e" },
  rubber:   { label: "Rubber",        density: 1200,   color: "#333333" },
  foam:     { label: "Foam",          density: 30,     color: "#ffe0cc" },
};

const MU_REFS = [
  { label: "Ice on Ice",          mu: 0.03,  color: "#a8d8f0" },
  { label: "Wood on Wood",        mu: 0.3,   color: "#c8a26e" },
  { label: "Rubber on Concrete",  mu: 0.75,  color: "#555" },
  { label: "Sim Drive Wheel",     mu: 5.0,   color: "#f9d342" },
  { label: "Sim Caster Wheel",    mu: 0.001, color: "#aaa" },
];

const HUMAN_HEIGHT_M = 1.75;

export default function App() {
  const [lx, setLx] = useState(0.7);
  const [ly, setLy] = useState(0.25);
  const [lz, setLz] = useState(0.1);
  const [mat1, setMat1] = useState("plastic");
  const [mat2, setMat2] = useState("aluminum");
  const [mix, setMix] = useState(50); // % of mat1

  const scale = 220 / HUMAN_HEIGHT_M; // px per meter, human = 220px

  const volume = lx * ly * lz;
  const density = (mix / 100) * MATERIALS[mat1].density + ((100 - mix) / 100) * MATERIALS[mat2].density;
  const mass = volume * density;

  const boxPx = {
    w: Math.max(lx * scale, 4),
    h: Math.max(lz * scale, 4),
  };

  const mixColor = useMemo(() => {
    const c1 = MATERIALS[mat1].color;
    const c2 = MATERIALS[mat2].color;
    const hex = (c) => [
      parseInt(c.slice(1,3),16),
      parseInt(c.slice(3,5),16),
      parseInt(c.slice(5,7),16),
    ];
    const [r1,g1,b1] = hex(c1.length===7?c1:"#888888");
    const [r2,g2,b2] = hex(c2.length===7?c2:"#888888");
    const t = mix/100;
    const r = Math.round(r1*t + r2*(1-t));
    const g = Math.round(g1*t + g2*(1-t));
    const b = Math.round(b1*t + b2*(1-t));
    return `rgb(${r},${g},${b})`;
  }, [mat1, mat2, mix]);

  const massCategory = mass < 0.5 ? { label: "Cardboard box 📦", color: "#f9d342" }
    : mass < 2 ? { label: "Small robot (TurtleBot range) ✅", color: "#4caf50" }
    : mass < 8 ? { label: "Realistic robot ✅", color: "#4caf50" }
    : mass < 20 ? { label: "Heavy robot / industrial", color: "#ff9800" }
    : { label: "Very heavy — forklift territory 🏗️", color: "#f44336" };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f0f14",
      color: "#e8e6e0",
      fontFamily: "'Courier New', monospace",
      padding: "24px",
    }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 11, letterSpacing: 4, color: "#666", textTransform: "uppercase", marginBottom: 8 }}>
            Module 0 — Physics Playground
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0, color: "#f0ede6" }}>
            Robot Size & Mass Calculator
          </h1>
          <p style={{ color: "#888", marginTop: 6, fontSize: 13 }}>
            Visualize your robot next to a human. Understand what mass actually means.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>

          {/* LEFT — Controls */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* Dimensions */}
            <div style={{ background: "#1a1a22", borderRadius: 12, padding: 20, border: "1px solid #2a2a35" }}>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#666", marginBottom: 16, textTransform: "uppercase" }}>Dimensions (meters)</div>
              {[
                { label: "Length (X)", val: lx, set: setLx, min: 0.05, max: 2.0, step: 0.01 },
                { label: "Width  (Y)", val: ly, set: setLy, min: 0.05, max: 1.0, step: 0.01 },
                { label: "Height (Z)", val: lz, set: setLz, min: 0.01, max: 0.5, step: 0.01 },
              ].map(({ label, val, set, min, max, step }) => (
                <div key={label} style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 12, color: "#aaa" }}>{label}</span>
                    <span style={{ fontSize: 13, color: "#f9d342", fontWeight: 700 }}>{val.toFixed(2)} m</span>
                  </div>
                  <input type="range" min={min} max={max} step={step} value={val}
                    onChange={e => set(parseFloat(e.target.value))}
                    style={{ width: "100%", accentColor: "#f9d342" }} />
                </div>
              ))}
            </div>

            {/* Material Mix */}
            <div style={{ background: "#1a1a22", borderRadius: 12, padding: 20, border: "1px solid #2a2a35" }}>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#666", marginBottom: 16, textTransform: "uppercase" }}>Material Composition</div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 14 }}>
                {["mat1", "mat2"].map((which, i) => (
                  <div key={which}>
                    <div style={{ fontSize: 11, color: "#666", marginBottom: 4 }}>
                      {i === 0 ? `Material A (${mix}%)` : `Material B (${100-mix}%)`}
                    </div>
                    <select
                      value={i === 0 ? mat1 : mat2}
                      onChange={e => i === 0 ? setMat1(e.target.value) : setMat2(e.target.value)}
                      style={{
                        width: "100%", background: "#0f0f14", color: "#e8e6e0",
                        border: "1px solid #3a3a45", borderRadius: 6, padding: "6px 8px",
                        fontSize: 12
                      }}
                    >
                      {Object.entries(MATERIALS).map(([k, v]) => (
                        <option key={k} value={k}>{v.label} ({v.density} kg/m³)</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              {/* Mix slider */}
              <div style={{ marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ fontSize: 11, color: "#aaa" }}>Mix ratio</span>
                  <span style={{ fontSize: 11, color: "#aaa" }}>{mix}% / {100-mix}%</span>
                </div>
                <input type="range" min={0} max={100} step={1} value={mix}
                  onChange={e => setMix(parseInt(e.target.value))}
                  style={{ width: "100%", accentColor: mixColor }} />
              </div>

              {/* color preview */}
              <div style={{
                height: 24, borderRadius: 6,
                background: `linear-gradient(to right, ${MATERIALS[mat1].color}, ${MATERIALS[mat2].color})`,
                border: "1px solid #2a2a35"
              }} />
            </div>

            {/* Mass result */}
            <div style={{
              background: "#1a1a22", borderRadius: 12, padding: 20,
              border: `1px solid ${massCategory.color}44`
            }}>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#666", marginBottom: 12, textTransform: "uppercase" }}>Calculated Mass</div>
              <div style={{ fontSize: 42, fontWeight: 700, color: massCategory.color, lineHeight: 1 }}>
                {mass < 0.01 ? mass.toFixed(4) : mass < 1 ? mass.toFixed(3) : mass.toFixed(2)}
                <span style={{ fontSize: 16, marginLeft: 6, color: "#888" }}>kg</span>
              </div>
              <div style={{ fontSize: 12, color: massCategory.color, marginTop: 8 }}>
                {massCategory.label}
              </div>
              <div style={{ fontSize: 11, color: "#555", marginTop: 8 }}>
                Volume: {(volume * 1000000).toFixed(0)} cm³ · Density: {density.toFixed(0)} kg/m³
              </div>
            </div>

          </div>

          {/* RIGHT — Visualization + Mu reference */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* Size visualizer */}
            <div style={{ background: "#1a1a22", borderRadius: 12, padding: 20, border: "1px solid #2a2a35" }}>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#666", marginBottom: 16, textTransform: "uppercase" }}>Size vs Human (1.75m)</div>

              <div style={{
                display: "flex", alignItems: "flex-end", justifyContent: "center",
                gap: 32, height: 260, position: "relative",
                borderBottom: "2px solid #2a2a35", paddingBottom: 8
              }}>
                {/* Human silhouette */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <svg width="40" height="220" viewBox="0 0 40 220">
                    {/* head */}
                    <circle cx="20" cy="18" r="12" fill="#5a5a7a" />
                    {/* body */}
                    <rect x="10" y="32" width="20" height="60" rx="4" fill="#5a5a7a" />
                    {/* arms */}
                    <rect x="0" y="34" width="9" height="40" rx="4" fill="#5a5a7a" />
                    <rect x="31" y="34" width="9" height="40" rx="4" fill="#5a5a7a" />
                    {/* legs */}
                    <rect x="10" y="94" width="8" height="80" rx="4" fill="#5a5a7a" transform="rotate(-3 14 100)" />
                    <rect x="22" y="94" width="8" height="80" rx="4" fill="#5a5a7a" transform="rotate(3 26 100)" />
                  </svg>
                  <div style={{ fontSize: 10, color: "#555", marginTop: 4 }}>1.75 m</div>
                </div>

                {/* Robot box */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{
                    width: Math.min(boxPx.w, 180),
                    height: Math.min(boxPx.h, 220),
                    background: mixColor,
                    borderRadius: 4,
                    border: "2px solid rgba(255,255,255,0.15)",
                    boxShadow: `0 0 20px ${mixColor}44`,
                    transition: "all 0.15s ease",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    minWidth: 8, minHeight: 4,
                  }}>
                    {boxPx.h > 30 && (
                      <div style={{ fontSize: 9, color: "rgba(0,0,0,0.5)", textAlign: "center", padding: 2 }}>
                        {lx}×{lz}m
                      </div>
                    )}
                  </div>
                  <div style={{ fontSize: 10, color: "#555", marginTop: 4 }}>{lx} × {ly} × {lz} m</div>
                </div>
              </div>

              {/* Scale note */}
              <div style={{ fontSize: 11, color: "#444", marginTop: 10, textAlign: "center" }}>
                ← side view (length × height) — width {ly}m not shown
              </div>
            </div>

            {/* Mu reference */}
            <div style={{ background: "#1a1a22", borderRadius: 12, padding: 20, border: "1px solid #2a2a35" }}>
              <div style={{ fontSize: 11, letterSpacing: 3, color: "#666", marginBottom: 16, textTransform: "uppercase" }}>Friction (μ) Reference</div>
              <div style={{ fontSize: 11, color: "#555", marginBottom: 12 }}>
                μ is NOT relative to mass. It's a property of two surfaces. Scale: 0 = frictionless glass, 1 = rubber on dry road.
              </div>
              {MU_REFS.map(({ label, mu, color }) => (
                <div key={label} style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ fontSize: 11, color: "#aaa" }}>{label}</span>
                    <span style={{ fontSize: 11, color, fontWeight: 700 }}>μ = {mu}</span>
                  </div>
                  <div style={{ height: 6, background: "#0f0f14", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{
                      height: "100%",
                      width: `${Math.min(mu / 10 * 100, 100)}%`,
                      background: color,
                      borderRadius: 3,
                      transition: "width 0.3s"
                    }} />
                  </div>
                </div>
              ))}
              <div style={{ fontSize: 10, color: "#444", marginTop: 8 }}>
                * Sim values need to be higher than real world due to physics timestep
              </div>
            </div>

          </div>
        </div>

        {/* Bottom — real robot comparisons */}
        <div style={{ marginTop: 24, background: "#1a1a22", borderRadius: 12, padding: 20, border: "1px solid #2a2a35" }}>
          <div style={{ fontSize: 11, letterSpacing: 3, color: "#666", marginBottom: 16, textTransform: "uppercase" }}>Real Robot Reference</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
            {[
              { name: "Roomba 600",      lx: 0.35, ly: 0.35, lz: 0.09, mass: 3.5 },
              { name: "TurtleBot3 Burger", lx: 0.14, ly: 0.14, lz: 0.19, mass: 1.8 },
              { name: "TurtleBot3 Waffle", lx: 0.28, ly: 0.30, lz: 0.14, mass: 1.8 },
              { name: "Your Robot",      lx, ly, lz, mass, highlight: true },
            ].map(r => (
              <div key={r.name} style={{
                background: r.highlight ? "#1e1e2e" : "#141418",
                border: `1px solid ${r.highlight ? "#f9d342" : "#2a2a35"}`,
                borderRadius: 8, padding: 12
              }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: r.highlight ? "#f9d342" : "#aaa", marginBottom: 6 }}>{r.name}</div>
                <div style={{ fontSize: 11, color: "#666" }}>{r.lx}×{r.ly}×{r.lz} m</div>
                <div style={{ fontSize: 13, color: r.highlight ? massCategory.color : "#888", fontWeight: 700, marginTop: 4 }}>
                  {r.mass.toFixed ? r.mass.toFixed(2) : r.mass} kg
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
