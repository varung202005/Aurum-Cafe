import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useEffect, useMemo } from "react";
import * as THREE from "three";

// ─── Stats data ────────────────────────────────────────────────────────────
const stats = [
  { value: "6+",  label: "Years of Craft"    },
  { value: "34",  label: "Single Origins"    },
  { value: "12",  label: "Michelin-Cited"    },
  { value: "98%", label: "Guest Return Rate" },
];

// ─── Shared materials (created once) ──────────────────────────────────────
const MAT = {
  ceramic:    new THREE.MeshStandardMaterial({ color: "#1a1108", metalness: 0.1, roughness: 0.8 }),
  gold:       new THREE.MeshStandardMaterial({ color: "#c9a84c", emissive: "#c9a84c", emissiveIntensity: 0.18, metalness: 0.7, roughness: 0.3 }),
  goldRim:    new THREE.MeshStandardMaterial({ color: "#d4b060", emissive: "#d4b060", emissiveIntensity: 0.25, metalness: 0.9, roughness: 0.2 }),
  coffeeFill: new THREE.MeshStandardMaterial({ color: "#3d1f08", roughness: 0.9 }),
  steam:      new THREE.MeshStandardMaterial({ color: "#c9a84c", emissive: "#c9a84c", emissiveIntensity: 0.5, transparent: true, opacity: 0.35 }),
};

// ─── Lathe profile points for mug body ────────────────────────────────────
function buildLathePoints() {
  const pts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const y = t * 2.2 - 0.8;
    let r;
    if      (t < 0.05) r = 0.72;
    else if (t < 0.12) r = 0.68 + (0.78 - 0.68) * ((t - 0.05) / 0.07);
    else if (t > 0.88) r = 0.78 + (0.72 - 0.78) * ((t - 0.88) / 0.12);
    else               r = 0.80 - 0.04 * Math.sin(t * Math.PI);
    pts.push(new THREE.Vector2(r, y));
  }
  return pts;
}

