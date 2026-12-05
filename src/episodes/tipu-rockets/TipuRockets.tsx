/* Tipu Sultan's iron rockets: a painting in a NASA lobby, Mysore rocket volleys, Pollilur (1780), Srirangapatna (1799),
 * Woolwich and the Congreve rocket, Fort McHenry (1814) and the 2018 well find in Shivamogga.
 * All models are original low-poly builds; the painting is an original procedural canvas (not a copy of the real one). */
import React, { useMemo } from "react";
import * as THREE from "three";
import { BP, Bean, BeanLook, BeanPose, walk } from "../../components/three/Bean";
import { Burst } from "../../components/three/Mystery3D";
import { Palm } from "../../components/three/Props3D";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { Studio } from "../../components/three/Studio";
import { rand, SkyDome, softTexture, Stars, textTexture } from "../../components/three/World";
import { lerp, Timeline } from "../../lib/util";
import timelineJson from "../../data/tipu-rockets.timeline.json";
import { Sea } from "../bhootiya-5/Worlds";

const MYSORE: BeanLook = { body: "#b8741a", legs: "#f0e8d8", hat: "turban", hatColor: "#f2ece0", skin: "#a8744e", beard: "#1a1410" };
const TIPU: BeanLook = { body: "#2f6a3a", legs: "#f0e8d8", hat: "turban", hatColor: "#e8c84a", skin: "#a8744e", beard: "#1a1410", coat: true };
const REDCOAT: BeanLook = { body: "#c0281e", legs: "#e8e4dc", hat: "cap", hatColor: "#1a1a1a", skin: "#e8c0a0", held: "stick" };
const OFFICER: BeanLook = { body: "#c0281e", legs: "#e8e4dc", hat: "officer", hatColor: "#1a1a1a", skin: "#e8c0a0" };
const KALAM: BeanLook = { body: "#2a3a5a", legs: "#2a2f3a", hat: "hair", hatColor: "#e4e4e8", skin: "#8a5a3a" };
const INVENTOR: BeanLook = { body: "#2a2a3a", legs: "#3a3a44", hat: "hair", hatColor: "#d8d4c8", skin: "#e8c0a0", coat: true };
const ARCH: BeanLook = { body: "#c8b080", legs: "#6a5a3a", hat: "ranger", hatColor: "#d8c8a0", skin: "#a8744e" };

const Box: React.FC<{ p: V3; s: V3; c?: string; r?: V3; e?: string; ei?: number; m?: number; ro?: number }> = ({ p, s, c = "#8a7a6a", r = [0, 0, 0], e, ei = 0, m = 0, ro = 0.85 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={ro} metalness={m} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);

/* ---------------- rockets ---------------- */
/** A rocket pointing along +Z: iron (or paper) tube, nose cone, and a bamboo guide stick or a sword blade behind it. */
const RocketBody: React.FC<{ kind?: "iron" | "paper" | "rust" | "congreve"; sword?: boolean; stickLen?: number; glint?: number }> = ({ kind = "iron", sword, stickLen = 2.2, glint = 0 }) => {
  const big = kind === "congreve";
  const r = big ? 0.11 : 0.07;
  const len = big ? 0.8 : 0.44;
  const tube = kind === "paper" ? "#d8c49a" : kind === "rust" ? "#7a3a1a" : big ? "#2a2a2e" : "#3a3a40";
  const metal = kind === "paper" ? 0 : kind === "rust" ? 0.2 : 0.7;
  return (
    <group>
      <mesh position={[0, 0, len / 2]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[r, r, len, 14]} />
        <meshStandardMaterial color={tube} metalness={metal} roughness={kind === "paper" ? 0.95 : kind === "rust" ? 1 : 0.35} emissive="#ffffff" emissiveIntensity={glint * 0.12} />
      </mesh>
      <mesh position={[0, 0, len + 0.08]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[r, big ? 0.26 : 0.16, 14]} />
        <meshStandardMaterial color={kind === "paper" ? "#b8402a" : tube} metalness={metal} roughness={0.5} />
      </mesh>
      {kind === "paper" &&
        [0.1, 0.32].map((z) => (
          <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[r + 0.004, r + 0.004, 0.04, 14]} />
            <meshStandardMaterial color="#b8402a" />
          </mesh>
        ))}
      {kind !== "rust" && !sword && (
        <mesh position={[0, -r - 0.015, 0.12 - stickLen / 2]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, stickLen, 6]} />
          <meshStandardMaterial color={kind === "congreve" ? "#8a6a3a" : "#c8a060"} roughness={0.9} />
        </mesh>
      )}
      {sword && (
        <group position={[0, -r - 0.02, 0.1]}>
          <mesh position={[0, 0, -0.75]} castShadow>
            <boxGeometry args={[0.02, 0.17, 1.4]} />
            <meshStandardMaterial color="#e8ecf0" metalness={0.9} roughness={0.15} emissive="#ffffff" emissiveIntensity={0.18} />
          </mesh>
          <mesh position={[0, 0, -1.5]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.06, 0.12, 4]} />
            <meshStandardMaterial color="#dfe4ea" metalness={0.95} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0, 0.02]}>
            <boxGeometry args={[0.05, 0.3, 0.06]} />
            <meshStandardMaterial color="#c8a040" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
};

type Flight = { from: V3; to: V3; t0: number; dur: number; h: number; sword?: boolean; s?: number; red?: boolean; light?: boolean };
const posAt = (fl: Flight, q: number): V3 => [lerp(fl.from[0], fl.to[0], q), lerp(fl.from[1], fl.to[1], q) + 4 * fl.h * q * (1 - q), lerp(fl.from[2], fl.to[2], q)];

