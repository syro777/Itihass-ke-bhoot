/* Nalanda as a Zack-style "Agar aap..." explainer: clean studio sets, a gatekeeper exam, the campus, free schooling,
 * the nine-storey library tradition, the fire (c. 1200, as told), and today's ruins and new campus.
 * All models are original low-poly builds; the map is schematic (pins only, no borders). */
import React, { useMemo } from "react";
import * as THREE from "three";
import { BP, Bean, BeanLook, BeanPose, walk } from "../../components/three/Bean";
import { Burst } from "../../components/three/Mystery3D";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { Studio } from "../../components/three/Studio";
import { rand, softTexture, textTexture } from "../../components/three/World";
import { lerp, Timeline } from "../../lib/util";
import timelineJson from "../../data/nalanda.timeline.json";

const BRICK = "#b8583a";
const BRICK_D = "#9a4630";
const BRICK_L = "#d07a58";
const YOU: BeanLook = { body: "#f2ead8", legs: "#e8dcc0", hat: "hair", hatColor: "#1a1410", skin: "#c08a5a", backpack: "#8a5a2a" };
const PANDIT: BeanLook = { body: "#d8781a", legs: "#c86a10", hat: "none", skin: "#b07a4a", coat: true };
const MONK: BeanLook = { body: "#a8401a", legs: "#a8401a", hat: "none", skin: "#c89a6a", coat: true };
const XUAN: BeanLook = { body: "#6a4a3a", legs: "#4a3a2a", hat: "none", skin: "#e8c0a0", backpack: "#5a3a1e" };
const RIDER: BeanLook = { body: "#3a3a40", legs: "#2a2a2e", hat: "turban", hatColor: "#2a2a2e", skin: "#c89a6a", beard: "#1a1410" };
const STUDENT_COLS = ["#a8401a", "#d8781a", "#c89a3a", "#8a2a1a", "#e8dcc0"];

const Box: React.FC<{ p: V3; s: V3; c?: string; r?: V3; e?: string; ei?: number; op?: number }> = ({ p, s, c = BRICK, r = [0, 0, 0], e, ei = 0, op }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.9} emissive={e ?? "#000"} emissiveIntensity={ei} transparent={op !== undefined} opacity={op ?? 1} />
  </mesh>
);

/** pop-in scale: 0 -> overshoot -> 1 */
const pop = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : Math.sin(v * Math.PI * 0.5) * (1 + 0.25 * Math.sin(v * Math.PI)));

/* ---------------- gate ---------------- */
const Gate: React.FC = () => (
  <group>
    {[-2.3, 2.3].map((x) => (
      <group key={x}>
        <Box p={[x, 2.6, 0]} s={[1.5, 5.2, 1.6]} />
        {[1.2, 2.6, 4.0].map((y) => (
          <Box key={y} p={[x, y, 0]} s={[1.56, 0.12, 1.66]} c={BRICK_L} />
        ))}
        <mesh position={[x, 5.9, 0]} castShadow>
          <sphereGeometry args={[0.75, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={BRICK_L} roughness={0.9} />
        </mesh>
        <mesh position={[x, 6.75, 0]}>
          <cylinderGeometry args={[0.06, 0.12, 0.5, 8]} />
          <meshStandardMaterial color="#d8b040" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
    ))}
    <Box p={[0, 5.5, 0]} s={[6.2, 0.9, 1.8]} c={BRICK_D} />
    <Box p={[0, 6.2, 0]} s={[2.4, 0.5, 1.2]} />
    <Box p={[0, 6.65, 0]} s={[1.4, 0.4, 0.9]} c={BRICK_L} />
    {[-1, 1].map((sg) => (
      <group key={sg}>
        <Box p={[sg * 8.6, 1.8, 0]} s={[11, 3.6, 0.9]} />
        <Box p={[sg * 8.6, 3.7, 0]} s={[11.2, 0.25, 1.1]} c={BRICK_L} />
      </group>
    ))}
  </group>
);

/** a monastery block (vihara): hollow brick square with cells */
const Vihara: React.FC<{ position: V3; s?: number }> = ({ position, s = 1 }) => (
  <group position={position} scale={s}>
    <Box p={[0, 1.1, -2.6]} s={[6.4, 2.2, 1.2]} />
    <Box p={[0, 1.1, 2.6]} s={[6.4, 2.2, 1.2]} />
    <Box p={[-2.6, 1.1, 0]} s={[1.2, 2.2, 4]} />
    <Box p={[2.6, 1.1, 0]} s={[1.2, 2.2, 4]} />
    {[-2.6, 2.6].map((z) => (
      <Box key={z} p={[0, 2.25, z]} s={[6.5, 0.12, 1.3]} c={BRICK_L} />
    ))}
    <Box p={[0, 0.3, 0]} s={[1.4, 0.6, 1.4]} c={BRICK_L} />
    {[-1.6, -0.5, 0.6, 1.7].map((x) => (
      <mesh key={x} position={[x, 0.7, 3.21]}>
        <planeGeometry args={[0.45, 0.9]} />
        <meshStandardMaterial color="#3a1e14" />
      </mesh>
    ))}
  </group>
);

/** stepped temple (inspired by Nalanda's big stepped stupa-temples) */
const SteppedTemple: React.FC<{ position: V3; s?: number; ruin?: boolean }> = ({ position, s = 1, ruin }) => (
  <group position={position} scale={s}>
    {[0, 1, 2, 3, 4].map((k) => {
      if (ruin && k > 2) return null;
      const w = 7 - k * 1.3;
      return <Box key={k} p={[0, 0.6 + k * 1.2, 0]} s={[w, 1.2, w]} c={k % 2 ? BRICK_L : BRICK} />;
    })}
    {!ruin && (
      <mesh position={[0, 6.6, 0]} castShadow>
        <coneGeometry args={[0.9, 1.6, 4]} />
        <meshStandardMaterial color={BRICK_D} />
      </mesh>
    )}
    {[-2.6, 2.6].map((x) =>
      [-2.6, 2.6].map((z) => (
        <mesh key={`${x}${z}`} position={[x, ruin ? 1.2 : 2.0, z]} castShadow>
          <cylinderGeometry args={[0.5, 0.6, ruin ? 2.4 : 4, 10]} />
          <meshStandardMaterial color={BRICK} roughness={0.9} />
        </mesh>
      )),
    )}
    <Box p={[0, 1.2, 3.9]} s={[1.4, 0.3, 2.4]} r={[0.5, 0, 0]} c={BRICK_D} />
  </group>
);

/* ---------------- crowd (cheap people) ---------------- */
const Person: React.FC<{ p: V3; c: string; s?: number }> = ({ p, c, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.45, 0]} castShadow>
      <capsuleGeometry args={[0.17, 0.4, 4, 8]} />
      <meshStandardMaterial color={c} roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.95, 0]}>
      <sphereGeometry args={[0.15, 10, 8]} />
      <meshStandardMaterial color="#c08a5a" roughness={0.7} />
    </mesh>
  </group>
);