// ─── 3-D Mug group ─────────────────────────────────────────────────────────
function MugGroup() {
  const group = useRef();
  const drag  = useRef({ active: false, lastX: 0, velY: 0, rotY: 0 });

  // Handle D-curve
  const handleCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.82,  0.7,  0),
        new THREE.Vector3(1.45,  0.7,  0),
        new THREE.Vector3(1.65,  0.35, 0),
        new THREE.Vector3(1.65,  0.0,  0),
        new THREE.Vector3(1.65, -0.35, 0),
        new THREE.Vector3(1.45, -0.55, 0),
        new THREE.Vector3(0.82, -0.55, 0),
      ]),
    []
  );

  // Steam wisps
  const steamCurves = useMemo(
    () =>
      [-0.22, 0, 0.22].map(
        (sx) =>
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(sx,        1.50, 0),
            new THREE.Vector3(sx + 0.12, 1.90, 0),
            new THREE.Vector3(sx - 0.10, 2.25, 0),
            new THREE.Vector3(sx + 0.08, 2.60, 0),
          ])
      ),
    []
  );

  const lathePoints = useMemo(buildLathePoints, []);

  // Drag listeners — attached to the renderer canvas
  useEffect(() => {
    const canvas = document.querySelector("#mug-canvas canvas");
    if (!canvas) return;
    const d = drag.current;

    const onDown = (e) => {
      d.active = true;
      d.lastX  = e.clientX ?? e.touches?.[0].clientX;
      d.velY   = 0;
      canvas.style.cursor = "grabbing";
    };
    const onUp = () => {
      d.active = false;
      canvas.style.cursor = "grab";
    };
    const onMove = (e) => {
      if (!d.active) return;
      const x   = e.clientX ?? e.touches?.[0].clientX;
      d.velY    = (x - d.lastX) * 0.012;
      d.rotY   += d.velY;
      d.lastX   = x;
    };

    canvas.addEventListener("mousedown",  onDown);
    canvas.addEventListener("touchstart", onDown, { passive: true });
    window.addEventListener("mouseup",    onUp);
    window.addEventListener("touchend",   onUp);
    window.addEventListener("mousemove",  onMove);
    window.addEventListener("touchmove",  onMove, { passive: true });

    return () => {
      canvas.removeEventListener("mousedown",  onDown);
      canvas.removeEventListener("touchstart", onDown);
      window.removeEventListener("mouseup",    onUp);
      window.removeEventListener("touchend",   onUp);
      window.removeEventListener("mousemove",  onMove);
      window.removeEventListener("touchmove",  onMove);
    };
  }, []);

  useFrame((state) => {
    const d = drag.current;
    if (!d.active) {
      d.rotY += 0.005;
      d.velY *= 0.9;
    } else {
      d.rotY += d.velY;
      d.velY *= 0.85;
    }
    if (group.current) {
      group.current.rotation.y = d.rotY;
      group.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.04;
    }
  });

  return (
    <group ref={group}>
      {/* ── Saucer ── */}
      <mesh position={[0, -1.0, 0]} material={MAT.ceramic}>
        <cylinderGeometry args={[1.6, 1.4, 0.12, 64]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.92, 0]} material={MAT.goldRim}>
        <torusGeometry args={[1.5, 0.04, 12, 80]} />
      </mesh>

      {/* ── Mug body ── */}
      <mesh material={MAT.ceramic}>
        <latheGeometry args={[lathePoints, 64]} />
      </mesh>

      {/* ── Rim band ── */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 1.42, 0]} material={MAT.goldRim}>
        <torusGeometry args={[0.72, 0.03, 12, 80]} />
      </mesh>

      {/* ── Base band ── */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.78, 0]} material={MAT.goldRim}>
        <torusGeometry args={[0.69, 0.025, 12, 80]} />
      </mesh>

      {/* ── Mid stripe ── */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.5, 0]} material={MAT.goldRim}>
        <torusGeometry args={[0.81, 0.018, 8, 80]} />
      </mesh>

      {/* ── Handle ── */}
      <mesh material={MAT.gold}>
        <tubeGeometry args={[handleCurve, 40, 0.085, 10, false]} />
      </mesh>

      {/* ── Coffee surface ── */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.35, 0]} material={MAT.coffeeFill}>
        <circleGeometry args={[0.62, 48]} />
      </mesh>

      {/* ── Steam wisps ── */}
      {steamCurves.map((curve, i) => (
        <mesh key={i} material={MAT.steam}>
          <tubeGeometry args={[curve, 20, 0.022, 6, false]} />
        </mesh>
      ))}
    </group>
  );
}

// ─── Canvas wrapper ─────────────────────────────────────────────────────────
function CoffeeScene() {
  return (
    <Canvas
      id="mug-canvas"
      camera={{ position: [0, 1.5, 6], fov: 45 }}
      style={{ cursor: "grab" }}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[4,  5,  5]}  intensity={4}   color="#ffd090" />
      <pointLight position={[-4, 2,  3]}  intensity={1.5} color="#c9a84c" />
      <pointLight position={[0, -3, -5]}  intensity={1.0} color="#442200" />
      <MugGroup />
    </Canvas>
  );
}