/** A rocket on a ballistic arc with flame, smoke trail and an impact puff. */
const FlyRocket: React.FC<{ fl: Flight; f: number }> = ({ fl, f }) => {
  const tex = softTexture();
  const q = (f - fl.t0) / fl.dur;
  if (q < 0 || q > 1.8) return null;
  const qq = Math.min(1, q);
  const p = posAt(fl, qq);
  const dx = fl.to[0] - fl.from[0];
  const dz = fl.to[2] - fl.from[2];
  const dy = fl.to[1] - fl.from[1] + 4 * fl.h * (1 - 2 * qq);
  const yaw = Math.atan2(dx, dz);
  const pitch = Math.atan2(dy, Math.hypot(dx, dz));
  const flame = fl.red ? "#ff4a2a" : "#ffc060";
  const s = fl.s ?? 1;
  return (
    <group>
      {q <= 1 && (
        <group position={p} rotation={[0, yaw, 0]}>
          <group rotation={[-pitch, 0, 0]} scale={s}>
            <RocketBody sword={fl.sword} stickLen={1.8} />
            <sprite position={[0, 0, -0.05]} scale={[1.1, 1.1, 1]}>
              <spriteMaterial map={tex} color={flame} transparent opacity={0.95} depthWrite={false} toneMapped={false} />
            </sprite>
            {fl.light && <pointLight color={flame} intensity={14} distance={10} />}
          </group>
        </group>
      )}
      {new Array(14).fill(0).map((_, k) => {
        const qk = qq - (k + 1) * 0.028;
        if (qk < 0) return null;
        const age = f - (fl.t0 + qk * fl.dur);
        const pk = posAt(fl, qk);
        const sc = (0.45 + age * 0.05) * s;
        const op = Math.max(0, 0.55 - age * 0.012);
        if (op <= 0) return null;
        return (
          <sprite key={k} position={pk} scale={[sc, sc, 1]}>
            <spriteMaterial map={tex} color={k < 2 && q <= 1 ? (fl.red ? "#ff6a4a" : "#ffb060") : fl.red ? "#8a6a6a" : "#bcb4a8"} transparent opacity={op} depthWrite={false} />
          </sprite>
        );
      })}
      {q > 1 && q < 1.8 && (
        <sprite position={[fl.to[0], fl.to[1] + 0.6 + (q - 1) * 2, fl.to[2]]} scale={[1.5 + (q - 1) * 5, 1.5 + (q - 1) * 5, 1]}>
          <spriteMaterial map={tex} color={q < 1.12 ? "#ffb050" : "#8a7a64"} transparent opacity={0.8 * (1 - (q - 1) / 0.8)} depthWrite={false} />
        </sprite>
      )}
    </group>
  );
};

/* ---------------- the painting (original procedural canvas) ---------------- */
const paintingTexture = () => {
  const W = 1024;
  const H = 640;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const sky = g.createLinearGradient(0, 0, 0, H * 0.62);
  sky.addColorStop(0, "#4e5e80");
  sky.addColorStop(0.6, "#c89a78");
  sky.addColorStop(1, "#f0b878");
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#6a6a5a";
  g.beginPath();
  g.moveTo(0, H * 0.62);
  for (let x = 0; x <= W; x += 16) g.lineTo(x, H * 0.6 - 18 * Math.sin(x / 90) - 10 * Math.sin(x / 31));
  g.lineTo(W, H * 0.62);
  g.fill();
  const gr = g.createLinearGradient(0, H * 0.6, 0, H);
  gr.addColorStop(0, "#8a7a4a");
  gr.addColorStop(1, "#3e3220");
  g.fillStyle = gr;
  g.fillRect(0, H * 0.6, W, H * 0.4);
  // drifting smoke
  for (let i = 0; i < 46; i++) {
    const x = rand(i, 11) * W;
    const y = H * 0.3 + rand(i, 12) * H * 0.38;
    const r = 30 + rand(i, 13) * 70;
    const rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, "rgba(190,180,165,0.45)");
    rg.addColorStop(1, "rgba(190,180,165,0)");
    g.fillStyle = rg;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // rocket trails from the Mysore lines (left) to the British lines (right)
  for (let i = 0; i < 11; i++) {
    const x0 = 140 + rand(i, 21) * 220;
    const y0 = 470 + rand(i, 22) * 50;
    const x1 = 640 + rand(i, 23) * 300;
    const y1 = 420 + rand(i, 24) * 90;
    const cx = (x0 + x1) / 2;
    const cy = 80 + rand(i, 25) * 160;
    const k = 0.55 + rand(i, 26) * 0.4;
    g.lineCap = "round";
    g.strokeStyle = "rgba(220,215,205,0.55)";
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo(cx, cy, lerp(lerp(x0, cx, k), lerp(cx, x1, k), k), lerp(lerp(y0, cy, k), lerp(cy, y1, k), k));
    g.stroke();
    g.strokeStyle = "rgba(255,170,60,0.9)";
    g.lineWidth = 2;
    g.stroke();
    const hx = lerp(lerp(x0, cx, k), lerp(cx, x1, k), k);
    const hy = lerp(lerp(y0, cy, k), lerp(cy, y1, k), k);
    g.shadowColor = "#ffb040";
    g.shadowBlur = 24;
    g.fillStyle = "#ffe080";
    g.beginPath();
    g.arc(hx, hy, 7, 0, Math.PI * 2);
    g.fill();
    g.shadowBlur = 0;
  }
  // blast near the British lines
  const bx = 800;
  const by = 470;
  const bg = g.createRadialGradient(bx, by, 0, bx, by, 110);
  bg.addColorStop(0, "rgba(255,230,140,0.95)");
  bg.addColorStop(0.4, "rgba(255,130,40,0.7)");
  bg.addColorStop(1, "rgba(255,120,40,0)");
  g.fillStyle = bg;
  g.fillRect(bx - 110, by - 110, 220, 220);
  // soldiers: Mysore (left, ochre with white turbans) and British (right, red coats)
  const man = (x: number, y: number, body: string, head: string, hat: string, belt: boolean) => {
    g.fillStyle = body;
    g.fillRect(x - 5, y - 22, 10, 22);
    g.fillStyle = "#2a2018";
    g.fillRect(x - 5, y, 4, 10);
    g.fillRect(x + 1, y, 4, 10);
    g.fillStyle = head;
    g.beginPath();
    g.arc(x, y - 27, 5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = hat;
    g.beginPath();
    g.arc(x, y - 31, 5.5, Math.PI, 0);
    g.fill();
    if (belt) {
      g.strokeStyle = "#f0f0e8";
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x - 5, y - 22);
      g.lineTo(x + 5, y - 8);
      g.stroke();
    }
  };
  for (let i = 0; i < 28; i++) man(60 + (i % 14) * 23 + (i > 13 ? 11 : 0), 520 + (i > 13 ? 44 : 0), "#b8741a", "#8a5a3a", "#f2ece0", false);
  for (let i = 0; i < 26; i++) man(690 + (i % 13) * 24 + (i > 12 ? 12 : 0), 500 + (i > 12 ? 38 : 0), "#b8281e", "#e0b090", "#1a1a1a", true);
  // brush texture + varnish
  for (let i = 0; i < 2200; i++) {
    g.strokeStyle = rand(i, 31) > 0.5 ? "rgba(255,240,210,0.05)" : "rgba(40,30,20,0.06)";
    g.lineWidth = 1 + rand(i, 32) * 2;
    const x = rand(i, 33) * W;
    const y = rand(i, 34) * H;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 6 + rand(i, 35) * 14, y + (rand(i, 36) - 0.5) * 4);
    g.stroke();
  }
  const vg = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, W * 0.65);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(40,20,0,0.45)");
  g.fillStyle = vg;
  g.fillRect(0, 0, W, H);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const PW = 4.4;
