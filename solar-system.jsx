import { useState, useEffect, useRef } from "react";

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Space+Mono&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }

  @keyframes scrollTexture {
    from { transform: translateX(0); }
    to   { transform: translateX(-50%); }
  }
  @keyframes twinkle {
    from { opacity: 0.1; }
    to   { opacity: 0.9; }
  }
  @keyframes float {
    0%,100% { transform: translateY(0px); }
    50%      { transform: translateY(-14px); }
  }
  @keyframes sunGlow {
    0%,100% { box-shadow: 0 0 50px 25px rgba(255,160,0,.45), 0 0 110px 55px rgba(255,100,0,.22), 0 0 180px 90px rgba(255,50,0,.10); }
    50%      { box-shadow: 0 0 70px 35px rgba(255,190,0,.60), 0 0 140px 70px rgba(255,130,0,.30), 0 0 230px 110px rgba(255,60,0,.14); }
  }
  @keyframes infoIn {
    from { opacity: 0; transform: translateY(18px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes panIn {
    from { opacity: 0; transform: translateY(24px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes hintBounce {
    0%,100% { transform: translateX(-50%) translateY(0); opacity:.6; }
    50%      { transform: translateX(-50%) translateY(7px); opacity:.2; }
  }

  .snap-scroll {
    scroll-snap-type: y mandatory;
    overflow-y: scroll;
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  .snap-scroll::-webkit-scrollbar { display: none; }
  .snap-section { scroll-snap-align: start; }

  .pano-row { overflow-x:auto; scrollbar-width:none; -ms-overflow-style:none; }
  .pano-row::-webkit-scrollbar { display:none; }

  .planet-scene {
    position: absolute; inset: 0;
    display: flex; flex-direction: column;
    opacity: 0;
    transition: opacity 0.65s ease;
    pointer-events: none;
  }
  .planet-scene.active {
    opacity: 1;
    pointer-events: auto;
  }
`;

const PLANETS = [
  {
    name:"Earth", tag:"Our Home World", radius:82,
    base:"#1565c0",
    texture:`repeating-linear-gradient(90deg,
      #0d47a1 0%,#1976d2 8%,#388e3c 16%,#2e7d32 24%,
      #1976d2 32%,#0d47a1 40%,#1b5e20 48%,#1565c0 56%,
      #42a5f5 64%,#1976d2 72%,#0d47a1 80%,#388e3c 88%,#0d47a1 100%)`,
    light:"radial-gradient(circle at 34% 29%, rgba(255,255,255,.38) 0%, transparent 52%), radial-gradient(circle at 78% 74%, rgba(0,0,40,.55) 0%, transparent 48%)",
    rpm:20, diameter:"12,742 km", moons:1, dist:"149.6M km",
    fact:"The only world known to harbour life. 71% of its surface shimmers beneath liquid water — our precious blue marble.",
    rings:false, glow:false, isIntro:true,
  },
  {
    name:"Moon", tag:"Earth's Companion", radius:22,
    base:"#9e9e9e",
    texture:`repeating-linear-gradient(90deg,
      #bdbdbd 0%,#eeeeee 10%,#9e9e9e 20%,#757575 30%,
      #bdbdbd 40%,#e0e0e0 50%,#9e9e9e 60%,#616161 70%,
      #bdbdbd 80%,#eeeeee 90%,#9e9e9e 100%)`,
    light:"radial-gradient(circle at 34% 29%, rgba(255,255,255,.32) 0%, transparent 50%), radial-gradient(circle at 76% 73%, rgba(0,0,0,.72) 0%, transparent 46%), radial-gradient(circle at 45% 55%, rgba(80,80,80,.18) 0%, transparent 22%)",
    rpm:27, diameter:"3,474 km", moons:0, dist:"384,400 km from Earth",
    fact:"The only world beyond Earth where humans have walked. Its gravity drives our tides — and the gap between Earth and Moon is just wide enough to fit all 7 other planets lined up side by side.",
    rings:false, glow:false, isMoon:true,
  },
  {
    name:"Mercury", tag:"Smallest Planet", radius:30,
    base:"#757575",
    texture:`repeating-linear-gradient(90deg,
      #9e9e9e 0%,#616161 14%,#bdbdbd 28%,#757575 42%,
      #9e9e9e 56%,#616161 70%,#9e9e9e 84%,#616161 100%)`,
    light:"radial-gradient(circle at 34% 29%, rgba(255,255,255,.22) 0%, transparent 50%), radial-gradient(circle at 76% 73%, rgba(0,0,0,.65) 0%, transparent 46%)",
    rpm:58, diameter:"4,879 km", moons:0, dist:"57.9M km",
    fact:"The fastest planet — one orbit takes just 88 Earth days. Despite sitting closest to the Sun, it is not the hottest planet.",
    rings:false, glow:false,
  },
  {
    name:"Mars", tag:"The Red Planet", radius:46,
    base:"#b71c1c",
    texture:`repeating-linear-gradient(90deg,
      #c62828 0%,#8b1a1a 12%,#d32f2f 24%,#b71c1c 36%,
      #7f0000 48%,#c62828 60%,#b71c1c 72%,#8b1a1a 84%,#c62828 100%)`,
    light:"radial-gradient(circle at 34% 29%, rgba(255,200,150,.28) 0%, transparent 52%), radial-gradient(circle at 76% 72%, rgba(0,0,0,.60) 0%, transparent 46%)",
    rpm:24, diameter:"6,779 km", moons:2, dist:"227.9M km",
    fact:"Home to Olympus Mons — the tallest volcano in the Solar System at nearly 22 km, almost 3× the height of Everest.",
    rings:false, glow:false,
  },
  {
    name:"Venus", tag:"Hottest Planet", radius:71,
    base:"#e65100",
    texture:`repeating-linear-gradient(90deg,
      #fff8e1 0%,#ffcc02 8%,#ef6c00 18%,#ff9800 26%,
      #fff8e1 34%,#ffa000 42%,#e65100 52%,#ffcc02 62%,
      #fff8e1 70%,#ef6c00 80%,#ff9800 90%,#fff8e1 100%)`,
    light:"radial-gradient(circle at 34% 29%, rgba(255,255,200,.40) 0%, transparent 52%), radial-gradient(circle at 76% 72%, rgba(100,30,0,.50) 0%, transparent 46%)",
    rpm:243, diameter:"12,104 km", moons:0, dist:"108.2M km",
    fact:"At 465°C, hotter than Mercury. Its thick CO₂ blanket causes a runaway greenhouse effect. It also rotates backwards.",
    rings:false, glow:false,
  },
  {
    name:"Neptune", tag:"Ice Giant", radius:72,
    base:"#01579b",
    texture:`repeating-linear-gradient(90deg,
      #01579b 0%,#0277bd 10%,#0288d1 20%,#01579b 30%,
      #0d47a1 40%,#0288d1 50%,#01579b 60%,#002171 70%,
      #0288d1 80%,#0277bd 90%,#01579b 100%)`,
    light:"radial-gradient(circle at 34% 29%, rgba(150,220,255,.26) 0%, transparent 50%), radial-gradient(circle at 76% 72%, rgba(0,0,80,.60) 0%, transparent 48%)",
    rpm:16, diameter:"49,244 km", moons:16, dist:"4,495M km",
    fact:"The windiest world in the Solar System — storms howl at 2,100 km/h. Its vivid blue hue comes from atmospheric methane.",
    rings:false, glow:false,
  },
  {
    name:"Uranus", tag:"The Tilted Giant", radius:79,
    base:"#00897b",
    texture:`repeating-linear-gradient(90deg,
      #80cbc4 0%,#00897b 14%,#4db6ac 28%,#80cbc4 42%,
      #00897b 56%,#b2dfdb 64%,#00897b 78%,#4db6ac 90%,#80cbc4 100%)`,
    light:"radial-gradient(circle at 34% 29%, rgba(200,255,250,.28) 0%, transparent 52%), radial-gradient(circle at 76% 72%, rgba(0,40,36,.55) 0%, transparent 48%)",
    rpm:17, diameter:"50,724 km", moons:28, dist:"2,872M km",
    fact:"Tilted 98° on its axis — essentially rolling around the Sun on its side. A cataclysmic ancient collision is the likely cause.",
    rings:true, ringColor:"rgba(140,215,205,.55)", ringThick:5, glow:false,
  },
  {
    name:"Saturn", tag:"Lord of the Rings", radius:93,
    base:"#e65100",
    texture:`repeating-linear-gradient(90deg,
      #fff9c4 0%,#f9a825 6%,#e65100 12%,#f9a825 18%,#fff9c4 24%,
      #ef6c00 30%,#f9a825 36%,#fff9c4 42%,#e65100 48%,
      #f9a825 54%,#fff9c4 60%,#ef6c00 66%,#f9a825 72%,#fff9c4 78%,
      #e65100 84%,#f9a825 90%,#fff9c4 100%)`,
    light:"radial-gradient(circle at 34% 29%, rgba(255,255,200,.35) 0%, transparent 52%), radial-gradient(circle at 76% 72%, rgba(80,30,0,.50) 0%, transparent 48%)",
    rpm:10, diameter:"116,460 km", moons:146, dist:"1,432M km",
    fact:"Its iconic rings stretch 282,000 km wide yet are barely 10 m thick — made almost entirely of ice and rock.",
    rings:true, ringColor:"rgba(210,185,130,.78)", ringThick:13, glow:false,
  },
  {
    name:"Jupiter", tag:"King of Planets", radius:124,
    base:"#ef6c00",
    texture:`repeating-linear-gradient(90deg,
      #ffe0b2 0%,#ef6c00 5%,#bf360c 10%,#ef6c00 15%,#ffe0b2 20%,
      #e64a19 25%,#ef6c00 30%,#ffe0b2 35%,#bf360c 40%,
      #ff8a65 45%,#e64a19 50%,#ffe0b2 55%,#ef6c00 60%,
      #bf360c 65%,#ffe0b2 70%,#ef6c00 75%,#e64a19 80%,
      #ffe0b2 85%,#bf360c 90%,#ef6c00 95%,#ffe0b2 100%)`,
    light:"radial-gradient(circle at 34% 29%, rgba(255,230,180,.22) 0%, transparent 52%), radial-gradient(circle at 76% 72%, rgba(60,15,0,.55) 0%, transparent 48%)",
    rpm:10, diameter:"139,820 km", moons:95, dist:"778.5M km",
    fact:"The Great Red Spot — a storm larger than Earth — has raged for at least 350 years. Jupiter is 2.5× the mass of all other planets combined.",
    rings:false, glow:false,
  },
  {
    name:"The Sun", tag:"Our Star", radius:160,
    base:"#ff9800",
    texture:`repeating-linear-gradient(90deg,
      #ffeb3b 0%,#ffa000 8%,#ff6f00 16%,#ffa000 24%,
      #ffeb3b 32%,#ff9800 40%,#ff6f00 48%,#ffeb3b 56%,
      #ffa000 64%,#ff6f00 72%,#ffeb3b 80%,#ff9800 88%,#ffeb3b 100%)`,
    light:"radial-gradient(circle at 34% 30%, rgba(255,255,220,.55) 0%, transparent 58%), radial-gradient(circle at 68% 64%, rgba(180,50,0,.18) 0%, transparent 38%)",
    rpm:25, diameter:"1,392,700 km", moons:0, dist:"— (centre)",
    fact:"Contains 99.86% of all mass in the Solar System. At its core, 620 million tonnes of hydrogen fuse into helium every single second.",
    rings:false, glow:true, isSun:true,
  },
];

const PANO_NAMES = ["The Sun","Mercury","Venus","Earth","Moon","Mars","Jupiter","Saturn","Uranus","Neptune"];
const PANO_R_MAP = {"The Sun":36,"Mercury":7,"Venus":13,"Earth":14,"Moon":5,"Mars":10,"Jupiter":28,"Saturn":25,"Uranus":17,"Neptune":16};
const PANORAMA   = PANO_NAMES.map(n => ({ ...PLANETS.find(p => p.name === n), panR: PANO_R_MAP[n] }));

// Real axial tilts in degrees (angle from perpendicular to orbital plane)
const TILT_MAP = {
  "Mercury": 0.03, "Venus": 177.4, "Earth": 23.4,  "Moon": 6.7,
  "Mars": 25.2, "Jupiter": 3.1, "Saturn": 26.7,
  "Uranus": 97.8, "Neptune": 28.3, "The Sun": 7.25,
};

const STARS = Array.from({ length: 240 }, (_,i) => ({
  id:i,
  x:(Math.random()*100).toFixed(2), y:(Math.random()*100).toFixed(2),
  r:(Math.random()*1.5+0.4).toFixed(1),
  op:(Math.random()*0.5+0.2).toFixed(2),
  dur:(Math.random()*3+2).toFixed(1),
  del:(Math.random()*5).toFixed(1),
}));

function Sphere({ p, R }) {
  const shadow = p.glow ? undefined
    : `inset -${R*.26}px -${R*.12}px ${R*.42}px rgba(0,0,0,.70), inset ${R*.07}px ${R*.07}px ${R*.14}px rgba(255,255,255,.07)`;
  return (
    <div style={{
      width:R*2, height:R*2, borderRadius:"50%",
      overflow:"hidden", position:"relative", flexShrink:0,
      boxShadow:shadow,
      animation: p.glow ? "sunGlow 3.5s ease-in-out infinite" : undefined,
    }}>
      <div style={{ position:"absolute", inset:0, background:p.base }} />
      <div style={{
        position:"absolute", width:"200%", height:"100%",
        background:p.texture,
        animation:`scrollTexture ${p.rpm}s linear infinite`,
      }} />
      <div style={{ position:"absolute", inset:0, background:p.light }} />
    </div>
  );
}

function Ring({ R, color, thick, front }) {
  const W = R * 2 + R * 1.8;
  const H = W * 0.27;
  const base = {
    position:"absolute", width:W, height:H, borderRadius:"50%",
    top:"50%", left:"50%",
    transform:"translate(-50%,-50%) rotateX(72deg)",
    pointerEvents:"none",
  };
  if (!front) return <div style={{ ...base, border:`${thick}px solid ${color}`, zIndex:0 }} />;
  return (
    <div style={{
      ...base,
      borderTop:`${thick}px solid ${color}`,
      borderLeft:`${thick}px solid ${color}`,
      borderRight:`${thick}px solid ${color}`,
      borderBottom:"none", zIndex:3,
    }} />
  );
}

function PlanetScene({ planet, active, scale }) {
  const R = Math.round(planet.radius * scale);
  const ringThick = planet.rings ? Math.max(2, Math.round(planet.ringThick * scale)) : 0;
  const tilt = TILT_MAP[planet.name] ?? 0;

  return (
    <div className={`planet-scene${active ? " active" : ""}`}>
      {/* TOP — planet */}
      <div style={{
        flex:"0 0 52%",
        display:"flex", alignItems:"center", justifyContent:"center",
      }}>
        {/* Float wrapper */}
        <div style={{ position:"relative", animation: active ? "float 5s ease-in-out infinite" : undefined }}>

          {/* Tilt label — stays upright above the planet */}
          <div style={{
            position:"absolute",
            bottom: R + 22,
            left:"50%", transform:"translateX(-50%)",
            fontFamily:"'Space Mono',monospace",
            fontSize:9, letterSpacing:1,
            color:"rgba(255,255,255,.38)",
            whiteSpace:"nowrap", zIndex:5,
          }}>
            {tilt < 0.1 ? "no tilt" : `${tilt}° axial tilt`}
          </div>

          {/* Tilted wrapper — planet + rings + axis line all tilt together */}
          <div style={{ position:"relative", transform:`rotate(${tilt}deg)`, transition:"transform .8s ease" }}>

            {/* Axis line */}
            <div style={{
              position:"absolute",
              width:2, height: R * 2 + 34,
              background:"linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,.32) 18%, rgba(255,255,255,.32) 82%, rgba(255,255,255,0) 100%)",
              left:"50%", top:"50%",
              transform:"translate(-50%,-50%)",
              borderRadius:1, zIndex:4, pointerEvents:"none",
            }} />

            {planet.rings && <Ring R={R} color={planet.ringColor} thick={ringThick} front={false} />}
            <Sphere p={planet} R={R} />
            {planet.rings && <Ring R={R} color={planet.ringColor} thick={ringThick} front={true} />}
          </div>
        </div>
      </div>

      {/* BOTTOM — info; keyed on name so animation replays each planet */}
      {active && (
        <div style={{ flex:"0 0 48%", overflowY:"auto", display:"flex", justifyContent:"center" }}>
        <div key={planet.name} style={{
          width:"100%", maxWidth:580,
          padding:"10px 26px 18px",
          animation:"infoIn .5s ease both",
          animationDelay:".08s",
        }}>
          <div style={{
            fontFamily:"'Space Mono',monospace",
            fontSize:9, letterSpacing:3.5,
            textTransform:"uppercase", color:"rgba(255,255,255,.38)", marginBottom:5,
          }}>
            {planet.tag}
          </div>
          <div style={{
            fontFamily:"'Orbitron',sans-serif",
            fontSize: R > 75 ? 26 : 32,
            fontWeight:900, lineHeight:1, marginBottom:10,
            background: planet.glow
              ? "linear-gradient(135deg,#fff9c4,#ffa726)"
              : "linear-gradient(135deg,#fff 60%,rgba(255,255,255,.5))",
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
          }}>
            {planet.name}
          </div>
          <p style={{
            fontFamily:"'Space Mono',monospace",
            fontSize:11, lineHeight:1.75,
            color:"rgba(255,255,255,.58)", marginBottom:12,
          }}>
            {planet.fact}
          </p>
          {[
            ["Diameter",       planet.diameter],
            ["Moons",          planet.moons],
            ["Dist. from Sun", planet.dist],
          ].map(([l,v]) => (
            <div key={l} style={{
              display:"flex", justifyContent:"space-between",
              borderBottom:"1px solid rgba(255,255,255,.09)", padding:"5px 0",
            }}>
              <span style={{ fontFamily:"'Space Mono',monospace", fontSize:10, color:"rgba(255,255,255,.35)" }}>{l}</span>
              <span style={{ fontFamily:"'Space Mono',monospace", fontSize:10, color:"rgba(255,255,255,.80)" }}>{v}</span>
            </div>
          ))}
          {planet.isIntro && (
            <p style={{
              fontFamily:"'Space Mono',monospace",
              fontSize:9, color:"rgba(255,255,255,.22)",
              marginTop:12, letterSpacing:2,
            }}>↓ SCROLL TO EXPLORE</p>
          )}
          {planet.isMoon && <MoonDiagram />}
        </div>
        </div>
      )}
      {!active && <div style={{ flex:"0 0 48%" }} />}
    </div>
  );
}

/* ── Moon diagram: all 7 planets fit in the Earth–Moon gap ── */
const DIAGRAM_PLANETS = [
  { name:"Mercury", km:4879,   color:"#bdbdbd" },
  { name:"Venus",   km:12104,  color:"#ffa726" },
  { name:"Mars",    km:6779,   color:"#ef5350" },
  { name:"Jupiter", km:139820, color:"#ff8a65" },
  { name:"Saturn",  km:116460, color:"#ffd54f" },
  { name:"Uranus",  km:50724,  color:"#80cbc4" },
  { name:"Neptune", km:49244,  color:"#42a5f5" },
];
const GAP_KM   = 384400; // avg Earth–Moon distance
const TOTAL_KM = DIAGRAM_PLANETS.reduce((s,p) => s + p.km, 0); // 380,010
const SPARE_KM = GAP_KM - TOTAL_KM; // 4,390

function MoonDiagram() {
  return (
    <div style={{ marginTop:14 }}>
      {/* Header */}
      <div style={{
        fontFamily:"'Space Mono',monospace",
        fontSize:9, letterSpacing:2,
        color:"rgba(255,255,255,.38)", textTransform:"uppercase",
        marginBottom:10,
      }}>
        All 7 planets fit in the gap
      </div>

      {/* Earth ←—— gap ——→ Moon */}
      <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:6 }}>
        <span style={{ fontSize:14 }}>🌍</span>
        <div style={{ flex:1, position:"relative", height:24 }}>
          {/* Ghost bar = full gap */}
          <div style={{
            position:"absolute", inset:0,
            background:"rgba(255,255,255,.08)", borderRadius:3,
          }} />
          {/* Coloured planet segments */}
          <div style={{
            position:"absolute", top:0, left:0, height:"100%",
            width:`${(TOTAL_KM / GAP_KM) * 100}%`,
            display:"flex", borderRadius:"3px 0 0 3px", overflow:"hidden",
          }}>
            {DIAGRAM_PLANETS.map(p => (
              <div key={p.name} title={`${p.name}: ${p.km.toLocaleString()} km`} style={{
                width:`${(p.km / TOTAL_KM) * 100}%`,
                background: p.color,
                minWidth: p.km < 10000 ? 3 : undefined,
              }} />
            ))}
          </div>
          {/* Spare gap highlight */}
          <div style={{
            position:"absolute", top:0, height:"100%",
            left:`${(TOTAL_KM / GAP_KM) * 100}%`,
            right:0,
            background:"rgba(255,255,255,.04)",
            borderRadius:"0 3px 3px 0",
          }} />
        </div>
        <span style={{ fontSize:14 }}>🌑</span>
      </div>

      {/* Planet name labels */}
      <div style={{
        display:"flex", width:`${(TOTAL_KM / GAP_KM) * 100}%`,
        marginLeft:26, gap:0, marginBottom:8,
      }}>
        {DIAGRAM_PLANETS.map(p => (
          <div key={p.name} style={{
            width:`${(p.km / TOTAL_KM) * 100}%`,
            fontFamily:"'Space Mono',monospace",
            fontSize:7, color: p.color,
            overflow:"hidden", whiteSpace:"nowrap",
            minWidth: p.km < 20000 ? 0 : undefined,
            opacity: p.km < 10000 ? 0 : 1,
          }}>
            {p.name[0]}
          </div>
        ))}
      </div>

      {/* Footer stats */}
      <div style={{
        display:"flex", justifyContent:"space-between",
        fontFamily:"'Space Mono',monospace",
        fontSize:8, color:"rgba(255,255,255,.28)",
      }}>
        <span>Planets: {TOTAL_KM.toLocaleString()} km</span>
        <span>Spare: {SPARE_KM.toLocaleString()} km</span>
      </div>
    </div>
  );
}

function MiniPlanet({ p, R, delay, cellH }) {
  const rt = p.rings ? Math.max(1.5, p.ringThick * (R / p.radius)) : 0;
  return (
    <div style={{
      display:"flex", flexDirection:"column", alignItems:"center",
      justifyContent:"flex-end",
      height: cellH,
      gap:6,
      animation:`panIn .55s ease both`, animationDelay:`${delay}s`,
    }}>
      <div style={{
        position:"relative",
        width: p.rings ? R*2+R*1.8 : R*2,
        height: p.rings ? R*2+R*1.8 : R*2,
        display:"flex", alignItems:"center", justifyContent:"center",
      }}>
        {p.rings && <Ring R={R} color={p.ringColor} thick={rt} front={false} />}
        <Sphere p={p} R={R} />
        {p.rings && <Ring R={R} color={p.ringColor} thick={rt} front={true} />}
      </div>
      <div style={{
        fontFamily:"'Space Mono',monospace",
        fontSize:9, color:"rgba(255,255,255,.55)",
        textAlign:"center", letterSpacing:1,
      }}>
        {p.name === "The Sun" ? "Sun" : p.name}
      </div>
    </div>
  );
}

function PanoramaScene({ active, scale }) {
  const s = Math.min(scale, 0.82);
  // Cell height = tallest item (Saturn rings + label + gap)
  const satR  = Math.round(PANO_R_MAP["Saturn"] * s);
  const cellH = Math.round(satR * 3.8 + 22);

  return (
    <div className={`planet-scene${active ? " active" : ""}`}
      style={{ alignItems:"center", justifyContent:"center", padding:"0 16px" }}
    >
      {active && (
        <div key="panorama" style={{
          display:"flex", flexDirection:"column", alignItems:"center",
          width:"100%", animation:"infoIn .5s ease both",
        }}>
          <div style={{
            fontFamily:"'Space Mono',monospace",
            fontSize:9, letterSpacing:4, color:"rgba(255,255,255,.32)",
            textTransform:"uppercase", marginBottom:8,
          }}>The Solar System</div>
          <div style={{
            fontFamily:"'Orbitron',sans-serif",
            fontSize:20, fontWeight:900, marginBottom:28,
            background:"linear-gradient(135deg,#fff 60%,rgba(255,255,255,.45))",
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent",
          }}>All Worlds, Aligned</div>

          <div style={{
            display:"flex", alignItems:"flex-end",
            justifyContent:"center", flexWrap:"wrap",
            gap:"6px 10px", width:"100%",
          }}>
            {PANORAMA.map((p,i) => (
              <MiniPlanet key={p.name} p={p} R={Math.round(p.panR * s)} delay={i*0.07} cellH={cellH} />
            ))}
          </div>

          <p style={{
            fontFamily:"'Space Mono',monospace",
            fontSize:9, color:"rgba(255,255,255,.2)",
            marginTop:20, letterSpacing:2,
          }}>SCROLL UP TO REVISIT</p>
        </div>
      )}
    </div>
  );
}

/* ── Orbit scene ── */
const SUN_PLANET  = PLANETS.find(p => p.name === "The Sun");
const ORBIT_CONFIG = [
  { key:"mercury", planet:PLANETS.find(p=>p.name==="Mercury"), r:34,  period:8000,   label:"Mercury" },
  { key:"venus",   planet:PLANETS.find(p=>p.name==="Venus"),   r:52,  period:13000,  label:"Venus"   },
  { key:"earth",   planet:PLANETS.find(p=>p.name==="Earth"),   r:70,  period:16000,  label:"Earth"   },
  { key:"moon",    planet:PLANETS.find(p=>p.name==="Moon"),    r:0,   period:2000,   label:"",       isMoon:true, moonR:11 },
  { key:"mars",    planet:PLANETS.find(p=>p.name==="Mars"),    r:88,  period:22000,  label:"Mars"    },
  { key:"jupiter", planet:PLANETS.find(p=>p.name==="Jupiter"), r:112, period:40000,  label:"Jupiter" },
  { key:"saturn",  planet:PLANETS.find(p=>p.name==="Saturn"),  r:133, period:65000,  label:"Saturn"  },
  { key:"uranus",  planet:PLANETS.find(p=>p.name==="Uranus"),  r:151, period:90000,  label:"Uranus"  },
  { key:"neptune", planet:PLANETS.find(p=>p.name==="Neptune"), r:163, period:120000, label:"Neptune" },
];

const DISC_TILT = 72;

function OrbitScene({ active, orbitScale }) {
  const refs   = useRef({});
  const rafRef = useRef(null);
  const os = orbitScale;

  useEffect(() => {
    if (!active) { cancelAnimationFrame(rafRef.current); return; }
    const t0 = Date.now();
    let earthX = 0, earthY = 0;
    const tick = () => {
      const t = Date.now() - t0;
      ORBIT_CONFIG.forEach(o => {
        const el = refs.current[o.key];
        if (!el) return;
        if (o.isMoon) {
          const a = (t / o.period) * Math.PI * 2;
          const mx = earthX + Math.cos(a) * o.moonR * os;
          const my = earthY + Math.sin(a) * o.moonR * os;
          el.style.transform = `translate3d(${mx.toFixed(1)}px,${my.toFixed(1)}px,0) rotateX(-${DISC_TILT}deg)`;
        } else {
          const a = (t / o.period) * Math.PI * 2;
          const x = Math.cos(a) * o.r * os;
          const y = Math.sin(a) * o.r * os;
          if (o.key === "earth") { earthX = x; earthY = y; }
          el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotateX(-${DISC_TILT}deg)`;
        }
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, os]);

  const sunR = Math.round(22 * os);

  return (
    <div className={`planet-scene${active ? " active" : ""}`}
      style={{ flexDirection:"column", alignItems:"center", justifyContent:"center" }}
    >
      {active && (
        <>
          <div style={{ textAlign:"center", paddingTop:24, paddingBottom:12, zIndex:2, flexShrink:0 }}>
            <div style={{ fontFamily:"'Space Mono',monospace", fontSize:9, letterSpacing:4, color:"rgba(255,255,255,.32)", textTransform:"uppercase", marginBottom:6 }}>
              The Solar System
            </div>
            <div style={{ fontFamily:"'Orbitron',sans-serif", fontSize:18, fontWeight:900, background:"linear-gradient(135deg,#fff 60%,rgba(255,255,255,.45))", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>
              In Motion
            </div>
          </div>

          <div style={{ position:"relative", flex:1, width:"100%", display:"flex", alignItems:"center", justifyContent:"center", overflow:"visible", perspective:"280px" }}>
            <div style={{ position:"relative", width:"100%", height:"100%", display:"flex", alignItems:"center", justifyContent:"center", transform:`rotateX(${DISC_TILT}deg)`, transformOrigin:"center 60%", transformStyle:"preserve-3d" }}>
              <div style={{ position:"absolute", width:163*os*2.2, height:163*os*2.2, borderRadius:"50%", background:"radial-gradient(ellipse, rgba(255,160,40,.07) 0%, rgba(255,100,0,.04) 45%, transparent 70%)", zIndex:0, pointerEvents:"none" }} />
              {ORBIT_CONFIG.filter(o => !o.isMoon).map(o => (
                <div key={o.key} style={{ position:"absolute", width:o.r*os*2, height:o.r*os*2, borderRadius:"50%", border:"1px solid rgba(255,255,255,.14)", pointerEvents:"none" }} />
              ))}
              <div style={{ position:"absolute", left:"50%", top:"50%", marginLeft:-sunR, marginTop:-sunR, width:sunR*2, height:sunR*2, zIndex:1, transform:`rotateX(-${DISC_TILT}deg)` }}>
                <Sphere p={SUN_PLANET} R={sunR} />
              </div>
              {ORBIT_CONFIG.map(o => {
                const pR = o.isMoon ? Math.max(3, Math.round(4*os)) : Math.max(3, Math.round(o.planet.radius*0.09*os));
                return (
                  <div key={o.key} ref={el => refs.current[o.key] = el}
                    style={{ position:"absolute", left:"50%", top:"50%", marginLeft:-pR, marginTop:-pR, width:pR*2, height:pR*2, zIndex:2 }}
                  >
                    <Sphere p={o.planet} R={pR} />
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display:"flex", flexWrap:"wrap", justifyContent:"center", gap:"6px 14px", padding:"10px 20px 20px", flexShrink:0 }}>
            {ORBIT_CONFIG.filter(o => o.label).map(o => {
              const col = o.planet.glow ? "#ffa726" : o.key==="earth" ? "#42a5f5" : o.planet.base;
              return (
                <div key={o.key} style={{ display:"flex", alignItems:"center", gap:5 }}>
                  <div style={{ width:6, height:6, borderRadius:"50%", background:col, flexShrink:0 }} />
                  <span style={{ fontFamily:"'Space Mono',monospace", fontSize:8, color:"rgba(255,255,255,.45)", letterSpacing:1 }}>{o.label}</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

export default function SolarSystem() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [scale, setScale]         = useState(0.52);
  const [orbitScale, setOrbitScale] = useState(0.9);
  const scrollRef  = useRef(null);
  const sectionsRef = useRef([]);

  useEffect(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const fitScale   = (h * 0.52 * 0.44) / 160;
    const widthScale = (w * 0.40) / 160;
    setScale(Math.min(fitScale, widthScale, 1.0));
    setOrbitScale(Math.min(1.8, Math.max(0.82, Math.min(w, h) / 420)));
  }, []);

  useEffect(() => {
    const root = scrollRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(e => {
          if (e.isIntersecting && e.intersectionRatio >= 0.55)
            setActiveIdx(parseInt(e.target.dataset.idx, 10));
        });
      },
      { root, threshold: 0.55 }
    );
    sectionsRef.current.forEach(el => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const PANO_IDX  = PLANETS.length;
  const ORBIT_IDX = PLANETS.length + 1;
  const isPano  = activeIdx === PANO_IDX;
  const isOrbit = activeIdx === ORBIT_IDX;

  return (
    <div style={{ width:"100%", height:"100vh", position:"relative", background:"#02030a" }}>
      <style>{CSS}</style>

      {/* Scroll layer */}
      <div ref={scrollRef} className="snap-scroll"
        style={{ position:"absolute", inset:0, zIndex:20 }}
      >
        {[...PLANETS, { name:"_pano" }, { name:"_orbit" }].map((_,i) => (
          <div key={i} className="snap-section" data-idx={i}
            style={{ height:"100vh" }}
            ref={el => { sectionsRef.current[i] = el; }}
          />
        ))}
      </div>

      {/* Visual layer */}
      <div style={{ position:"absolute", inset:0, zIndex:0, overflow:"hidden" }}>
        {/* Nebula */}
        <div style={{
          position:"absolute", inset:0,
          background:`
            radial-gradient(ellipse at 18% 48%, rgba(40,0,80,.48) 0%, transparent 48%),
            radial-gradient(ellipse at 82% 18%, rgba(0,20,70,.35) 0%, transparent 42%),
            radial-gradient(ellipse at 55% 82%, rgba(0,50,40,.22) 0%, transparent 40%)`,
        }} />

        {/* Stars */}
        {STARS.map(s => (
          <div key={s.id} style={{
            position:"absolute", left:`${s.x}%`, top:`${s.y}%`,
            width:s.r, height:s.r, borderRadius:"50%", background:"#fff",
            opacity:s.op,
            animation:`twinkle ${s.dur}s ${s.del}s ease-in-out infinite alternate`,
          }} />
        ))}

        {/* Planet scenes */}
        {PLANETS.map((p,i) => (
          <PlanetScene key={p.name} planet={p} active={i === activeIdx} scale={scale} />
        ))}
        <PanoramaScene active={isPano} scale={scale} />
        <OrbitScene active={isOrbit} orbitScale={orbitScale} />

        {/* Nav dots */}
        <div style={{
          position:"absolute", right:14, top:"50%",
          transform:"translateY(-50%)",
          display:"flex", flexDirection:"column", gap:7, zIndex:5,
        }}>
          {[...PLANETS.map((_,i)=>i), PANO_IDX, ORBIT_IDX].map(i => {
            const on = i === activeIdx;
            return (
              <div key={i} style={{
                width:on?7:5, height:on?7:5, borderRadius:"50%",
                background: on ? "#fff" : "rgba(255,255,255,.25)",
                transition:"all .3s",
              }} />
            );
          })}
        </div>

        {/* Scroll hint */}
        {activeIdx === 0 && (
          <div style={{
            position:"absolute", bottom:22, left:"50%",
            animation:"hintBounce 1.9s ease-in-out infinite",
            display:"flex", flexDirection:"column", alignItems:"center", gap:6,
            pointerEvents:"none",
          }}>
            <span style={{
              fontFamily:"'Space Mono',monospace",
              fontSize:9, letterSpacing:3,
              color:"rgba(255,255,255,.32)", textTransform:"uppercase",
            }}>Scroll</span>
            <div style={{
              width:18, height:28,
              border:"1.5px solid rgba(255,255,255,.24)",
              borderRadius:9, display:"flex",
              justifyContent:"center", paddingTop:5,
            }}>
              <div style={{ width:3, height:6, borderRadius:2, background:"rgba(255,255,255,.42)" }} />
            </div>
          </div>
        )}

        {/* Top-right planet label */}
        {!isPano && !isOrbit && (
          <div style={{
            position:"absolute", top:18, right:28,
            fontFamily:"'Orbitron',sans-serif",
            fontSize:9, letterSpacing:3,
            color:"rgba(255,255,255,.18)", textTransform:"uppercase",
          }}>
            {PLANETS[activeIdx]?.name}
          </div>
        )}
      </div>
    </div>
  );
}