// ─── Main Story section ─────────────────────────────────────────────────────
export default function Story() {
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) =>
          e.target.classList.toggle("visible", e.isIntersecting)
        ),
      { threshold: 0.15 }
    );
    sectionRef.current
      ?.querySelectorAll(".reveal")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="story"
      ref={sectionRef}
      className="py-36 px-6 relative overflow-hidden"
      style={{ background: "#0f0a06" }}
    >
      {/* Background texture lines */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(201,168,76,0.03) 0px, rgba(201,168,76,0.03) 1px, transparent 1px, transparent 120px)",
        }}
      />

      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">

          {/* ── Left — 3D Visual ── */}
          <div className="relative reveal">
            <div
              className="relative w-full aspect-[4/5] overflow-hidden"
              style={{
                background:
                  "linear-gradient(145deg, #1a1108 0%, #2a1d10 40%, #3d2b18 70%, #c9a84c22 100%)",
              }}
            >
              {/* 3D Mug fills the card */}
              <div className="absolute inset-0" id="mug-canvas">
                <CoffeeScene />
              </div>

              {/* Floating quote */}
              <div className="absolute bottom-8 left-8 right-8 pointer-events-none">
                <div className="gold-line mb-4" />
                <p
                  className="font-display italic text-2xl font-light"
                  style={{ color: "#c9a84c" }}
                >
                  "Coffee is not just a drink. It is a ritual of presence."
                </p>
                <p
                  className="font-body text-xs tracking-widest mt-3"
                  style={{ color: "rgba(201,168,76,0.5)" }}
                >
                  — ARJUN MEHTA, FOUNDER
                </p>
              </div>
            </div>

            {/* Est. badge */}
            <div
              className="absolute -top-6 -right-6 w-28 h-28 flex items-center justify-center"
              style={{ background: "#c9a84c", borderRadius: "50%" }}
            >
              <div className="text-center">
                <div
                  className="font-display text-3xl font-light"
                  style={{ color: "#0f0a06", lineHeight: 1 }}
                >
                  19
                </div>
                <div
                  className="font-body text-[9px] tracking-widest uppercase"
                  style={{ color: "#0f0a06" }}
                >
                  est.
                </div>
              </div>
            </div>
          </div>

          {/* ── Right — Text ── */}
          <div className="flex flex-col gap-8">
            <div className="reveal">
              <p
                className="font-body text-[10px] tracking-[0.5em] uppercase mb-5"
                style={{ color: "#c9a84c" }}
              >
                Our Story
              </p>
              <h2
                className="font-display font-light leading-tight mb-6"
                style={{
                  fontSize: "clamp(2.2rem, 5vw, 4rem)",
                  letterSpacing: "-0.02em",
                }}
              >
                Born from a
                <br />
                <span className="italic" style={{ color: "#c9a84c" }}>
                  deep reverence
                </span>
                <br />
                for the bean
              </h2>
            </div>

            <div className="reveal" style={{ transitionDelay: "0.15s" }}>
              <p
                className="font-body font-light leading-relaxed text-base"
                style={{ color: "rgba(250,248,243,0.6)", lineHeight: "1.9" }}
              >
                Aurum was born in 2019 from a simple obsession — to bring the
                world's rarest single-origin coffees to a setting worthy of
                their complexity. Our founder Arjun Mehta spent three years
                travelling through Ethiopia, Colombia, and Yunnan, forming
                direct relationships with small-batch farmers before opening
                our doors in Lodhi Colony.
              </p>
            </div>

            <div className="reveal" style={{ transitionDelay: "0.25s" }}>
              <p
                className="font-body font-light leading-relaxed text-base"
                style={{ color: "rgba(250,248,243,0.6)", lineHeight: "1.9" }}
              >
                Every element — from the hand-thrown ceramic cups to the
                hand-selected music — is curated to create one thing: a rare
                moment of pure presence in an otherwise accelerating world.
              </p>
            </div>

            <div
              className="gold-line reveal"
              style={{ transitionDelay: "0.35s" }}
            />

            {/* Stats */}
            <div
              className="grid grid-cols-2 gap-8 reveal"
              style={{ transitionDelay: "0.45s" }}
            >
              {stats.map((s) => (
                <div key={s.label} className="stat-card">
                  <div
                    className="font-display font-light text-4xl mb-1"
                    style={{ color: "#c9a84c" }}
                  >
                    {s.value}
                  </div>
                  <div
                    className="font-body text-xs tracking-widest uppercase"
                    style={{ color: "rgba(250,248,243,0.4)" }}
                  >
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}