const PH = 2.75;
const Lobby: React.FC = () => {
  const paint = useMemo(() => paintingTexture(), []);
  const plaque = useMemo(() => textTexture([{ text: "MYSORE ROCKETS", size: 64, color: "#2a2014" }], 512, 128, "#d8c890"), []);
  const gold = { color: "#c8a040", metalness: 0.75, roughness: 0.3 } as const;
  return (
    <>
      <color attach="background" args={["#1a1c20"]} />
      <fog attach="fog" args={["#2a2c30", 14, 40]} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#fff4e8", "#3a3a40", 0.55]} />
      <directionalLight position={[4, 8, 9]} intensity={1.1} castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#4a4e56" roughness={0.3} metalness={0.25} />
      </mesh>
      <Box p={[0, 3.5, -0.32]} s={[24, 7, 0.2]} c="#e8e2d6" ro={0.9} />
      <Box p={[0, 0.15, -0.2]} s={[24, 0.3, 0.1]} c="#3a3a40" />
      <Box p={[-8, 3.5, 6]} s={[0.2, 7, 13]} c="#d8d2c6" />
      <Box p={[8, 3.5, 6]} s={[0.2, 7, 13]} c="#d8d2c6" />
      <mesh position={[0, 2.6, -0.19]}>
        <planeGeometry args={[PW, PH]} />
        <meshStandardMaterial map={paint} roughness={0.7} />
      </mesh>
      {[
        [0, PH / 2 + 0.09, PW + 0.36, 0.18],
        [0, -PH / 2 - 0.09, PW + 0.36, 0.18],
      ].map(([x, y, w, h], i) => (
        <mesh key={`h${i}`} position={[x, 2.6 + y, -0.14]} castShadow>
          <boxGeometry args={[w, h, 0.12]} />
          <meshStandardMaterial {...gold} />
        </mesh>
      ))}
      {[-1, 1].map((sgn) => (
        <mesh key={`v${sgn}`} position={[sgn * (PW / 2 + 0.09), 2.6, -0.14]} castShadow>
          <boxGeometry args={[0.18, PH + 0.36, 0.12]} />
          <meshStandardMaterial {...gold} />
        </mesh>
      ))}
      <mesh position={[0, 0.95, -0.2]}>
        <planeGeometry args={[1.1, 0.28]} />
        <meshStandardMaterial map={plaque} metalness={0.3} roughness={0.5} />
      </mesh>
      <pointLight position={[0, 4.6, 1.6]} color="#ffe8c8" intensity={9} distance={7} />
      {/* a modern sounding-rocket model on a plinth */}
      <group position={[-4.6, 0, -1]}>
        <Box p={[0, 0.4, 0]} s={[1.2, 0.8, 1.2]} c="#2a2c30" />
        <mesh position={[0, 3, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 4.2, 18]} />
          <meshStandardMaterial color="#f2f2f0" roughness={0.4} />
        </mesh>
        <mesh position={[0, 5.4, 0]}>
          <coneGeometry args={[0.28, 0.7, 18]} />
          <meshStandardMaterial color="#f2f2f0" />
        </mesh>
        {[0, 1, 2, 3].map((k) => (
          <mesh key={k} rotation={[0, (k * Math.PI) / 2, 0]} position={[0, 1.3, 0]}>
            <boxGeometry args={[1.1, 0.8, 0.04]} />
            <meshStandardMaterial color="#c8302a" />
          </mesh>
        ))}
      </group>
      {/* bench */}
      <Box p={[3.6, 0.45, 2.5]} s={[2.6, 0.12, 0.8]} c="#6a4a2a" />
      <Box p={[3.6, 0.2, 2.5]} s={[2.2, 0.4, 0.5]} c="#3a3a40" />
    </>
  );
};

/* ---------------- battlefield ---------------- */
const PALMS = new Array(26).fill(0).map((_, i): V3 => [-70 + rand(i, 41) * 150, 0, -16 - rand(i, 42) * 50]);
const Field: React.FC<{ dusk?: boolean; ground?: string }> = ({ dusk, ground = "#a8945a" }) => (
  <>
    <fog attach="fog" args={[dusk ? "#c88a6a" : "#e8c898", 50, 240]} />
    <SkyDome top={dusk ? "#3a2a5a" : "#5a80b8"} horizon={dusk ? "#f08a5a" : "#f6d0a0"} />
    <ambientLight intensity={0.55} />
    <hemisphereLight args={["#ffe8c8", "#5a4a2a", 0.9]} />
    <directionalLight
      position={[-30, 22, 24]}
      color={dusk ? "#ffb080" : "#ffe0b0"}
      intensity={2.6}
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-40}
      shadow-camera-right={40}
      shadow-camera-top={40}
      shadow-camera-bottom={-40}
      shadow-camera-far={200}
    />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[1200, 1200]} />
      <meshStandardMaterial color={ground} roughness={1} />
    </mesh>
    {[-90, -30, 40, 110].map((x, i) => (
      <mesh key={x} position={[x, 0, -150 - i * 12]} scale={[60, 14 + i * 3, 30]}>
        <sphereGeometry args={[1, 16, 10]} />
        <meshStandardMaterial color="#7a7a5a" roughness={1} />
      </mesh>
    ))}
    {PALMS.map((p, i) => (
      <Palm key={i} position={p} scale={1.1 + rand(i, 43) * 0.5} seed={i} />
    ))}
  </>
);

const MYS_POS: V3[] = [];
for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) MYS_POS.push([-4 - r * 1.8, 0, -5.5 + i * 2.1 + r * 1]);
const BRIT_POS: V3[] = [];
for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) BRIT_POS.push([17 + r * 1.6, 0, -6.5 + i * 2.1 + r]);

const VOLLEY: Flight[] = new Array(44).fill(0).map((_, i) => {
  const a = MYS_POS[i % MYS_POS.length];
  const b = BRIT_POS[(i * 5) % BRIT_POS.length];
  return { from: [a[0] + 0.6, 1.5, a[2]], to: [b[0] + (rand(i, 3) - 0.5) * 4, 0.2, b[2] + (rand(i, 4) - 0.5) * 4], t0: i * 5 - 30, dur: 34 + rand(i, 5) * 10, h: 5 + rand(i, 6) * 3 };
});

const Battle: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Field />
    {MYS_POS.map((p, i) => {
      const last = VOLLEY.filter((v, k) => k % MYS_POS.length === i && v.t0 <= f).pop();
      const since = last ? f - last.t0 : 99;
      return (
        <group key={i}>
          <Bean position={p} rotY={Math.PI / 2} pose={since < 10 ? { ...BP.point, lean: -0.1 } : BP.hold} look={{ ...MYSORE, beard: i % 2 ? "#1a1410" : undefined }} />
          {since > 14 && (
            <group position={[p[0] + 0.55, 1.35, p[2]]} rotation={[0, Math.PI / 2, 0]}>
              <group rotation={[-0.55, 0, 0]} scale={0.8}>
                <RocketBody stickLen={1.8} />
              </group>
            </group>
          )}
        </group>
      );
    })}
    {BRIT_POS.map((p, i) => (
      <Bean key={i} position={p} rotY={-Math.PI / 2} pose={(f + i * 13) % 60 < 20 ? BP.shock : BP.idle} look={REDCOAT} />
    ))}
    {VOLLEY.map((v, i) => (
      <FlyRocket key={i} fl={v} f={f} />
    ))}
  </>
);