const CROWD = new Array(140).fill(0).map((_, i) => ({
  x: -22 + rand(i, 11) * 44,
  z: -26 + rand(i, 12) * 30,
  c: STUDENT_COLS[i % STUDENT_COLS.length],
  sp: (rand(i, 13) - 0.5) * 0.04,
}));

const VIHARAS: V3[] = [];
for (let i = 0; i < 5; i++) VIHARAS.push([-18 + i * 9, 0, -12], [-18 + i * 9, 0, -22]);

const Campus: React.FC<{ f: number }> = ({ f }) => (
  <group>
    {VIHARAS.map((p, i) => (
      <Vihara key={i} position={p} />
    ))}
    <SteppedTemple position={[0, 0, -32]} s={1.3} />
    {CROWD.map((c, i) => {
      const x = c.x + ((c.sp * f + 30) % 6) - 3;
      const blocked = VIHARAS.some((v) => Math.abs(x - v[0]) < 3.4 && Math.abs(c.z - v[2]) < 3.4);
      if (blocked) return null;
      return <Person key={i} p={[x, 0, c.z]} c={c.c} s={0.9} />;
    })}
  </group>
);

/* ---------------- free-schooling props ---------------- */
const HUTS = new Array(100).fill(0).map((_, i) => {
  const a = (i / 100) * Math.PI * 2 + rand(i, 21) * 0.05;
  const r = 9.5 + (i % 3) * 1.6;
  return { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.75 - 2, a };
});

const Hut: React.FC<{ p: V3; s: number }> = ({ p, s }) => (
  <group position={p} scale={s}>
    <Box p={[0, 0.3, 0]} s={[0.7, 0.6, 0.7]} c="#d8c49a" />
    <mesh position={[0, 0.85, 0]} castShadow>
      <coneGeometry args={[0.6, 0.6, 4]} />
      <meshStandardMaterial color="#8a6a3a" roughness={1} />
    </mesh>
  </group>
);

const Bowl: React.FC<{ p: V3; s: number }> = ({ p, s }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.25, 0]} castShadow>
      <sphereGeometry args={[0.5, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      <meshStandardMaterial color="#9a5a2a" side={2} />
    </mesh>
    <mesh position={[0, 0.3, 0]} scale={[1, 0.45, 1]}>
      <sphereGeometry args={[0.44, 16, 10]} />
      <meshStandardMaterial color="#f6f2e6" roughness={1} />
    </mesh>
  </group>
);

const Cloth: React.FC<{ p: V3; s: number }> = ({ p, s }) => (
  <group position={p} scale={s}>
    {["#d8781a", "#a8401a", "#e8b040"].map((c, i) => (
      <Box key={c} p={[0, 0.1 + i * 0.18, 0]} s={[0.9 - i * 0.05, 0.16, 0.7]} r={[0, i * 0.15, 0]} c={c} />
    ))}
  </group>
);

const Cot: React.FC<{ p: V3; s: number }> = ({ p, s }) => (
  <group position={p} scale={s}>
    <Box p={[0, 0.45, 0]} s={[1.3, 0.12, 0.7]} c="#7a5a30" />
    <Box p={[0, 0.53, 0]} s={[1.2, 0.06, 0.6]} c="#efe6d0" />
    <Box p={[-0.45, 0.62, 0]} s={[0.3, 0.12, 0.45]} c="#f8f4ea" />
    {[-0.55, 0.55].map((x) =>
      [-0.28, 0.28].map((z) => <Box key={`${x}${z}`} p={[x, 0.2, z]} s={[0.08, 0.4, 0.08]} c="#5a3a1e" />),
    )}
  </group>
);

/* ---------------- labels, map ---------------- */
const Label: React.FC<{ p: V3; text: string; s?: number; bg?: string; fg?: string; op?: number; sq?: boolean }> = ({ p, text, s = 1, bg = "#ffffff", fg = "#1a1a1a", op = 1, sq }) => {
  const tex = useMemo(() => (sq ? textTexture([{ text, size: 150, color: fg }], 200, 200, bg) : textTexture([{ text, size: text.length > 9 ? 74 : 92, color: fg }], 640, 160, bg)), [text, bg, fg, sq]);
  if (s <= 0.01) return null;
  return (
    <sprite position={p} scale={sq ? [0.8 * s, 0.8 * s, 1] : [2.4 * s, 0.6 * s, 1]}>
      <spriteMaterial map={tex} transparent opacity={op} depthWrite={false} />
    </sprite>
  );
};

const mapTexture = () => {
  const W = 1024;
  const H = 576;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f1e4c4";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(120,90,50,0.18)";
  g.lineWidth = 2;
  for (let x = 0; x <= W; x += 64) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, H);
    g.stroke();
  }
  for (let y = 0; y <= H; y += 64) {
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(W, y);
    g.stroke();
  }
  g.strokeStyle = "#8a6a3a";
  g.lineWidth = 10;
  g.strokeRect(14, 14, W - 28, H - 28);
  g.lineWidth = 3;
  g.strokeRect(30, 30, W - 60, H - 60);
  // compass rose
  const cx = 900;
  const cy = 470;
  g.fillStyle = "#8a6a3a";
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    g.beginPath();
    g.moveTo(cx + Math.sin(a) * 60, cy - Math.cos(a) * 60);
    g.lineTo(cx + Math.sin(a + 0.4) * 14, cy - Math.cos(a + 0.4) * 14);
    g.lineTo(cx + Math.sin(a - 0.4) * 14, cy - Math.cos(a - 0.4) * 14);
    g.fill();
  }
  g.font = "900 34px Poppins, Arial";
  g.textAlign = "center";
  g.fillText("N", cx, cy - 70);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// schematic positions (longitude/latitude scaled): Nalanda, Tibet (Lhasa), China (Chang'an), Korea