/** ammunition cart with powder barrels */
const Cart: React.FC<{ position: V3; rotY?: number; wreck?: boolean }> = ({ position, rotY = 0, wreck }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <group rotation={wreck ? [0.3, 0, 0.25] : [0, 0, 0]} position={wreck ? [0, -0.3, 0] : [0, 0, 0]}>
      <Box p={[0, 0.95, 0]} s={[2.4, 0.6, 1.3]} c={wreck ? "#2a2018" : "#6a4a2a"} />
      <Box p={[1.9, 0.75, 0]} s={[1.6, 0.1, 0.1]} c="#5a3a1e" />
      {!wreck &&
        [-0.7, 0, 0.7].map((x) => (
          <group key={x} position={[x, 1.55, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.28, 0.28, 0.62, 14]} />
              <meshStandardMaterial color="#8a5a2a" roughness={0.9} />
            </mesh>
            {[-0.2, 0.2].map((y) => (
              <mesh key={y} position={[0, y, 0]}>
                <cylinderGeometry args={[0.29, 0.29, 0.05, 14]} />
                <meshStandardMaterial color="#2a2a2a" metalness={0.6} />
              </mesh>
            ))}
          </group>
        ))}
    </group>
    {[-0.8, 0.8].map((x) =>
      [-0.72, 0.72].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 0.48, z]} rotation={[Math.PI / 2, 0, wreck && x > 0 ? 0.6 : 0]} castShadow>
          <cylinderGeometry args={[0.48, 0.48, 0.1, 14]} />
          <meshStandardMaterial color={wreck ? "#1a1410" : "#4a3220"} />
        </mesh>
      )),
    )}
  </group>
);

const Fire: React.FC<{ position: V3; f: number; s?: number; seed?: number }> = ({ position, f, s = 1, seed = 0 }) => {
  const tex = softTexture();
  return (
    <group position={position} scale={s}>
      <pointLight color="#ff8a3a" intensity={6} distance={8} position={[0, 1, 0]} />
      {new Array(9).fill(0).map((_, i) => {
        const q = (f * 0.03 + i / 9 + seed * 0.13) % 1;
        return (
          <sprite key={i} position={[(rand(i, 61 + seed) - 0.5) * 0.8, q * 3.2, (rand(i, 62 + seed) - 0.5) * 0.8]} scale={[1 + q * 2.2, 1 + q * 2.2, 1]}>
            <spriteMaterial map={tex} color={q < 0.35 ? "#ffa040" : "#4a4440"} transparent opacity={(q < 0.35 ? 0.9 : 0.6) * (1 - q)} depthWrite={false} toneMapped={q >= 0.35} />
          </sprite>
        );
      })}
    </group>
  );
};

/** British infantry square around the powder carts */
const SQUARE: { p: V3; r: number }[] = [];
for (let i = 0; i < 5; i++) {
  const o = -4 + i * 2;
  SQUARE.push({ p: [o, 0, -4.5], r: Math.PI }, { p: [o, 0, 4.5], r: 0 }, { p: [-4.5, 0, o], r: -Math.PI / 2 }, { p: [4.5, 0, o], r: Math.PI / 2 });
}

/* ---------------- Srirangapatna ---------------- */
const Fort: React.FC<{ f: number }> = ({ f }) => (
  <group>
    <Box p={[0, 3, -6]} s={[50, 6, 2.6]} c="#9a8a74" ro={1} />
    {new Array(40).fill(0).map((_, i) => (
      <Box key={i} p={[-24 + i * 1.25, 6.35, -5.1]} s={[0.65, 0.7, 0.8]} c="#8a7a64" />
    ))}
    {[-8, 10].map((x) => (
      <group key={x} position={[x, 0, -5]}>
        <mesh position={[0, 3.6, 0]} castShadow>
          <cylinderGeometry args={[2.6, 2.9, 7.2, 18]} />
          <meshStandardMaterial color="#a8987e" roughness={1} />
        </mesh>
        <mesh position={[0, 7.5, 0]}>
          <cylinderGeometry args={[2.8, 2.8, 0.6, 18]} />
          <meshStandardMaterial color="#8a7a64" />
        </mesh>
      </group>
    ))}
    {/* breach */}
    <mesh position={[4.2, 2.2, -4.68]}>
      <planeGeometry args={[3.4, 4.4]} />
      <meshStandardMaterial color="#2a221c" />
    </mesh>
    {new Array(16).fill(0).map((_, i) => (
      <Box key={`r${i}`} p={[2.8 + rand(i, 71) * 3, 0.2 + rand(i, 72) * 0.6, -4 + rand(i, 73) * 1.8]} s={[0.6 + rand(i, 74) * 0.6, 0.4, 0.6]} r={[rand(i, 75), rand(i, 76) * 2, 0]} c="#8a7a64" />
    ))}
    <Fire position={[-12, 6.5, -6]} f={f} s={1.4} seed={1} />
    <Fire position={[13, 7.5, -5]} f={f} s={1.6} seed={2} />
    <Fire position={[2, 0, -2]} f={f} s={0.8} seed={3} />
  </group>
);

/* ---------------- sailing ship ---------------- */
const SailShip: React.FC<{ position: V3; f: number; s?: number; rotY?: number; dark?: boolean }> = ({ position, f, s = 1, rotY = 0, dark }) => (
  <group position={[position[0], position[1] + Math.sin(f / 16) * 0.12, position[2]]} rotation={[0, rotY, Math.sin(f / 20) * 0.03]} scale={s}>
    <Box p={[0, 0.7, 0]} s={[8, 1.6, 2.4]} c={dark ? "#1a1418" : "#5a3a22"} />
    <Box p={[0, 1.55, 0]} s={[8.2, 0.12, 2.5]} c={dark ? "#2a2020" : "#c8a060"} />
    <Box p={[-3.3, 2.0, 0]} s={[1.6, 1.0, 2.4]} c={dark ? "#1a1418" : "#4a2e1a"} />
    <mesh position={[4.6, 0.95, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <coneGeometry args={[1.2, 1.6, 4]} />
      <meshStandardMaterial color={dark ? "#1a1418" : "#5a3a22"} />
    </mesh>
    <mesh position={[5.8, 2.2, 0]} rotation={[0, 0, -1.1]}>
      <cylinderGeometry args={[0.05, 0.05, 3, 6]} />
      <meshStandardMaterial color="#3a2a1a" />
    </mesh>
    {[-2, 0.8, 3].map((x, i) => (
      <group key={x} position={[x, 0, 0]}>
        <mesh position={[0, 4.6 - i * 0.3, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.1, 7 - i * 0.6, 8]} />
          <meshStandardMaterial color="#3a2a1a" />
        </mesh>
        {[2.8, 5.0].map((y, k) => (
          <mesh key={y} position={[0.1, y - i * 0.2, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 1, 1]} castShadow>
            <planeGeometry args={[2.2 - k * 0.4, 1.8 - k * 0.3]} />
            <meshStandardMaterial color={dark ? "#4a4440" : "#efe6d0"} side={2} roughness={0.9} />
          </mesh>
        ))}
      </group>
    ))}
    {!dark &&
      [-1, 0.2, 1.6].map((x, i) => (
        <Box key={i} p={[x, 1.85, (i - 1) * 0.5]} s={[0.8, 0.5, 0.6]} c="#8a6a3a" />
      ))}
  </group>
);

/* ---------------- Fort McHenry ---------------- */
const flag1814 = () => {
  const c = document.createElement("canvas");
  c.width = 380;
  c.height = 228;
  const g = c.getContext("2d")!;
  for (let i = 0; i < 15; i++) {
    g.fillStyle = i % 2 ? "#f4f2ec" : "#b22234";
    g.fillRect(0, (i * 228) / 15, 380, 228 / 15 + 1);
  }
  g.fillStyle = "#2c2f6e";
  g.fillRect(0, 0, 160, (228 * 8) / 15);
  g.fillStyle = "#f4f2ec";
  for (let r = 0; r < 5; r++)
    for (let k = 0; k < 3; k++) {
      g.beginPath();
      g.arc(28 + k * 52 + (r % 2) * 10, 16 + r * 23, 6, 0, Math.PI * 2);
      g.fill();
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const WaveFlag: React.FC<{ position: V3; f: number; tex: THREE.Texture; w?: number; h?: number }> = ({ position, f, tex, w = 4, h = 2.4 }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, h, 16, 4);
    g.translate(w / 2, 0, 0);
    return g;
  }, [w, h]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    pos.setZ(i, Math.sin(x * 1.6 - f * 0.25) * 0.18 * (x / w));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return (
    <mesh geometry={geo} position={position}>
      <meshStandardMaterial map={tex} side={2} roughness={0.8} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.35} />
    </mesh>
  );
};

const StarFort: React.FC<{ f: number }> = ({ f }) => {
  const [walls, top] = useMemo(() => {
    const mk = (R: number, r: number, depth: number) => {
      const s = new THREE.Shape();
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2 + Math.PI / 2;
        const rr = k % 2 ? r : R;
        if (k === 0) s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
      g.rotateX(-Math.PI / 2);
      return g;
    };
    return [mk(8, 4.6, 1.8), mk(7.2, 4.0, 0.05)];
  }, []);
  const tex = useMemo(() => flag1814(), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow>
        <circleGeometry args={[16, 40]} />
        <meshStandardMaterial color="#2a3424" roughness={1} />
      </mesh>
      <mesh geometry={walls} castShadow receiveShadow>
        <meshStandardMaterial color="#8a5a40" roughness={1} />
      </mesh>
      <mesh geometry={top} position={[0, 1.82, 0]}>
        <meshStandardMaterial color="#3a4a2e" roughness={1} />
      </mesh>
      {[-1.6, 1.6].map((x) => (
        <Box key={x} p={[x, 2.6, 0.8]} s={[2.2, 1.6, 1.4]} c="#a8987e" />
      ))}
      <mesh position={[0, 5.8, -1]}>
        <cylinderGeometry args={[0.08, 0.1, 8, 8]} />
        <meshStandardMaterial color="#d8d4c8" />
      </mesh>
      <WaveFlag position={[0.05, 8.6, -1]} f={f} tex={tex} />
    </group>
  );
};

/* ---------------- 2018 well ---------------- */
const PILE = new Array(80).fill(0).map((_, i) => {
  const a = rand(i, 81) * Math.PI * 2;
  const r = Math.sqrt(rand(i, 82));
  const x = Math.cos(a) * r * 1.3;
  const z = Math.sin(a) * r * 0.8;
  return { p: [3 + x, 0.08 + (1 - r) * 0.45 * rand(i, 83) + (i > 40 ? 0.12 : 0), 1.0 + z] as V3, ry: rand(i, 84) * Math.PI };
});

/* ---------------- world ---------------- */
const World: React.FC<WP> = ({ f, x, ramp, after }) => {
  const tex = softTexture();
  if (x.set === "battle") return <Battle f={f} />;
  if (x.set === "tipu") {
    const pose: BeanPose = f % 50 < 25 ? BP.point : { ...BP.point, ra: [2.0, -0.2] };
    return (
      <>
        <Field dusk />
        <Bean position={[0, 0, 0]} rotY={0.15} scale={1.05} pose={pose} look={TIPU} />
        {[-3, -1.6, 1.8, 3.2].map((px, i) => (
          <Bean key={i} position={[px, 0, -3 - (i % 2) * 1.5]} rotY={Math.PI * 0.8} pose={BP.hold} look={MYSORE} />
        ))}
        {new Array(12).fill(0).map((_, i) => (
          <FlyRocket key={i} f={f} fl={{ from: [-3 + (i % 4) * 2, 1.5, -4], to: [8 + rand(i, 91) * 20, 0, -60 - rand(i, 92) * 30], t0: i * 7 - 20, dur: 50, h: 10 + rand(i, 93) * 4 }} />
        ))}
      </>
    );
  }
  if (x.set === "table") {
    const cong = x.variant === "congreve";
    const lit = cong ? 1 : ramp(x.ironAt, 15);
    const top = 0.97;
    const stick = 1.4;
    return (
      <>
        <Studio warm top="#7a5a3a" horizon="#d8c0a0" floor="#c8b090" size={6} fogNear={10} fogFar={40} />
        <Box p={[0, 0.45, 0]} s={[3.2, 0.9, 1.6]} c="#6a4424" />
        <Box p={[0, 0.93, 0]} s={[3.4, 0.08, 1.8]} c="#7a5230" />
        {[-0.55, 0.55].map((px) => (
          <Box key={px} p={[px, top + 0.1, 0]} s={[0.36, 0.2, 0.36]} c="#3a2a1a" />
        ))}
        <group position={[-0.55, top + stick - 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <RocketBody kind={cong ? "iron" : "paper"} stickLen={stick} />
        </group>
        <group position={[0.55, top + (cong ? stick + 0.4 : stick) - 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <RocketBody kind={cong ? "congreve" : "iron"} stickLen={cong ? stick + 0.4 : stick} glint={lit} />
        </group>
        <pointLight position={[0.8, 3.2, 1.4]} color="#fff0d0" intensity={4 + 10 * lit} distance={5} />
        {cong && <Bean position={[1.25, 0, -0.7]} rotY={-0.5} pose={BP.point} look={INVENTOR} />}
      </>
    );
  }
  if (x.set === "chase") {
    const sword = x.sword === true;
    const q = Math.min(1, f / 110);
    const alt = 9 * Math.sin(q * Math.PI);
    const pitch = sword ? 0.85 + Math.sin(f / 20) * 0.03 : Math.cos(q * Math.PI) * 0.45;
    const scroll = f * 0.9;
    return (
      <>
        <Field ground="#a8945a" />
        <group position={[-scroll, -alt, 0]}>
          {new Array(40).fill(0).map((_, i) => (
            <Palm key={i} position={[-20 + i * 7 + rand(i, 95) * 3, 0, -6 - rand(i, 96) * 14]} scale={1.2} seed={i} />
          ))}
          {MYS_POS.slice(0, 6).map((p, i) => (
            <Bean key={i} position={[p[0] - 4, 0, p[2] * 0.5 - 2]} rotY={Math.PI / 2} pose={BP.cheer} look={MYSORE} />
          ))}
        </group>
        <group position={[0, 4, 0]} rotation={[0, 0, pitch]}>
          <group rotation={[0, Math.PI / 2, 0]} scale={sword ? 1.2 : 1.6}>
            <group rotation={[0, 0, f * (sword ? 0.08 : 0.04)]}>
              <RocketBody sword={sword} stickLen={2.2} />
            </group>
            <sprite position={[0, 0, -0.05]} scale={[1.3, 1.3, 1]}>
              <spriteMaterial map={tex} color="#ffc060" transparent opacity={0.95} depthWrite={false} toneMapped={false} />
            </sprite>
            <pointLight color="#ffb050" intensity={10} distance={6} />
          </group>
          {new Array(16).fill(0).map((_, k) => {
            const sc = 0.5 + k * 0.18;
            return (
              <sprite key={k} position={[-0.4 - k * 0.55, Math.sin(k + f * 0.2) * 0.05, 0]} scale={[sc, sc, 1]}>
                <spriteMaterial map={tex} color={k < 2 ? "#ffb060" : "#c8c0b4"} transparent opacity={0.6 - k * 0.033} depthWrite={false} />
              </sprite>
            );
          })}
        </group>
        {new Array(10).fill(0).map((_, i) => {
          const px = 8 - ((f * 1.6 + rand(i, 97) * 20) % 20);
          return (
            <mesh key={`s${i}`} position={[px, 2 + rand(i, 98) * 4, 2 + rand(i, 99) * 2]}>
              <boxGeometry args={[1.6, 0.015, 0.015]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.5} />
            </mesh>
          );
        })}
      </>
    );
  }
  if (x.set === "pollilur") {
    const aftermath = x.aftermath === true;
    const blowF = (x.blowFrame as number) ?? 99999;
    const blown = aftermath || f >= blowF;
    const key: Flight | null = aftermath ? null : { from: [-40, 2, 12], to: [0.2, 1.6, 0.3], t0: (x.launchF as number) ?? 0, dur: ((x.hitF as number) ?? 60) - ((x.launchF as number) ?? 0), h: 9, light: true, s: 1.2 };
    const others: Flight[] = new Array(14).fill(0).map((_, i) => ({ from: [-40, 2, -10 + i * 2], to: [-9 + rand(i, 101) * 18, 0.1, -9 + rand(i, 102) * 18], t0: i * 11 - 10, dur: 46, h: 8 + rand(i, 103) * 4 }));
    const flagUp = aftermath ? ramp(x.flagAt, 18) : 0;
    return (
      <>
        <Field ground="#9a8a52" />
        <Cart position={[0, 0, 0.3]} rotY={0.3} wreck={blown} />
        <Cart position={[-1.6, 0, -1.8]} rotY={-0.2} wreck={aftermath} />
        {SQUARE.map((s, i) => {
          const d = Math.hypot(s.p[0], s.p[2]);
          const knocked = blown && d < 5.2 && i % 3 === 0;
          if (knocked) {
            return (
              <group key={i} position={[s.p[0] * 1.15, 0.32, s.p[2] * 1.15]} rotation={[0, s.r, 0]}>
                <group rotation={[-Math.PI / 2, 0, 0]}>
                  <Bean position={[0, -0.3, 0]} pose={BP.shock} look={{ ...REDCOAT, eyes: "closed" }} />
                </group>
              </group>
            );
          }
          const pose = aftermath ? (i % 2 ? BP.kneel : BP.sit) : blown ? BP.shock : BP.idle;
          return <Bean key={i} position={s.p} rotY={blown && !aftermath ? s.r + Math.PI : s.r} pose={pose} look={{ ...REDCOAT, eyes: blown ? "wide" : "normal", held: aftermath ? "none" : "stick" }} />;
        })}
        {aftermath && (
          <group position={[1.6, 0, 2.4]}>
            <Bean position={[0, 0, 0]} rotY={-0.4} pose={{ ...BP.cheer, la: [0.2, 0.2] }} look={OFFICER} />
            <mesh position={[0.45, 1.2 + flagUp * 1.2, 0]}>
              <cylinderGeometry args={[0.03, 0.03, 2.4, 6]} />
              <meshStandardMaterial color="#6a4a2a" />
            </mesh>
            <mesh position={[0.95, 2.1 + flagUp * 1.2, 0]} rotation={[0, 0, Math.sin(f / 6) * 0.06]}>
              <planeGeometry args={[1, 0.65]} />
              <meshStandardMaterial color="#f4f2ec" side={2} />
            </mesh>
          </group>
        )}
        {aftermath &&
          [-6, -4.5, -3].map((px, i) => (
            <Bean key={`m${i}`} position={[px - 4 + ((f * 0.04) % 2), 0, 3 + i * 1.6]} rotY={Math.PI / 2} pose={walk(f * 0.2 + i, 0.8)} look={MYSORE} />
          ))}
        {(blown || aftermath) && <Fire position={[0, 0.5, 0.3]} f={f} s={1.3} />}
        {aftermath && <Fire position={[-1.6, 0.5, -1.8]} f={f} s={1} seed={4} />}
        {!aftermath && blown && <Burst position={[0, 0, 0.3]} at={blowF} scale={0.42} snow={false} />}
        {key && <FlyRocket fl={key} f={f} />}
        {!aftermath && others.map((o, i) => <FlyRocket key={i} fl={o} f={f} />)}
        {aftermath &&
          new Array(10).fill(0).map((_, i) => (
            <sprite key={`sm${i}`} position={[-10 + i * 2.4, 2 + rand(i, 105) * 2, -6 - rand(i, 106) * 6]} scale={[6, 6, 1]}>
              <spriteMaterial map={tex} color="#8a8070" transparent opacity={0.35} depthWrite={false} />
            </sprite>
          ))}
      </>
    );
  }
  if (x.set === "fort") {
    const fall = ramp(x.fallAt, 24);
    const fighting = after(x.fightAt);
    const tipuPose: BeanPose = fall > 0 ? BP.kneel : fighting ? (f % 16 < 8 ? BP.point : { ...BP.point, ra: [2.4, -0.3] }) : BP.point;
    return (
      <>
        <Field dusk ground="#7a6a4a" />
        <Fort f={f} />
        <Bean position={[0, 0, 0]} rotY={0.6} scale={1.05} pose={tipuPose} look={{ ...TIPU, eyes: fall > 0.5 ? "closed" : "normal" }} />
        {fall > 0 && <Box p={[0.9, 0.04, 0.8]} s={[0.05, 0.05, 1.1]} r={[0, 0.7, 0]} c="#dfe4ea" m={0.9} ro={0.2} />}
        {[-2.2, -3.4].map((px, i) => (
          <Bean key={i} position={[px, 0, -1 - i]} rotY={0.9} pose={BP.point} look={MYSORE} />
        ))}
        {[0, 1, 2, 3].map((i) => {
          const px = lerp(9, 3 + i * 0.9, Math.min(1, f / 60));
          return <Bean key={`b${i}`} position={[px, 0, 1.5 - i * 1.2]} rotY={-Math.PI / 2 - 0.2} pose={f < 60 ? walk(f * 0.25 + i, 0.8) : BP.hold} look={REDCOAT} />;
        })}
      </>
    );
  }
  if (x.set === "sea") {
    return (
      <>
        <fog attach="fog" args={["#aab4bc", 30, 200]} />
        <SkyDome top="#6a7a8a" horizon="#d0d6da" />
        <ambientLight intensity={0.7} />
        <hemisphereLight args={["#e8eef4", "#3a4a5a", 0.8]} />
        <directionalLight position={[20, 30, 20]} intensity={1.6} castShadow />
        <group position={[0, 0, 40]}>
          <Sea color="#3a5a6a" />
        </group>
        <SailShip position={[lerp(3, -3, Math.min(1, f / 140)), 0, 0]} f={f} rotY={Math.PI} />
        {[-1, 0.2, 1.6].map((px, i) => (
          <Bean key={i} position={[lerp(3, -3, Math.min(1, f / 140)) - px, 1.6, (i - 1) * 0.6 + 0.4]} rotY={-Math.PI / 2} scale={0.5} pose={BP.idle} look={OFFICER} />
        ))}
      </>
    );
  }
  if (x.set === "mchenry") {
    const flights: Flight[] = new Array(16).fill(0).map((_, i) => ({ from: [-40, 2, -36 + (i % 3) * 4], to: [-6 + rand(i, 111) * 14, 1 + rand(i, 112) * 4, -6 + rand(i, 113) * 10], t0: i * 10 - 30, dur: 52, h: 14 + rand(i, 114) * 6, red: true, light: i % 3 === 0, s: 1.3 }));
    return (
      <>
        <color attach="background" args={["#05081a"]} />
        <fog attach="fog" args={["#0a1022", 40, 220]} />
        <SkyDome top="#03050f" horizon="#1a2040" />
        <Stars />
        <ambientLight intensity={0.8} color="#8aa0d0" />
        <hemisphereLight args={["#8aa8ff", "#0a1020", 0.8]} />
        <pointLight position={[6, 6, 10]} color="#ffd0a0" intensity={30} distance={30} />
        <directionalLight position={[20, 30, 20]} intensity={0.7} color="#b8c8ff" />
        <pointLight position={[0, 14, 6]} color="#ff6a3a" intensity={40 * (0.6 + 0.4 * Math.sin(f / 5))} distance={40} />
        <group position={[0, 0, 40]}>
          <Sea color="#0e2030" />
        </group>
        <StarFort f={f} />
        <SailShip position={[-38, 0, -34]} f={f} rotY={0.6} dark />
        <SailShip position={[-30, 0, -44]} f={f} rotY={0.4} dark s={0.9} />
        {flights.map((fl, i) => (
          <FlyRocket key={i} fl={fl} f={f} />
        ))}
        {new Array(5).fill(0).map((_, i) => {
          const ph = (f + i * 23) % 60;
          if (ph > 14) return null;
          return (
            <sprite key={`b${i}`} position={[-8 + i * 4.5, 13 + rand(i, 115) * 6, -8 + rand(i, 116) * 6]} scale={[3 + ph * 0.5, 3 + ph * 0.5, 1]}>
              <spriteMaterial map={tex} color="#ffb060" transparent opacity={1 - ph / 14} depthWrite={false} toneMapped={false} />
            </sprite>
          );
        })}
      </>
    );
  }
  if (x.set === "well") {
    const n = Math.round(lerp(14, 80, ramp(x.pileAt, 36)));
    const pull = Math.sin(f / 8) * 0.15;
    return (
      <>
        <fog attach="fog" args={["#dfe8ea", 40, 160]} />
        <SkyDome top="#6a9ad0" horizon="#e0ecf0" />
        <ambientLight intensity={0.6} />
        <hemisphereLight args={["#f4f8ff", "#5a6a3a", 0.9]} />
        <directionalLight position={[14, 22, 12]} intensity={2.4} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[600, 600]} />
          <meshStandardMaterial color="#7a9a4a" roughness={1} />
        </mesh>
        {[
          [-6, -7, 7, 2.2],
          [5, -9, 9, 3],
          [-12, -3, 4, 1.4],
        ].map(([px, pz, w, h], i) => (
          <Box key={i} p={[px, h / 2, pz]} s={[w, h, 1.2]} c="#9a4a2a" ro={1} />
        ))}
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.5, 1.6, 1, 24, 1, true]} />
          <meshStandardMaterial color="#8a7a6a" roughness={1} side={2} />
        </mesh>
        <mesh position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.55, 0.12, 6, 24]} />
          <meshStandardMaterial color="#7a6a5a" roughness={1} />
        </mesh>
        <mesh position={[0, 0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.45, 24]} />
          <meshStandardMaterial color="#1a140e" />
        </mesh>
        {[-1.8, 1.8].map((px) => (
          <Box key={px} p={[px, 1.4, 0]} s={[0.14, 2.8, 0.14]} c="#6a4a2a" />
        ))}
        <Box p={[0, 2.8, 0]} s={[3.8, 0.12, 0.12]} c="#6a4a2a" />
        <mesh position={[0, 1.8 + pull, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 2, 5]} />
          <meshStandardMaterial color="#c8b080" />
        </mesh>
        <Bean position={[-1.0, 0, 1.6]} rotY={0.4} pose={{ ...BP.hold, lean: 0.2 + pull }} look={ARCH} />
        <Bean position={[2.0, 0, 2.2]} rotY={-0.6} pose={BP.kneel} look={{ ...ARCH, body: "#5a7a9a" }} />
        <Bean position={[4.6, 0, -0.4]} rotY={-1.2} pose={BP.point} look={{ ...ARCH, held: "map" }} />
        <mesh position={[3, 0.02, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[3.2, 2]} />
          <meshStandardMaterial color="#2a4a8a" roughness={0.9} />
        </mesh>
        {PILE.slice(0, n).map((t, i) => (
          <group key={i} position={t.p} rotation={[0, t.ry, 0]}>
            <group scale={0.9}>
              <RocketBody kind="rust" />
            </group>
          </group>
        ))}
      </>
    );
  }
  // lobby (default)
  const kalam = x.kalam === true;
  const shock = ramp(x.shockAt, 10);
  return (
    <>
      <Lobby />
      {kalam && <Bean position={[1.2, 0, 2.1]} rotY={lerp(Math.PI + 0.45, 0.55, shock)} pose={shock > 0.5 ? BP.shock : BP.idle} look={{ ...KALAM, eyes: shock > 0.5 ? "wide" : "normal" }} />}
    </>
  );
};

const wfScene = (scene: string, key: string) => {
  const sc = (timelineJson as Timeline).scenes.find((s) => s.id === scene)!;
  const w = sc.words.find((ww) => ww.key === key)!;
  return Math.round(w.start * 30);
};

export const SCENES = makeScenes(World, {
  hook: sh([0.5, 2.65, 9.4], [0.3, 2.62, 6.2], [0, 2.6, 0], [0, 2.6, 0], {
    entry: false,
    exp: 1.2,
    x: {},
    cut: { at: "jismein", p: [[-15, 4.2, 9.5], [-13, 4.6, 8]], l: [[6, 2.6, -2], [8, 3.4, -2]], x: { set: "battle" }, exp: 1.25 },
    ov: [chip("NASA, USA", "nasa", { bg: "#0b3d91", until: "jismein" }), stamp("ROCKET!", "rocket", { size: 116 })],
  }),
  kalam: sh([3.0, 2.0, 6.4], [2.6, 1.95, 5.4], [0.4, 1.9, 0.8], [0.6, 1.85, 1.2], {
    exp: 1.2,
    x: { kalam: true, shockAt: "hairaan" },
    cut: { at: "ye", p: [[0.2, 1.4, 5.2], [0.1, 1.35, 4.2]], l: [[0, 1.5, 0], [0, 1.5, 0]], x: { set: "tipu" }, exp: 1.25 },
    ov: [tag("A.P.J. ABDUL KALAM", "kalam", { size: 48, until: "ye" }), tag("TIPU SULTAN", "tipu", { size: 64 }), chip("SHER-E-MYSORE", "sultan", { bg: "#7a4a10", y: 780 })],
  }),
  iron: sh([0, 2.5, 3.9], [0, 2.35, 3.2], [0, 2.0, 0], [0, 2.0, 0], {
    exp: 1.15,
    x: { set: "table", ironAt: "mysore" },
    ov: [tag("KAAGAZ / BAANS", "kaagaz", { size: 50, x: 300, until: "mysore" }), stamp("LOHE KA!", "lohe", { size: 104, x: 640 })],
  }),
  range: sh([0, 4.4, 6.4], [0, 4.3, 5.6], [-0.5, 4, 0], [-0.5, 4, 0], {
    exp: 1.2,
    x: { set: "chase" },
    cut: { at: "talwar", p: [[0.3, 3.0, 3.9], [0.1, 3.1, 3.4]], l: [[-0.4, 4.0, 0], [-0.4, 4.1, 0]], x: { set: "chase", sword: true } },
    ov: [chip("DOOR TAK!", "door", { bg: "#7a4a10", until: "talwar" }), stamp("TALWAR!", "talwar", { size: 116 })],
  }),
  pollilur: sh([14, 13, 22], [7, 6, 12], [0, 0.5, 0], [0.3, 1.1, 0.3], {
    exp: 1.25,
    flash: "dhamaka",
    x: { set: "pollilur", launchF: wfScene("pollilur", "rocket") - 14, hitF: wfScene("pollilur", "gira") + 4, blowFrame: wfScene("pollilur", "dhamaka") },
    ov: [date("1780", "SAN", "1780", { until: "kehte" }), tag("POLLILUR", "pollilur", { size: 60, until: "kehte" }), chip("KEHTE HAIN...", "kehte", { bg: "#3a2a5a", until: "baarood" }), tag("BAAROOD GAADI", "baarood", { size: 50, until: "dhamaka" }), stamp("DHAMAKA!", "dhamaka", { size: 124 })],
  }),
  defeat: sh([-7, 1.6, 10], [-5.5, 1.8, 8.5], [1, 1.2, 0], [1, 1.5, 0], {
    exp: 1.2,
    x: { set: "pollilur", aftermath: true, flagAt: "tukdi" },
    ov: [stamp("BURI HAAR!", "haar", { size: 112 })],
  }),
  death: sh([0.6, 1.7, 7.5], [0.3, 1.5, 5.8], [0, 1.7, -1], [0, 1.2, 0], {
    exp: 1.15,
    tint: "#1a0505",
    tintOp: 0.18,
    x: { set: "fort", fightAt: "ladte", fallAt: "maare" },
    ov: [date("1799", "SAN", "1799"), tag("SRIRANGAPATNA", "mein", { size: 54 })],
  }),
  woolwich: sh([12, 4.5, 17], [7, 3.8, 14], [0, 2.5, 0], [-1.5, 2.5, 0], {
    exp: 1.2,
    x: { set: "sea" },
    cut: { at: "congreve", p: [[0.3, 2.7, 5.8], [0.2, 2.6, 5.0]], l: [[0.3, 2.3, 0], [0.3, 2.3, 0]], x: { set: "table", variant: "congreve" }, exp: 1.15 },
    ov: [tag("MYSORE KE ROCKET", "rocket", { size: 50, until: "england" }), chip("ENGLAND (WOOLWICH)", "england", { bg: "#1a2a5a", until: "congreve" }), tag("CONGREVE ROCKET", "congreve", { size: 56 })],
  }),
  america: sh([15, 3.5, 19], [10, 5, 13], [0, 4, 0], [-1, 6, 0], {
    exp: 1.55,
    x: { set: "mchenry" },
    ov: [date("1814", "SAN", "1814", { until: "america" }), chip("FORT McHENRY, USA", "america", { bg: "#1a2a5a", until: "rashtragaan" }), chip("\"THE ROCKETS' RED GLARE\"", "rashtragaan", { bg: "#8a1a1a" }), tag("US RASHTRAGAAN", "rashtragaan", { size: 46, y: 760 })],
  }),
  well: sh([6, 4.4, 9], [4.2, 3.2, 6.6], [0.8, 0.8, 0.4], [1.2, 0.7, 0.6], {
    exp: 1.15,
    x: { set: "well", pileAt: "hazaar" },
    ov: [date("2018", "SAN", "2018", { until: "karnataka" }), tag("SHIVAMOGGA, KARNATAKA", "karnataka", { size: 44, until: "hazaar" }), stamp("1000+ ROCKET!", "hazaar", { size: 100 })],
  }),
  cta: sh([0.4, 2.65, 8.6], [0.3, 2.62, 7.4], [0, 2.6, 0], [0, 2.6, 0], { exp: 1.2, x: { kalam: true }, ov: [cta("PATA THA", "NAHI PATA")] }),
});

const short = makeShort({ timeline: timelineJson as Timeline, scenes: SCENES, audio: "tipu-rockets/mix.m4a", line1: "NASA MEIN", line2: "TIPU KE ROCKET!", nudge: "iron" });
export const TipuRockets = short.Ep;
export const tipuRocketsFrames = short.total;