const MAPPT = (lon: number, lat: number): V3 => [(lon - 104) * 0.17, 0.06, -(lat - 30) * 0.3];
const NAL = MAPPT(85.4, 25.1);
const PLACES = [
  { key: "tibet", name: "TIBET", p: MAPPT(91.1, 29.6), c: "#d8781a" },
  { key: "china", name: "CHINA", p: MAPPT(108.9, 34.3), c: "#c0281e" },
  { key: "korea", name: "KOREA", p: MAPPT(129.2, 35.8), c: "#1a5ab0" },
];

const Pin: React.FC<{ p: V3; c: string; s: number }> = ({ p, c, s }) =>
  s <= 0 ? null : (
    <group position={p} scale={s}>
      <mesh position={[0, 0.5, 0]} rotation={[Math.PI, 0, 0]} castShadow>
        <coneGeometry args={[0.22, 0.9, 16]} />
        <meshStandardMaterial color={c} />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <sphereGeometry args={[0.34, 16, 12]} />
        <meshStandardMaterial color={c} />
      </mesh>
    </group>
  );

const MapBoard: React.FC<{ f: number; on: (k: string) => number }> = ({ f, on }) => {
  const tex = useMemo(() => mapTexture(), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.6, 0.03, 0]} receiveShadow>
        <planeGeometry args={[11, 6.2]} />
        <meshStandardMaterial map={tex} roughness={0.95} />
      </mesh>
      {/* Himalaya: a ridge of snowy peaks between Nalanda and Tibet */}
      {new Array(9).fill(0).map((_, i) => {
        const x = -4.6 + i * 0.55;
        const z = 0.75 - Math.sin(i * 0.5) * 0.25 + (i % 2) * 0.2;
        const h = 0.5 + rand(i, 31) * 0.4;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, h / 2, 0]} castShadow>
              <coneGeometry args={[0.3, h, 6]} />
              <meshStandardMaterial color="#8a8a7a" flatShading />
            </mesh>
            <mesh position={[0, h * 0.82, 0]}>
              <coneGeometry args={[0.11, h * 0.36, 6]} />
              <meshStandardMaterial color="#ffffff" flatShading />
            </mesh>
          </group>
        );
      })}
      <Pin p={NAL} c="#1a8a3a" s={0.8} />
      <Label p={[NAL[0] + 0.4, 1.6, NAL[2] + 0.3]} text="NALANDA" s={0.75} bg="#1a8a3a" fg="#ffffff" />
      {PLACES.map((pl, i) => {
        const v = on(pl.key);
        if (v <= 0) return null;
        const n = 26;
        const mid: V3 = [(pl.p[0] + NAL[0]) / 2, 1.4 + i * 0.3, (pl.p[2] + NAL[2]) / 2];
        return (
          <group key={pl.key}>
            <Pin p={pl.p} c={pl.c} s={pop(Math.min(1, v * 3)) * 0.7} />
            <Label p={[pl.p[0], 1.5, pl.p[2] - 0.2]} text={pl.name} s={pop(Math.min(1, v * 3)) * 0.7} bg={pl.c} fg="#ffffff" />
            {new Array(n).fill(0).map((_, k) => {
              const q = k / (n - 1);
              if (q > v * 1.4) return null;
              const a = 1 - q;
              const x = a * a * pl.p[0] + 2 * a * q * mid[0] + q * q * NAL[0];
              const y = 0.3 + 2 * a * q * mid[1];
              const z = a * a * pl.p[2] + 2 * a * q * mid[2] + q * q * NAL[2];
              const lead = Math.abs(((f * 0.02 + i * 0.3) % 1) - q) < 0.04;
              return (
                <mesh key={k} position={[x, y, z]}>
                  <sphereGeometry args={[lead ? 0.11 : 0.055, 8, 6]} />
                  <meshStandardMaterial color={lead ? "#ffd84d" : pl.c} emissive={lead ? "#ffb020" : "#000"} emissiveIntensity={lead ? 0.8 : 0} />
                </mesh>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};

/* ---------------- library tower ---------------- */
const BOOK_COLS = ["#c0392b", "#2b6ab0", "#e8b040", "#3a8a3a", "#8a3aa8", "#d8781a"];
const Tower: React.FC<{ floors: number; burn?: number; f: number; charred?: number }> = ({ floors, burn = 0, f, charred = 0 }) => {
  const tex = softTexture();
  const FH = 1.15;
  const full = Math.floor(floors);
  const part = floors - full;
  return (
    <group>
      {new Array(9).fill(0).map((_, k) => {
        const sc = k < full ? 1 : k === full ? pop(part) : 0;
        if (sc <= 0) return null;
        const w = 4.2 - k * 0.14;
        const wall = charred > 0 ? "#4a2a20" : k % 2 ? BRICK : BRICK_D;
        return (
          <group key={k} position={[0, k * FH, 0]} scale={[1, sc, 1]}>
            {/* back + sides; front is cut away to show the shelves */}
            <Box p={[0, FH / 2, -w / 2 + 0.12]} s={[w, FH, 0.24]} c={wall} />
            <Box p={[-w / 2 + 0.12, FH / 2, 0]} s={[0.24, FH, w]} c={wall} />
            <Box p={[w / 2 - 0.12, FH / 2, 0]} s={[0.24, FH, w]} c={wall} />
            <Box p={[0, 0.06, 0]} s={[w, 0.12, w]} c={charred > 0 ? "#2a1a14" : BRICK_L} />
            {[-1, 0, 1].map((col) =>
              charred > 0.5
                ? null
                : new Array(6).fill(0).map((_, b) => (
                    <Box key={`${col}${b}`} p={[col * 1.15 - 0.45 + b * 0.16, 0.42, -w / 2 + 0.45]} s={[0.13, 0.5 + ((b + k) % 3) * 0.08, 0.36]} c={BOOK_COLS[(b + k + col) % BOOK_COLS.length]} />
                  )),
            )}
            {[-1, 1].map((sg) => (
              <Box key={sg} p={[sg * (w / 2 - 0.12), FH / 2, w / 2 - 0.12]} s={[0.3, FH, 0.3]} c={BRICK_L} />
            ))}
          </group>
        );
      })}
      {full >= 9 && (
        <mesh position={[0, 9 * FH + 0.6, 0]} castShadow>
          <coneGeometry args={[2.2, 1.2, 4]} />
          <meshStandardMaterial color={charred > 0 ? "#3a2018" : BRICK_D} />
        </mesh>
      )}
      {burn > 0 && (
        <group>
          <pointLight position={[0, 5, 3]} color="#ff7a2a" intensity={60 * burn} distance={22} />
          {new Array(26).fill(0).map((_, i) => {
            const fl = Math.floor(rand(i, 41) * 9);
            const q = (f * 0.035 + rand(i, 42)) % 1;
            const s = (1.2 + q * 2.6) * Math.min(1, burn * 1.5);
            return (
              <sprite key={i} position={[(rand(i, 43) - 0.5) * 3, fl * FH + 0.5 + q * 2.6, (rand(i, 44) - 0.2) * 2]} scale={[s, s, 1]}>
                <spriteMaterial map={tex} color={q < 0.4 ? "#ff9a2a" : "#3a3236"} transparent opacity={(q < 0.4 ? 0.95 : 0.7) * (1 - q)} depthWrite={false} toneMapped={q >= 0.4} />
              </sprite>
            );
          })}
          {new Array(10).fill(0).map((_, i) => {
            const q = (f * 0.012 + i / 10) % 1;
            const s = 4 + q * 10;
            return (
              <sprite key={`s${i}`} position={[(rand(i, 45) - 0.5) * 2 + q * 3, 10 + q * 14, -1]} scale={[s, s, 1]}>
                <spriteMaterial map={tex} color="#2a2428" transparent opacity={0.6 * (1 - q) * burn} depthWrite={false} />
              </sprite>
            );
          })}
        </group>
      )}
    </group>
  );
};

/** fluttering burning pages */
const Pages: React.FC<{ f: number; n?: number }> = ({ f, n = 30 }) => (
  <group>
    {new Array(n).fill(0).map((_, i) => {
      const q = (f * 0.01 + rand(i, 51)) % 1;
      return (
        <mesh key={i} position={[(rand(i, 52) - 0.5) * 6 + Math.sin(f / 10 + i) * 0.6, 2 + q * 12, 1 + (rand(i, 53) - 0.5) * 3]} rotation={[f * 0.05 + i, f * 0.07 + i, 0]}>
          <planeGeometry args={[0.35, 0.22]} />
          <meshStandardMaterial color={q > 0.6 ? "#3a2a20" : "#f0dca8"} emissive="#ff6a1a" emissiveIntensity={q > 0.3 && q < 0.6 ? 0.6 : 0} side={2} />
        </mesh>
      );
    })}
  </group>
);

/** horse + rider (galloping) */
const Horseman: React.FC<{ position: V3; rotY?: number; f: number; seed?: number }> = ({ position, rotY = 0, f, seed = 0 }) => {
  const g = f * 0.45 + seed;
  const bob = Math.abs(Math.sin(g)) * 0.15;
  const tex = softTexture();
  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={[0, rotY, 0]}>
      <mesh position={[0, 1.25, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.38, 1.2, 6, 12]} />
        <meshStandardMaterial color="#5a3a24" />
      </mesh>
      <mesh position={[0, 1.75, 0.85]} rotation={[-0.6, 0, 0]} castShadow>
        <capsuleGeometry args={[0.18, 0.6, 4, 8]} />
        <meshStandardMaterial color="#5a3a24" />
      </mesh>
      <Box p={[0, 2.05, 1.25]} s={[0.26, 0.26, 0.6]} c="#4a2e1c" />
      {[
        [-0.22, 0.55, 0],
        [0.22, 0.55, Math.PI],
        [-0.22, -0.55, Math.PI],
        [0.22, -0.55, 0],
      ].map(([x, z, ph], i) => (
        <group key={i} position={[x, 1.05, z]} rotation={[Math.sin(g + ph) * 0.6, 0, 0]}>
          <mesh position={[0, -0.5, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.06, 1, 6]} />
            <meshStandardMaterial color="#4a2e1c" />
          </mesh>
        </group>
      ))}
      <Bean position={[0, 1.05, -0.1]} scale={0.8} pose={{ ...BP.sit, ra: [2.2, -0.2] }} look={RIDER} />
      <group position={[0.35, 3.0, 0.3]}>
        <mesh position={[0, -0.4, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.8, 6]} />
          <meshStandardMaterial color="#5a3a1e" />
        </mesh>
        <sprite scale={[0.9, 0.9, 1]}>
          <spriteMaterial map={tex} color="#ffa040" transparent opacity={0.95} depthWrite={false} toneMapped={false} />
        </sprite>
        <pointLight color="#ff9a3a" intensity={5} distance={5} />
      </group>
    </group>
  );
};

/* ---------------- ruins / new campus ---------------- */
const RUINS = new Array(26).fill(0).map((_, i) => ({ p: [-14 + (i % 7) * 4.6 + rand(i, 61), 0, -6 - Math.floor(i / 7) * 4.5] as V3, w: 2 + rand(i, 62) * 2.5, h: 0.4 + rand(i, 63) * 1.2, r: rand(i, 64) > 0.5 ? Math.PI / 2 : 0 }));

const NewCampus: React.FC = () => (
  <group>
    {[
      [-7, -6, 6, 3.2],
      [3, -8, 8, 4],
      [-2, -16, 10, 5],
      [9, -15, 5, 3],
    ].map(([x, z, w, h], i) => (
      <group key={i} position={[x, 0, z]}>
        <Box p={[0, h / 2, 0]} s={[w, h, 3.5]} c="#e8d2b0" />
        <Box p={[0, h + 0.15, 0]} s={[w + 0.4, 0.3, 3.9]} c="#c8a880" />
        {new Array(Math.floor(w / 1.2)).fill(0).map((_, k) => (
          <mesh key={k} position={[-w / 2 + 0.8 + k * 1.2, h * 0.55, 1.76]}>
            <planeGeometry args={[0.6, h * 0.5]} />
            <meshStandardMaterial color="#5a7a8a" metalness={0.4} roughness={0.2} />
          </mesh>
        ))}
      </group>
    ))}
    {new Array(10).fill(0).map((_, i) => (
      <group key={`t${i}`} position={[-12 + i * 2.8, 0, -1 - (i % 2) * 2]}>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[0.08, 0.1, 1.4, 6]} />
          <meshStandardMaterial color="#6a4a2a" />
        </mesh>
        <mesh position={[0, 1.7, 0]} castShadow>
          <sphereGeometry args={[0.8, 12, 10]} />
          <meshStandardMaterial color="#4a9a3a" roughness={0.9} />
        </mesh>
      </group>
    ))}
  </group>
);

/* ---------------- world ---------------- */
const World: React.FC<WP> = ({ f, x, ramp, after }) => {
  const tex = softTexture();
  if (x.set === "campus") {
    return (
      <>
        <Studio warm top="#c8d8e8" horizon="#f4eee2" floor="#e6dcc8" size={30} fogNear={50} fogFar={150} />
        <Campus f={f} />
        <Bean position={[1.2, 0, 4]} rotY={-0.3} pose={walk(f * 0.15, 0.7)} look={XUAN} />
        <Bean position={[-1.2, 0, 4.6]} rotY={0.3} pose={BP.cheer} look={YOU} />
      </>
    );
  }
  if (x.set === "free") {
    const hutsOn = ramp(x.hutsAt, 30);
    return (
      <>
        <Studio warm top="#d8e4c8" horizon="#f6f2e4" floor="#e4e8cc" size={18} fogNear={40} fogFar={120} />
        <Vihara position={[0, 0, -2]} s={0.8} />
        {HUTS.map((h, i) => {
          const v = Math.max(0, Math.min(1, hutsOn * 1.6 - (i / 100) * 0.6));
          return v > 0 ? <Hut key={i} p={[h.x, 0, h.z]} s={pop(v)} /> : null;
        })}
        {hutsOn > 0.6 &&
          new Array(24).fill(0).map((_, i) => {
            const h = HUTS[(i * 13) % 100];
            const q = (f * 0.018 + i / 24) % 1;
            return (
              <mesh key={`g${i}`} position={[lerp(h.x, 0, q), 0.25 + Math.sin(q * Math.PI) * 0.8, lerp(h.z, -2, q)]}>
                <sphereGeometry args={[0.18, 8, 6]} />
                <meshStandardMaterial color="#e8c040" emissive="#c89a20" emissiveIntensity={0.3} />
              </mesh>
            );
          })}
        <Bowl p={[-2.2, 0, 2.6]} s={pop(ramp(x.foodAt, 10))} />
        <Cloth p={[0, 0, 3.0]} s={pop(ramp(x.clothAt, 10))} />
        <Cot p={[2.3, 0, 2.6]} s={pop(ramp(x.roomAt, 10))} />
        <Bean position={[0, 0, 5]} rotY={0} scale={0.8} pose={after(x.freeAt) ? BP.cheer : BP.idle} look={YOU} />
      </>
    );
  }
  if (x.set === "class") {
    return (
      <>
        <Studio warm top="#e8d8c0" horizon="#f8f0e4" floor="#e8d8bc" size={10} fogNear={24} fogFar={70} />
        <Box p={[0, 0.25, -2.2]} s={[2.4, 0.5, 1.6]} c={BRICK_L} />
        <Bean position={[0, 0.5, -2.2]} pose={{ ...BP.sit, ra: [1.6, -0.3], head: [Math.sin(f / 20) * 0.3, 0] }} look={MONK} />
        {new Array(12).fill(0).map((_, i) => {
          const row = Math.floor(i / 4);
          const col = i % 4;
          const p: V3 = [-2.4 + col * 1.6 + (row % 2) * 0.4, 0, 0.6 + row * 1.5];
          return (
            <group key={i}>
              <Bean position={p} rotY={Math.PI} scale={0.85} pose={{ ...BP.sit, head: [0, 0.1 + Math.sin(f / 15 + i) * 0.08] }} look={{ ...MONK, body: STUDENT_COLS[i % STUDENT_COLS.length], legs: STUDENT_COLS[i % STUDENT_COLS.length] }} />
              <Box p={[p[0], 0.05, p[2] - 0.55]} s={[0.7, 0.04, 0.16]} c="#d8c08a" />
            </group>
          );
        })}
        {[
          ["BUDDH DHARM", x.a1, "#a8401a"],
          ["TARK", x.a2, "#2b6ab0"],
          ["VYAKARAN", x.a3, "#3a8a3a"],
          ["CHIKITSA", x.a4, "#c0392b"],
        ].map(([t, k, c], i) => (
          <Label key={i} p={[-1.0 + (i % 2) * 2.0, 3.8 - Math.floor(i / 2) * 0.7, -2.5]} text={t as string} s={pop(ramp(k, 10)) * 0.7} bg={c as string} fg="#ffffff" />
        ))}
      </>
    );
  }
  if (x.set === "map") {
    return (
      <>
        <Studio top="#cfe0ee" horizon="#f2f4f2" floor="#e8ecea" size={14} fogNear={40} fogFar={110} />
        <MapBoard f={f} on={(k) => ramp(x[k], 30)} />
      </>
    );
  }
  if (x.set === "tower") {
    const grow = x.grow ? Math.min(9, 1 + 8 * ramp(x.grow, 40)) : 9;
    return (
      <>
        <Studio warm top="#d4dde8" horizon="#f4efe6" floor="#e6ddcc" size={14} fogNear={34} fogFar={100} />
        <Tower floors={grow} f={f} />
        <Bean position={[3.2, 0, 2.4]} rotY={-0.4} pose={{ ...BP.idle, head: [0, -0.5] }} look={{ ...YOU, eyes: grow > 6 ? "wide" : "normal" }} />
        {new Array(Math.floor(grow)).fill(0).map((_, k) => (
          <Label key={k} p={[-2.6, k * 1.15 + 0.6, 1.8]} text={`${k + 1}`} s={0.7} bg="#1a1a1a" fg="#ffd84d" sq />
        ))}
      </>
    );
  }
  if (x.set === "attack") {
    const burn = ramp(x.burnAt, 30);
    const ride = Math.min(1, f / 120);
    return (
      <>
        <Studio top={burn > 0 ? "#3a1a14" : "#5a4a5a"} horizon={burn > 0 ? "#8a3a1a" : "#c8a890"} floor={burn > 0 ? "#6a4a3a" : "#a8988a"} size={14} fogNear={30} fogFar={90} />
        <Tower floors={9} burn={burn} f={f} />
        {[0, 1, 2, 3].map((i) => (
          <Horseman key={i} position={[lerp(9 + i * 1.5, 3.2 + i * 1.3, ride), 0, 4 + (i % 2) * 1.6 - i * 0.4]} rotY={-Math.PI / 2 - 0.25} f={f} seed={i * 1.7} />
        ))}
        {burn > 0 && <Burst position={[0, 2, 1]} at={x.burnFrame as number} scale={0.35} snow={false} />}
      </>
    );
  }
  if (x.set === "months") {
    const cyc = (f / 30) * Math.PI;
    const night = 0.5 + 0.5 * Math.cos(cyc);
    const mixC = (a: string, b: string, t: number) => "#" + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
    return (
      <>
        <Studio top={mixC("#7a5a4a", "#0a0a1a", night)} horizon={mixC("#c88a5a", "#3a1a14", night)} floor={mixC("#7a6050", "#2a1a14", night)} size={14} fogNear={30} fogFar={90} />
        <Tower floors={9} burn={1} f={f} charred={ramp(x.charAt, 60)} />
        <Pages f={f} />
        <group position={[6, 7 + Math.sin(cyc) * 3, -8]}>
          <mesh>
            <sphereGeometry args={[0.8, 16, 12]} />
            <meshBasicMaterial color={night > 0.5 ? "#f0f0ff" : "#ffd27a"} toneMapped={false} />
          </mesh>
        </group>
        <sprite position={[0, 8, -2]} scale={[18, 18, 1]}>
          <spriteMaterial map={tex} color="#ff6a1a" transparent opacity={0.25} depthWrite={false} />
        </sprite>
      </>
    );
  }
  if (x.set === "ruins") {
    return (
      <>
        <Studio top="#a8c8e8" horizon="#eef2ea" floor="#b8cca0" size={22} fogNear={40} fogFar={120} />
        <SteppedTemple position={[3, 0, -14]} s={1.4} ruin />
        {RUINS.map((r, i) => (
          <Box key={i} p={[r.p[0], r.h / 2, r.p[2]]} s={[r.w, r.h, 0.9]} r={[0, r.r, 0]} c={i % 3 ? BRICK : BRICK_L} />
        ))}
        {[-3, -1.5, 1.2].map((px, i) => (
          <Bean key={i} position={[px, 0, 2 - i * 0.8]} rotY={Math.PI + 0.3 * (i - 1)} scale={0.9} pose={i === 1 ? BP.point : BP.idle} look={{ ...YOU, body: ["#2b6ab0", "#e8b040", "#c0392b"][i], legs: "#2a2f3a", backpack: undefined }} />
        ))}
      </>
    );
  }
  if (x.set === "newcampus") {
    return (
      <>
        <Studio top="#9ac0e8" horizon="#eef4f2" floor="#a8c890" size={22} fogNear={40} fogFar={120} />
        <NewCampus />
        {new Array(6).fill(0).map((_, i) => (
          <Bean key={i} position={[-6 + i * 2.4 + ((f * 0.03) % 1.2), 0, 1.5 + (i % 2) * 1.2]} rotY={Math.PI / 2} scale={0.8} pose={walk(f * 0.15 + i, 0.6)} look={{ body: STUDENT_COLS[i % 5], legs: "#2a2f3a", hat: "hair", hatColor: "#1a1410", skin: "#c08a5a", backpack: "#2b6ab0" }} />
        ))}
      </>
    );
  }
  if (x.set === "odds") {
    const pass = [2, 5, 7];
    const show2 = after(x.twoAt);
    const show3 = after(x.threeAt);
    const go = ramp(x.goAt, 40);
    return (
      <>
        <Studio warm top="#e2d4c0" horizon="#f6efe4" floor="#ece2d0" size={14} fogNear={30} fogFar={90} />
        <group position={[0, 0, -9]} scale={0.9}>
          <Gate />
        </group>
        {new Array(10).fill(0).map((_, i) => {
          const isPass = (i === 2 || i === 7) ? show2 : i === 5 ? show3 : false;
          const fail = !pass.includes(i) && show2;
          const z0 = i < 5 ? 1.3 : 0;
          const p: V3 = [-2.4 + (i % 5) * 1.2, 0, isPass ? lerp(z0, -6, go) : z0];
          const pose: BeanPose = isPass ? (go > 0 ? walk(f * 0.25 + i, 0.8) : BP.cheer) : fail ? BP.facepalm : BP.idle;
          return (
            <group key={i}>
              <Bean position={p} rotY={isPass && go > 0 ? Math.PI : 0} scale={0.8} pose={pose} look={{ ...YOU, body: fail ? "#b8b0a8" : isPass ? "#5ac86a" : YOU.body }} />
              {(isPass || fail) && (
                <Label p={[p[0], i < 5 ? 2.0 : 2.5, p[2]]} text={isPass ? "PAAS" : "FAIL"} s={0.42} bg={isPass ? "#1a8a3a" : "#c0281e"} fg="#ffffff" />
              )}
            </group>
          );
        })}
      </>
    );
  }
  // gate (default): YOU walks up to the gate; the dwarpandit stops you with a question
  const walkIn = x.walkIn === true;
  const approach = walkIn ? Math.min(1, f / 110) : 1;
  const failed = after(x.failAt);
  const q = ramp(x.askAt, 12);
  return (
    <>
      <Studio warm top="#e2d4c0" horizon="#f6efe4" floor="#ece2d0" size={14} fogNear={30} fogFar={90} />
      <Gate />
      <group position={[0, 0, -12]}>
        <Vihara position={[-4, 0, -2]} s={0.9} />
        <SteppedTemple position={[5, 0, -4]} s={0.8} />
      </group>
      <Bean position={[0, 0, 1.6]} rotY={0} pose={after(x.stopAt) || !walkIn ? { ...BP.point, ra: [1.6, -0.1] } : BP.idle} look={PANDIT} />
      <Bean
        position={[lerp(-0.3, 0.2, approach), 0, lerp(9, 4.0, approach)]}
        rotY={Math.PI}
        pose={failed ? BP.shock : approach < 1 ? walk(f * 0.2, 0.8) : BP.idle}
        look={{ ...YOU, eyes: failed ? "wide" : "normal" }}
      />
      {q > 0 &&
        [-0.7, 0, 0.7].map((dx, i) => (
          <Label key={i} p={[dx, 2.8 + i * 0.3 + Math.sin(f / 8 + i) * 0.08, 1.6]} text="?" s={pop(Math.min(1, q * 1.5 - i * 0.2)) * 0.75} bg="#ffd84d" fg="#1a1a1a" sq />
        ))}
    </>
  );
};

const wfScene = (scene: string, key: string) => {
  const sc = (timelineJson as Timeline).scenes.find((s) => s.id === scene)!;
  const w = sc.words.find((ww) => ww.key === key)!;
  return Math.round(w.start * 30);
};

export const SCENES = makeScenes(World, {
  hook: sh([0.6, 3.0, 16], [0.4, 2.4, 11.5], [0, 2.0, 1], [0, 1.8, 1.5], {
    entry: false,
    exp: 1.15,
    x: { walkIn: true, stopAt: "gate", failAt: "fail" },
    ov: [chip("1400 SAAL PEHLE", "1400", { bg: "#7a4a10", until: "gate" }), stamp("FAIL!", "fail", { size: 130 })],
  }),
  gate: sh([2.2, 2.8, 9.2], [1.8, 2.6, 8.2], [0, 1.9, 1.6], [0, 2.1, 1.6], {
    exp: 1.15,
    x: { askAt: "kathin" },
    ov: [tag("DWARPANDIT (DWAARPAL VIDWAN)", "dwarpandit", { size: 40, until: "sawaal" }), stamp("KATHIN SAWAAL", "sawaal", { size: 84 })],
  }),
  odds: sh([0, 4.2, 11], [0, 3.8, 10], [0, 1.0, -1.5], [0, 1.0, -2], {
    exp: 1.15,
    x: { set: "odds", twoAt: "do", threeAt: "teen", goAt: "andar" },
    ov: [stamp("10 MEIN SE SIRF 2-3!", "sirf", { size: 76, y: 520 })],
  }),
  inside: sh([0, 3, 14], [0, 14, 22], [0, 1.5, 0], [0, 1, -14], {
    exp: 1.15,
    x: { set: "campus" },
    ov: [tag("XUANZANG (CHINI YATRI, 7VI SADI)", "xuanzang", { size: 38, until: "10" }), stamp("~10,000 CHHATRA!", "10", { size: 92 })],
  }),
  free: sh([0, 5, 12], [0, 9, 18], [0, 1, 1], [0, 0.5, -1], {
    exp: 1.15,
    x: { set: "free", freeAt: "zero", hutsAt: "100", foodAt: "khana", clothAt: "kapde", roomAt: "kamra" },
    ov: [stamp("FEES: ZERO", "zero", { size: 104, color: "#1a8a3a", until: "100" }), tag("100 GAON KA KAR", "100", { size: 50, until: "muft" }), stamp("SAB MUFT!", "muft", { size: 110, color: "#1a8a3a" })],
  }),
  study: sh([0, 4.6, 9.5], [0, 4.2, 8.5], [0, 1.9, -1], [0, 2.0, -1.2], {
    exp: 1.15,
    x: { set: "class", a1: "buddh", a2: "tark", a3: "vyakaran", a4: "chikitsa" },
  }),
  world: sh([0.6, 17.5, 9.5], [0.6, 16.5, 8.5], [0.6, 0, -0.2], [0.6, 0, -0.2], {
    exp: 1.15,
    x: { set: "map", china: "china", korea: "korea", tibet: "tibet" },
  }),
  library: sh([0.4, 3.2, 12], [0.6, 6.5, 15.5], [0, 2.2, 0], [0, 5.4, 0], {
    exp: 1.15,
    x: { set: "tower", grow: "imaarat" },
    ov: [tag("DHARMAGANJ", "library", { size: 56, until: "parampara" }), chip("TIBETI PARAMPARA", "parampara", { bg: "#5a3a7a", until: "nau" }), stamp("9 MANZIL!", "nau", { size: 110 })],
  }),
  attack: sh([6, 3, 15], [5, 4.5, 13], [1.8, 2.5, 2], [0, 5, 0], {
    exp: 1.2,
    flash: "jala",
    shake: 0.02,
    x: { set: "attack", burnAt: "jala", burnFrame: wfScene("attack", "jala") },
    ov: [date("~1200", "SAN", "1200", { until: "kehte" }), chip("KEHTE HAIN...", "kehte", { bg: "#3a2a5a", until: "bakhtiyar" }), tag("BAKHTIYAR KHILJI", "bakhtiyar", { size: 54, until: "jala" }), stamp("AAG!", "jala", { size: 130 })],
  }),
  months: sh([0, 4, 17], [0, 6, 15], [0, 5, 0], [0, 6, 0], {
    exp: 1.2,
    x: { set: "months", charAt: "jalti" },
    ov: [stamp("MAHINON TAK!", "mahinon", { size: 100 }), chip("(PARAMPARA)", "mahinon", { bg: "#3a2a5a", y: 760 })],
  }),
  today: sh([-2, 5, 16], [-1, 4, 12], [1, 1, -6], [1.5, 1.2, -8], {
    exp: 1.15,
    x: { set: "ruins" },
    cut: { at: "2024", p: [[0, 6, 16], [0, 5, 13]], l: [[0, 1.5, -6], [0, 1.8, -8]], x: { set: "newcampus" } },
    ov: [chip("UNESCO VISHWA DHAROHAR (2016)", "unesco", { bg: "#1a4a8a", until: "2024" }), date("2024", "SAN", "2024"), tag("NAYA NALANDA, RAJGIR", "naya", { size: 50 })],
  }),
  cta: sh([2.2, 2.8, 9.4], [2.0, 2.7, 8.8], [0, 2.0, 1.6], [0, 2.1, 1.6], { exp: 1.15, x: { askAt: "aap" }, ov: [cta("HAAN, PAAS!", "NAHI, FAIL!")] }),
});

const short = makeShort({ timeline: timelineJson as Timeline, scenes: SCENES, audio: "nalanda/mix.m4a", line1: "AGAR AAP", line2: "NALANDA JAATE...", nudge: "inside" });
export const Nalanda = short.Ep;
export const nalandaFrames = short.total;
