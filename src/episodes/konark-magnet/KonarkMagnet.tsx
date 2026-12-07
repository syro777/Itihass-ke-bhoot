/* Konark Sun Temple as a Zack-style "Agar aap..." explainer: the stone chariot of Surya, the magnet legend
 * (framed as a legend), the fallen tower, the 1903 sand fill, the 2022 removal and the wheel on the 10-rupee note.
 * All models are original low-poly builds; the banknote is a stylised illustration, not a copy of a real note. */
import React, { useMemo } from "react";
import * as THREE from "three";
import { BP, Bean, BeanLook, walk } from "../../components/three/Bean";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { Studio } from "../../components/three/Studio";
import { rand, softTexture, textTexture } from "../../components/three/World";
import { lerp, Timeline } from "../../lib/util";
import timelineJson from "../../data/konark-magnet.timeline.json";

const ST = "#9a7656";
const ST_L = "#b8946e";
const ST_D = "#76583e";
const DARK = "#1a1214";
const YOU: BeanLook = { body: "#f2ead8", legs: "#e8dcc0", hat: "turban", hatColor: "#d89a30", skin: "#b07a4a" };
const YOU_NOW: BeanLook = { body: "#2b6ab0", legs: "#2a2f3a", hat: "hair", hatColor: "#1a1410", skin: "#c08a5a" };
const SAILOR: BeanLook = { body: "#3a3a5a", legs: "#2a2a34", hat: "beanie", hatColor: "#8a1a1a", skin: "#e8c0a0", beard: "#5a3a20" };
const BRIT: BeanLook = { body: "#d8ccb0", legs: "#c8bc9a", hat: "ranger", hatColor: "#efe8d4", skin: "#f0c8a8", beard: "#8a5a30" };
const WORKER: BeanLook = { body: "#f07a1a", legs: "#3a3a44", hat: "cap", hatColor: "#f4c020", skin: "#b07a4a" };

const pop = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : Math.sin(v * Math.PI * 0.5) * (1 + 0.25 * Math.sin(v * Math.PI)));

const Box: React.FC<{ p: V3; s: V3; c?: string; r?: V3; e?: string; ei?: number; op?: number }> = ({ p, s, c = ST, r = [0, 0, 0], e, ei = 0, op }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.9} emissive={e ?? "#000"} emissiveIntensity={ei} transparent={op !== undefined} opacity={op ?? 1} />
  </mesh>
);

const Label: React.FC<{ p: V3; text: string; s?: number; bg?: string; fg?: string; sq?: boolean }> = ({ p, text, s = 1, bg = "#ffffff", fg = "#1a1a1a", sq }) => {
  const tex = useMemo(() => (sq ? textTexture([{ text, size: 150, color: fg }], 200, 200, bg) : textTexture([{ text, size: text.length > 9 ? 74 : 92, color: fg }], 640, 160, bg)), [text, bg, fg, sq]);
  if (s <= 0.01) return null;
  return (
    <sprite position={p} scale={sq ? [0.8 * s, 0.8 * s, 1] : [2.4 * s, 0.6 * s, 1]}>
      <spriteMaterial map={tex} depthWrite={false} />
    </sprite>
  );
};

/* ---------------- the stone chariot ---------------- */
/** Carved wheel in the XY plane (axis Z). */
const Wheel: React.FC<{ p: V3; r?: number; rotY?: number; hi?: number; c?: string; shadowA?: number }> = ({ p, r = 0.75, rotY = 0, hi = 0, c = ST_L, shadowA }) => {
  const mat = <meshStandardMaterial color={c} roughness={0.85} emissive="#e0a020" emissiveIntensity={hi * 0.8} />;
  return (
    <group position={p} rotation={[0, rotY, 0]}>
      <mesh castShadow>
        <torusGeometry args={[r * 0.9, r * 0.1, 8, 36]} />
        {mat}
      </mesh>
      <mesh>
        <torusGeometry args={[r * 0.62, r * 0.035, 6, 30]} />
        {mat}
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[r * 0.17, r * 0.17, r * 0.28, 18]} />
        {mat}
      </mesh>
      {new Array(16).fill(0).map((_, k) => (
        <group key={k} rotation={[0, 0, (k * Math.PI) / 8]}>
          <mesh position={[0, r * 0.52, 0]} castShadow>
            <boxGeometry args={[k % 2 ? r * 0.05 : r * 0.13, r * 0.72, r * 0.08]} />
            {mat}
          </mesh>
          {k % 2 === 0 && (
            <mesh position={[0, r * 0.48, r * 0.05]}>
              <sphereGeometry args={[r * 0.07, 8, 6]} />
              {mat}
            </mesh>
          )}
        </group>
      ))}
      {shadowA !== undefined && (
        <group rotation={[0, 0, shadowA]}>
          <mesh position={[0, r * 0.45, r * 0.1]}>
            <planeGeometry args={[r * 0.07, r * 0.9]} />
            <meshBasicMaterial color="#1a0e06" transparent opacity={0.75} />
          </mesh>
        </group>
      )}
    </group>
  );
};

const Horse: React.FC<{ p: V3; f: number; seed: number; c?: string }> = ({ p, f, seed, c = ST }) => {
  const rear = seed % 3 === 0 ? 0.15 + Math.sin(f / 12 + seed) * 0.04 : 0;
  return (
    <group position={p} rotation={[-rear, 0, 0]}>
      <mesh position={[0, 1.2, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.32, 1.1, 6, 12]} />
        <meshStandardMaterial color={c} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.75, 0.75]} rotation={[0.6, 0, 0]} castShadow>
        <boxGeometry args={[0.26, 0.8, 0.34]} />
        <meshStandardMaterial color={c} roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.05, 1.08]} rotation={[1.2, 0, 0]} castShadow>
        <boxGeometry args={[0.24, 0.55, 0.3]} />
        <meshStandardMaterial color={c} roughness={0.85} />
      </mesh>
      {[
        [-0.18, 0.55],
        [0.18, 0.55],
        [-0.18, -0.55],
        [0.18, -0.55],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.5 + (i < 2 ? rear * 2 : 0), z]} rotation={[i < 2 ? -rear * 3 : 0, 0, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.06, 1.0, 6]} />
          <meshStandardMaterial color={c} roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 1.2, -0.85]} rotation={[-0.6, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.1, 0.7, 6]} />
        <meshStandardMaterial color={c} roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.0, 0.62]} rotation={[0.6, 0, 0]}>
        <boxGeometry args={[0.08, 0.7, 0.16]} />
        <meshStandardMaterial color={c === DARK ? DARK : ST_D} roughness={0.9} />
      </mesh>
      {[-0.08, 0.08].map((ex) => (
        <mesh key={ex} position={[ex, 2.38, 0.98]} rotation={[0.3, 0, 0]}>
          <coneGeometry args={[0.05, 0.16, 5]} />
          <meshStandardMaterial color={c} />
        </mesh>
      ))}
      <mesh position={[0, 1.22, 0.05]}>
        <torusGeometry args={[0.36, 0.045, 6, 18]} />
        <meshStandardMaterial color={c === DARK ? DARK : "#d8a840"} metalness={0.5} roughness={0.4} />
      </mesh>
    </group>
  );
};

const DEUL_PTS = (() => {
  const pts: THREE.Vector2[] = [];
  const N = 30;
  for (let i = 0; i <= N; i++) {
    const y = (i / N) * 13;
    const r = 1.6 + 2.9 * Math.pow(Math.cos((y / 13) * (Math.PI / 2)), 0.7);
    pts.push(new THREE.Vector2(r + (i % 2 ? -0.08 : 0), y));
  }
  return pts;
})();

const WHEEL_Z = new Array(12).fill(0).map((_, i) => -6.6 + i * 1.2);
const HORSE_X = [-2.7, -1.8, -0.9, 0, 0.9, 1.8, 2.7];

const Rubble: React.FC<{ s: number; c: string }> = ({ s, c }) => {
  const R = useMemo(() => new Array(40).fill(0).map((_, i) => ({ x: (rand(i, 31) - 0.5) * 9, z: -3.8 + (rand(i, 32) - 0.5) * 8, w: 0.5 + rand(i, 33) * 1.0, r: rand(i, 34) * 3 })), []);
  if (s <= 0) return null;
  return (
    <group scale={[1, s, 1]}>
      {R.map((b, i) => (
        <Box key={i} p={[b.x, 1.8 + b.w * 0.3, b.z]} s={[b.w, b.w * 0.6, b.w * 0.8]} r={[0, b.r, b.r * 0.2]} c={i % 3 ? c : ST_D} />
      ))}
    </group>
  );
};

/** Jagamohana (audience hall). cut: front wall removed to show the inside; sand 0..1; seal 0..1 closes the front. */
const Jagamohana: React.FC<{ c: string; cl: string; cut?: boolean; sand?: number; seal?: number; pour?: boolean; f: number }> = ({ c, cl, cut, sand = 0, seal = 0, pour, f }) => (
  <group position={[0, 1.8, 3.2]}>
    {cut ? (
      <>
        <Box p={[0, 2, -3]} s={[6.4, 4, 0.5]} c={c} />
        <Box p={[-2.95, 2, 0]} s={[0.5, 4, 6.4]} c={c} />
        <Box p={[2.95, 2, 0]} s={[0.5, 4, 6.4]} c={c} />
        {[-1, 1].map((sd) => (
          <Box key={sd} p={[sd * 2.95, 2, 3.0]} s={[0.52, 4.02, 0.52]} c={cl} />
        ))}
        <Box p={[0, 3.85, 3.0]} s={[6.4, 0.3, 0.5]} c={cl} />
        <Box p={[0, 0.05, 0]} s={[5.4, 0.1, 5.6]} c="#5a4430" />
        {sand > 0 && (
          <>
            <Box p={[0, (sand * 3.7) / 2 + 0.1, 0]} s={[5.38, sand * 3.7, 5.6]} c="#e2c890" />
            <mesh position={[0, sand * 3.7 + 0.1, 0]}>
              <coneGeometry args={[2.2, 0.6 * Math.min(1, sand * 3), 18]} />
              <meshStandardMaterial color="#e8d098" roughness={1} />
            </mesh>
          </>
        )}
        {pour && (
          <mesh position={[0, 3.2, 0]}>
            <cylinderGeometry args={[0.12, 0.2, 2.0 - sand * 1.8 + 0.4, 8]} />
            <meshStandardMaterial color="#e8d098" emissive="#5a4420" emissiveIntensity={0.2} />
          </mesh>
        )}
        {seal > 0 && <Box p={[0, (seal * 4) / 2, 3.0]} s={[5.4, seal * 4, 0.45]} c="#c8b89a" />}
      </>
    ) : (
      <>
        <Box p={[0, 2, 0]} s={[6.4, 4, 6.4]} c={c} />
        {[-1, 1].map((sd) => (
          <Box key={sd} p={[sd * 1.8, 1.4, 3.22]} s={[1.0, 2.8, 0.08]} c={cl} />
        ))}
        <Box p={[0, 1.4, 3.22]} s={[1.3, 2.6, 0.06]} c="#2a1a12" />
      </>
    )}
    {new Array(8).fill(0).map((_, k) => (
      <Box key={k} p={[0, 4.25 + k * 0.62, 0]} s={[6.6 - k * 0.62, 0.48, 6.6 - k * 0.62]} c={k % 3 === 2 ? cl : c} />
    ))}
    <mesh position={[0, 9.3, 0]} castShadow>
      <cylinderGeometry args={[1.0, 1.05, 0.45, 24]} />
      <meshStandardMaterial color={cl} roughness={0.85} flatShading />
    </mesh>
    <mesh position={[0, 9.85, 0]}>
      <sphereGeometry args={[0.35, 12, 10]} />
      <meshStandardMaterial color={cl} />
    </mesh>
  </group>
);

type TempleProps = {
  f: number;
  dark?: boolean;
  deul?: number; // 1 = full tower, 0 = collapsed
  rubble?: number;
  hiWheels?: number; // how many wheels glow
  cut?: boolean;
  sand?: number;
  seal?: number;
  pour?: boolean;
  wobble?: number;
};
const Temple: React.FC<TempleProps> = ({ f, dark, deul = 1, rubble = 0, hiWheels = 0, cut, sand, seal, pour, wobble = 0 }) => {
  const c = dark ? DARK : ST;
  const cl = dark ? "#241a1a" : ST_L;
  const cd = dark ? "#140e0e" : ST_D;
  const lathe = useMemo(() => new THREE.LatheGeometry(DEUL_PTS, 4), []);
  const wz = wobble * Math.sin(f / 2.2) * 0.05;
  const wx = wobble * Math.sin(f / 3.1 + 1) * 0.03;
  return (
    <group rotation={[wx, 0, wz]}>
      {/* plinth */}
      <Box p={[0, 0.9, 0]} s={[7, 1.8, 15]} c={c} />
      <Box p={[0, 1.75, 0]} s={[7.2, 0.14, 15.2]} c={cl} />
      <Box p={[0, 0.15, 0]} s={[7.3, 0.3, 15.3]} c={cd} />
      {/* steps */}
      {[0, 1, 2, 3, 4].map((k) => (
        <Box key={k} p={[0, 0.18 + k * 0.36, 8.6 - k * 0.32]} s={[2.4, 0.36, 0.34]} c={cl} />
      ))}
      {/* 24 wheels */}
      {[-1, 1].map((sd) =>
        WHEEL_Z.map((z, i) => {
          const idx = sd < 0 ? i : 12 + i;
          return <Wheel key={`${sd}${i}`} p={[sd * 3.62, 0.85, z]} r={0.78} rotY={Math.PI / 2} hi={hiWheels > idx ? 1 : 0} c={dark ? "#241a1a" : ST_L} />;
        }),
      )}
      {/* seven horses */}
      {HORSE_X.map((x, i) => (
        <Horse key={i} p={[x, 0, 10.2 + (i % 2) * 0.5]} f={f} seed={i} c={dark ? DARK : ST} />
      ))}
      <Jagamohana c={c} cl={cl} cut={cut} sand={sand} seal={seal} pour={pour} f={f} />
      {/* deul (main tower) */}
      <group position={[0, 1.8, -3.8]}>
        <Box p={[0, deul > 0 ? 2.1 : 1.3, 0]} s={[6.4, deul > 0 ? 4.2 : 2.6, 6.4]} c={c} />
        {deul <= 0 &&
          [-2.4, -0.8, 0.8, 2.4].map((x, i) => <Box key={i} p={[x, 2.6 + rand(i, 41) * 0.8, (rand(i, 42) - 0.5) * 4]} s={[1.3, 1.2 + rand(i, 43), 1.4]} c={c} />)}
        {deul > 0 && (
          <group position={[0, 4.2 + (1 - deul) * -6, 0]} scale={[1, Math.max(0.05, deul), 1]}>
            <mesh geometry={lathe} rotation={[0, Math.PI / 4, 0]} castShadow>
              <meshStandardMaterial color={c} roughness={0.9} flatShading />
            </mesh>
            <mesh position={[0, 13.25, 0]} castShadow>
              <cylinderGeometry args={[1.7, 1.75, 0.6, 24]} />
              <meshStandardMaterial color={cl} roughness={0.85} flatShading />
            </mesh>
            <mesh position={[0, 13.8, 0]}>
              <cylinderGeometry args={[0.5, 1.0, 0.5, 12]} />
              <meshStandardMaterial color={c} />
            </mesh>
            <mesh position={[0, 14.4, 0]}>
              <sphereGeometry args={[0.5, 14, 10]} />
              <meshStandardMaterial color={cl} />
            </mesh>
            <mesh position={[0, 15.1, 0]}>
              <coneGeometry args={[0.18, 0.8, 8]} />
              <meshStandardMaterial color={cl} />
            </mesh>
          </group>
        )}
      </group>
      <Rubble s={rubble} c={c} />
    </group>
  );
};

const FALL = new Array(9).fill(0).map((_, i) => ({ x: (i % 2 ? 1 : -1) * (3.0 + rand(i, 51) * 1.2), z: -3.8 + (rand(i, 52) - 0.2) * 5, y0: 9 + rand(i, 53) * 8, d: rand(i, 54) * 0.4, w: 0.4 + rand(i, 55) * 0.5 }));
const Falling: React.FC<{ f: number; k: number }> = ({ f, k }) => (
  <>
    {FALL.map((b, i) => {
      const u = Math.max(0, Math.min(1, (k - b.d) / (1 - b.d)));
      if (u <= 0) return null;
      const y = Math.max(2.0, b.y0 - u * u * b.y0);
      return <Box key={i} p={[b.x * (1 + u), y, b.z]} s={[b.w, b.w * 0.7, b.w]} r={[f * 0.1 + i, f * 0.07, 0]} c={ST_L} />;
    })}
  </>
);

/** top of the tower in world space */
const TOP: V3 = [0, 1.8 + 4.2 + 15.5, -3.8];

/* ---------------- magnet + field lines ---------------- */
const Magnet: React.FC<{ p: V3; s: number; f: number; glow?: number }> = ({ p, s, f, glow = 1 }) => {
  if (s <= 0.01) return null;
  const tex = softTexture();
  return (
    <group position={[p[0], p[1] + Math.sin(f / 10) * 0.15, p[2]]} scale={s} rotation={[0, Math.sin(f / 30) * 0.3, Math.PI]}>
      <mesh>
        <torusGeometry args={[1.0, 0.36, 12, 28, Math.PI]} />
        <meshStandardMaterial color="#d0202a" roughness={0.4} metalness={0.2} />
      </mesh>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <Box p={[sd * 1.0, -0.6, 0]} s={[0.72, 1.2, 0.72]} c="#d0202a" />
          <Box p={[sd * 1.0, -1.45, 0]} s={[0.74, 0.5, 0.74]} c="#d8dde4" e="#8090a0" ei={0.3} />
        </group>
      ))}
      <sprite position={[0, -0.6, 0]} scale={[6, 6, 1]}>
        <spriteMaterial map={tex} color="#b070ff" transparent opacity={0.35 * glow} depthWrite={false} toneMapped={false} />
      </sprite>
    </group>
  );
};

const FieldLines: React.FC<{ from: V3; to: V3; grow: number; f: number; n?: number; c?: string }> = ({ from, to, grow, f, n = 5, c = "#9a5aff" }) => {
  const curves = useMemo(
    () =>
      new Array(n).fill(0).map((_, i) => {
        const k = (i - (n - 1) / 2) * 2.2;
        const a = new THREE.Vector3(...from);
        const b = new THREE.Vector3(to[0] + k * 0.8, to[1] + Math.abs(k) * 0.3, to[2] + k * 0.3);
        const mid = a.clone().lerp(b, 0.5).add(new THREE.Vector3(k * 2.5, 6 + Math.abs(k), 0));
        return new THREE.QuadraticBezierCurve3(a, mid, b);
      }),
    [from, to, n],
  );
  const tubes = useMemo(() => curves.map((cv) => new THREE.TubeGeometry(cv, 48, 0.06, 6, false)), [curves]);
  if (grow <= 0) return null;
  return (
    <group>
      {curves.map((cv, i) => (
        <group key={i}>
          <mesh geometry={tubes[i]}>
            <meshBasicMaterial color={c} transparent opacity={0.35 * grow} toneMapped={false} depthWrite={false} />
          </mesh>
          {[0, 1, 2, 3].map((j) => {
            const u = (f * 0.012 + j / 4 + i * 0.07) % 1;
            if (u > grow) return null;
            const q = cv.getPoint(u);
            return (
              <mesh key={j} position={q}>
                <sphereGeometry args={[0.18, 8, 6]} />
                <meshBasicMaterial color="#e0c8ff" toneMapped={false} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
};

/* ---------------- sea, ships, compass ---------------- */
const Sea: React.FC<{ f: number; dark?: boolean }> = ({ f, dark }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 160]} receiveShadow>
      <planeGeometry args={[500, 290]} />
      <meshStandardMaterial color={dark ? "#1a2a3a" : "#3e8cc8"} roughness={0.35} metalness={0.1} />
    </mesh>
    {new Array(10).fill(0).map((_, i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-60 + i * 13 + Math.sin(f / 20 + i) * 1.5, 0.05, 15.2 + (i % 3) * 0.7 + Math.sin(f / 15 + i) * 0.3]}>
        <planeGeometry args={[9, 0.35]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={dark ? 0.15 : 0.7} />
      </mesh>
    ))}
  </group>
);

const dialTexture = () => {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f4ecd8";
  g.beginPath();
  g.arc(256, 256, 250, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#2a1a10";
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const r0 = i % 8 === 0 ? 180 : 205;
    g.lineWidth = i % 8 === 0 ? 8 : 4;
    g.beginPath();
    g.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0);
    g.lineTo(256 + Math.sin(a) * 240, 256 - Math.cos(a) * 240);
    g.stroke();
  }
  g.font = "900 90px Poppins, Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  [
    ["N", 0, "#c0181e"],
    ["E", 90, "#1a1a1a"],
    ["S", 180, "#1a1a1a"],
    ["W", 270, "#1a1a1a"],
  ].forEach(([t, deg, col]) => {
    const a = ((deg as number) * Math.PI) / 180;
    g.fillStyle = col as string;
    g.fillText(t as string, 256 + Math.sin(a) * 125, 256 - Math.cos(a) * 125);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const Compass: React.FC<{ p: V3; angle: number; s?: number; wild?: number }> = ({ p, angle, s = 1, wild = 0 }) => {
  const tex = useMemo(() => dialTexture(), []);
  const tx = softTexture();
  return (
    <group position={p} scale={s}>
      <mesh position={[0, -0.08, 0]}>
        <cylinderGeometry args={[0.62, 0.66, 0.14, 32]} />
        <meshStandardMaterial color="#5a3a1e" roughness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 0]}>
        <circleGeometry args={[0.55, 40]} />
        <meshStandardMaterial map={tex} roughness={0.6} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <torusGeometry args={[0.58, 0.05, 10, 40]} />
        <meshStandardMaterial color="#d8a840" metalness={0.85} roughness={0.25} />
      </mesh>
      <group position={[0, 0.06, 0]} rotation={[0, angle, 0]}>
        <mesh position={[0, 0, -0.22]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.07, 0.44, 4]} />
          <meshStandardMaterial color="#d0181e" emissive="#600" emissiveIntensity={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.07, 0.44, 4]} />
          <meshStandardMaterial color="#f0f0f0" />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.05, 0.05, 0.05, 10]} />
          <meshStandardMaterial color="#d8a840" metalness={0.8} />
        </mesh>
      </group>
      {wild > 0 && (
        <sprite position={[0, 0.1, 0]} scale={[2.2, 2.2, 1]}>
          <spriteMaterial map={tx} color="#b070ff" transparent opacity={0.4 * wild} depthWrite={false} toneMapped={false} />
        </sprite>
      )}
    </group>
  );
};

/** single-mast trading ship, bow towards -Z */
const Ship: React.FC<{ p: V3; f: number; rotY?: number; s?: number; euro?: boolean; dark?: boolean; furled?: boolean; children?: React.ReactNode }> = ({ p, f, rotY = 0, s = 1, euro, dark, furled, children }) => {
  const hull = dark ? "#141010" : "#6a4426";
  const sail = dark ? "#3a3030" : euro ? "#efe6d0" : "#e8b860";
  const masts = euro ? [-1.8, 0.2, 2.0] : [0.4];
  return (
    <group position={[p[0], p[1] + Math.sin(f / 16) * 0.12, p[2]]} rotation={[Math.sin(f / 22) * 0.02, rotY, Math.sin(f / 18) * 0.03]} scale={s}>
      <Box p={[0, 0.7, 0]} s={[2.6, 1.3, 7]} c={hull} />
      <Box p={[0, 1.38, 0]} s={[2.7, 0.1, 7.1]} c={dark ? "#1a1414" : "#b88a50"} />
      <mesh position={[0, 0.85, -4.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[1.35, 1.6, 4]} />
        <meshStandardMaterial color={hull} />
      </mesh>
      <Box p={[0, 1.9, 2.9]} s={[2.4, 1.0, 1.4]} c={hull} />
      {!euro && !dark && (
        <mesh position={[1.31, 1.0, -3.0]} rotation={[0, Math.PI / 2, 0]}>
          <circleGeometry args={[0.2, 16]} />
          <meshStandardMaterial color="#f4f0e8" />
        </mesh>
      )}
      {masts.map((z, i) => (
        <group key={i} position={[0, 0, z]}>
          <mesh position={[0, 4.2, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.1, 6, 8]} />
            <meshStandardMaterial color="#3a2a1a" />
          </mesh>
          {furled && (
            <mesh position={[0, 5.9, 0.15]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <capsuleGeometry args={[0.22, 3.2, 6, 12]} />
              <meshStandardMaterial color={sail} roughness={0.9} />
            </mesh>
          )}
          {(furled ? [] : euro ? [2.9, 5.0] : [4.2]).map((y, k) => (
            <mesh key={y} position={[0, y, 0.1]} castShadow>
              <planeGeometry args={[euro ? 2.6 - k * 0.5 : 3.6, euro ? 1.8 - k * 0.3 : 3.4]} />
              <meshStandardMaterial color={sail} side={THREE.DoubleSide} roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
      {children}
    </group>
  );
};

/* ---------------- the stylised 10-rupee note ---------------- */
const noteTexture = () => {
  const W = 1024;
  const H = 470;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, "#8a5434");
  gr.addColorStop(0.5, "#b27a52");
  gr.addColorStop(1, "#7a4a2c");
  g.fillStyle = gr;
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(255,230,200,0.35)";
  g.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    g.beginPath();
    g.moveTo(0, i * 12);
    g.bezierCurveTo(W * 0.3, i * 12 + 30, W * 0.6, i * 12 - 30, W, i * 12);
    g.stroke();
  }
  g.strokeStyle = "#f4e0c4";
  g.lineWidth = 10;
  g.strokeRect(18, 18, W - 36, H - 36);
  // the wheel
  const cx = 370;
  const cy = 240;
  g.strokeStyle = "#3a1e10";
  g.lineWidth = 16;
  g.beginPath();
  g.arc(cx, cy, 160, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 6;
  g.beginPath();
  g.arc(cx, cy, 110, 0, Math.PI * 2);
  g.stroke();
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    g.lineWidth = k % 2 ? 4 : 12;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * 26, cy + Math.sin(a) * 26);
    g.lineTo(cx + Math.cos(a) * 152, cy + Math.sin(a) * 152);
    g.stroke();
  }
  g.fillStyle = "#3a1e10";
  g.beginPath();
  g.arc(cx, cy, 28, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#fff2e0";
  g.font = "900 200px Poppins, Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("10", 790, 230);
  g.font = "900 70px Poppins, Arial, sans-serif";
  g.fillText("10", 96, 84);
  g.fillText("10", W - 96, H - 80);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

const NOTE_TEX = (() => {
  let t: THREE.Texture | undefined;
  return () => t ?? (t = noteTexture());
})();

/* ---------------- world ---------------- */
const SHIP_P: V3 = [2.6, 0, 31];
const COMPASS_W: V3 = [SHIP_P[0] + 0.6, 2.36, SHIP_P[2] + 1.6];

const World: React.FC<WP> = ({ f, t, x, wf, after, ramp }) => {
  const set = (x.set as string) ?? "sea";
  const tex = softTexture();
  if (set === "dial") {
    // one giant wheel as a sundial: the shadow of the axle pin sweeps across the spokes
    const a = lerp(1.1, -0.9, t);
    return (
      <>
        <Studio warm top="#f0c890" horizon="#fbeedc" floor="#ead8bc" size={10} fogNear={30} fogFar={80} />
        <Box p={[0, 1.6, -0.6]} s={[9, 3.2, 1]} c={ST} />
        <Wheel p={[0, 2.6, 0]} r={2.4} hi={0} c={ST_L} shadowA={a} />
        <mesh position={[0, 2.6, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.9, 8]} />
          <meshStandardMaterial color="#5a3a20" />
        </mesh>
        <mesh position={[5 + Math.cos(t * 2) * 1, 7.5, 3]}>
          <sphereGeometry args={[0.7, 18, 12]} />
          <meshBasicMaterial color="#ffd060" toneMapped={false} />
        </mesh>
        <sprite position={[5 + Math.cos(t * 2) * 1, 7.5, 3]} scale={[5, 5, 1]}>
          <spriteMaterial map={tex} color="#ffb040" transparent opacity={0.6} depthWrite={false} toneMapped={false} />
        </sprite>
        <Bean position={[2.0, 0, 1.6]} rotY={-0.7} scale={0.8} pose={after(x.ghadiAt) ? { ...BP.point, ra: [1.7, 0.2] } : BP.idle} look={YOU_NOW} />
      </>
    );
  }
  if (set === "note") {
    const out = ramp(x.jebAt, 16);
    const wheelOut = ramp(x.noteAt, 14);
    const ntex = NOTE_TEX();
    return (
      <>
        <Studio warm top="#d8e8d8" horizon="#f6f4ea" floor="#e8e6d8" size={10} fogNear={30} fogFar={80} />
        <Bean position={[1.35, 0, 1.2]} rotY={-0.5} pose={out > 0 ? { ...BP.point, ra: [1.4, 0.3] } : { ...BP.idle, ra: [0.2, -0.4] }} look={YOU_NOW} blink={f % 60 < 4} />
        {out > 0 && (
          <group position={[lerp(1.1, -0.2, out), lerp(0.9, 3.2, out), lerp(1.5, 0.4, out)]} rotation={[0, lerp(-1.2, 0, out), Math.sin(f / 25) * 0.03]} scale={pop(out)}>
            <mesh castShadow>
              <planeGeometry args={[4.6, 2.11]} />
              <meshStandardMaterial map={ntex} side={THREE.DoubleSide} roughness={0.8} />
            </mesh>
          </group>
        )}
        {wheelOut > 0 && <Wheel p={[lerp(-1.1, -1.4, wheelOut), 3.2, 0.4 + wheelOut * 1.4]} r={0.8 * pop(wheelOut)} rotY={Math.sin(f / 20) * 0.4} c={ST_L} hi={0.2} />}
      </>
    );
  }
  if (set === "pagoda") {
    return (
      <>
        <Studio top="#1a1626" horizon="#e0703a" floor="#3a2a24" size={26} fogNear={60} fogFar={240} />
        <Sea f={f} dark />
        <Temple f={f} dark />
        <mesh position={[-14, 6, -60]}>
          <sphereGeometry args={[5, 24, 16]} />
          <meshBasicMaterial color="#ffb060" toneMapped={false} />
        </mesh>
        <Ship p={[-6.5, 0, 31]} f={f} rotY={-1.0} euro dark>
          <Bean position={[-0.5, 1.38, -1.6]} rotY={Math.PI} scale={0.9} pose={after(x.pointAt) ? { ...BP.point, ra: [1.7, -0.1] } : BP.idle} look={SAILOR} />
          <Bean position={[0.6, 1.38, -1.0]} rotY={Math.PI - 0.2} scale={0.9} pose={BP.idle} look={{ ...SAILOR, hat: "officer", hatColor: "#1a1a2a", body: "#1a2a5a" }} />
        </Ship>
      </>
    );
  }
  // temple sets (by the sea)
  const deul = x.collapseAt !== undefined ? 1 - ramp(x.collapseAt, 24) : x.ruin === true ? 0 : 1;
  const rubble = x.collapseAt !== undefined ? ramp(x.collapseAt, 20, 8) : x.ruin === true ? 1 : 0;
  const magS = x.magnet === true ? 1 : x.magnetAt !== undefined ? pop(ramp(x.magnetAt, 14)) : 0;
  const lift = x.liftAt !== undefined ? ramp(x.liftAt, 40) : 0;
  const lines = x.linesAt !== undefined ? ramp(x.linesAt, 30) : x.lines === true ? 1 : 0;
  const wob = x.wobbleAt !== undefined ? ramp(x.wobbleAt, 8) * (1 - ramp(x.wobbleAt, 40, 30)) : 0;
  const hiW = x.countAt !== undefined ? Math.floor(ramp(x.countAt, 26) * 24) : 0;
  const sand = x.fillAt !== undefined ? ramp(x.fillAt, 26) : x.full === true ? (x.digAt !== undefined ? 1 - ramp(x.digAt, 90) * 0.55 : 1) : 0;
  const seal = x.sealAt !== undefined ? ramp(x.sealAt, 10) : 0;
  const shipCompass = x.wild === true ? (after(x.wildAt) ? (f - wf(x.wildAt as string)) * 0.55 + Math.sin(f * 0.9) * 1.2 : Math.sin(f / 9) * 0.12) : Math.sin(f / 9) * 0.1;
  const qOn = x.quesAt !== undefined ? ramp(x.quesAt, 12) : x.ques === true ? 1 : 0;
  return (
    <>
      <Studio warm top="#9cc4e8" horizon="#f6eee0" floor="#e6d4b0" size={26} fogNear={70} fogFar={260} />
      {x.sea !== false && <Sea f={f} />}
      <Temple f={f} deul={deul} rubble={rubble} hiWheels={hiW} cut={x.cut === true} sand={sand} seal={seal} pour={x.fillAt !== undefined && after(x.fillAt) && sand < 1} wobble={wob} />
      {x.ship === true && (
        <Ship p={SHIP_P} f={f} furled>
          <group position={[0.6, 1.38, 1.6]}>
            <Box p={[0, 0.45, 0]} s={[0.5, 0.9, 0.5]} c="#4a2e18" />
            <Compass p={[0, 0.98, 0]} angle={shipCompass} s={0.55} wild={x.wild === true && after(x.wildAt) ? 1 : 0} />
          </group>
          <Bean position={[-0.5, 1.38, 1.9]} rotY={Math.PI + 0.4} scale={0.85} pose={x.wild === true && after(x.wildAt) ? BP.shock : { ...BP.idle, head: [0, 0.35] }} look={{ ...YOU, eyes: x.wild === true && after(x.wildAt) ? "wide" : "normal" }} blink={f % 70 < 4} />
        </Ship>
      )}
      <Magnet p={[TOP[0] + lift * 9, TOP[1] + 2.6 + lift * 3, TOP[2] + lift * 3]} s={magS * (1 - lift * 0.3)} f={f} />
      {wob > 0 && <Falling f={f} k={ramp(x.wobbleAt, 34)} />}
      {lines > 0 && <FieldLines from={[TOP[0], TOP[1] + 1.2, TOP[2]]} to={[COMPASS_W[0], 3.0, COMPASS_W[2]]} grow={lines} f={f} />}
      {x.brits === true &&
        [
          [1.9, 7.0, 2.6, BP.point],
          [3.0, 7.2, 2.3, BP.idle],
        ].map(([px, pz, ry, pose], i) => (
          <Bean key={i} position={[px as number, 1.8, pz as number]} rotY={ry as number} pose={i === 0 && after(x.pointAt) ? { ...BP.point, ra: [1.6, -0.1] } : BP.idle} look={BRIT} blink={(f + i * 30) % 80 < 4} />
        ))}
      {x.workers === true &&
        [0, 1, 2, 3].map((i) => {
          const ph = f * 0.12 + i * 1.6;
          const k = (Math.sin(ph * 0.3) + 1) / 2;
          return (
            <group key={i}>
              <Bean position={[-1.8 + i * 1.2, 1.8 + 0.1, lerp(4.6, 7.0, i % 2 ? k : 1 - k)]} rotY={i % 2 ? 0 : Math.PI} scale={0.62} pose={walk(ph, 0.6)} look={WORKER} />
            </group>
          );
        })}
      {x.workers === true &&
        [-3.4, 3.4].map((sx) =>
          [0, 1, 2].map((k) => (
            <mesh key={`${sx}${k}`} position={[sx, 1.8 + 2.2, 6.6 + k * 0.01]}>
              <boxGeometry args={[0.08, 4.4 - k * 0.01, 0.08]} />
              <meshStandardMaterial color="#9aa0a8" metalness={0.6} />
            </mesh>
          )),
        )}
      {x.workers === true && [0.9, 2.3, 3.7].map((y) => <Box key={y} p={[0, 1.8 + y, 6.6]} s={[6.9, 0.07, 0.07]} c="#9aa0a8" />)}
      {qOn > 0 &&
        [-1.6, 0, 1.6].map((dx, i) => (
          <Label
            key={i}
            p={x.quesMode === "side" ? [3.8, 7.2 + i * 0.5 + Math.sin(f / 8 + i) * 0.15, -3.8 + dx * 1.4] : [TOP[0] + dx * 2.2, TOP[1] + 2.2 + Math.abs(dx) * -0.4 + Math.sin(f / 8 + i) * 0.15, TOP[2] + 1.5]}
            text="?"
            s={pop(Math.min(1, qOn * 1.5 - i * 0.2)) * 1.8}
            bg="#ffd84d"
            fg="#1a1a1a"
            sq
          />
        ))}
    </>
  );
};

export const SCENES = makeScenes(World, {
  hook: sh([1.5, 3.6, 36.6], [1.4, 3.45, 35.4], [0.6, 6.2, 0], [0.6, 6.8, 0], {
    entry: false,
    exp: 1.15,
    x: { ship: true, wild: true, wildAt: "pagal" },
    cut: { at: "compass", p: [[3.3, 3.95, 33.5], [3.26, 3.65, 33.2]], l: [COMPASS_W, COMPASS_W] },
    ov: [chip("13VI SADI", "terahvi", { bg: "#7a4a10", until: "jahaz" }), tag("KONARK, ODISHA", "konark", { size: 52, until: "kehte" }), chip("KEHTE HAIN...", "kehte", { bg: "#3a2a5a", until: "pagal" }), stamp("COMPASS PAGAL!", "pagal", { size: 88 })],
  }),
  rath: sh([21, 5, 27], [15, 8, 31], [0, 9, 0], [0, 9.5, 0], {
    exp: 1.15,
    x: { sea: true },
    ov: [tag("SURYA DEV KA RATH", "surya", { size: 52, until: "1250" }), date("~1250", "SAN", "1250")],
  }),
  wheels: sh([10.5, 1.9, 4.5], [10, 2.0, 1.5], [3.6, 1.0, 0], [3.6, 1.0, -1], {
    exp: 1.15,
    x: { countAt: "24" },
    cut: { at: "7", p: [[7.5, 3.0, 20.5], [6.5, 3.2, 19]], l: [[0, 1.6, 9.5], [0, 1.8, 9.5]] },
    ov: [stamp("24 PAHIYE", "24", { size: 96, until: "7" }), stamp("7 GHODE", "7", { size: 96 })],
  }),
  sundial: sh([0.4, 3.0, 9.5], [0.2, 2.9, 8.0], [0, 2.8, 0], [0, 2.8, 0], {
    exp: 1.15,
    x: { set: "dial", ghadiAt: "ghadi" },
    ov: [chip("AAJ BHI!", "aaj", { bg: "#1a5a2a", until: "ghadi" }), stamp("GHADI!", "ghadi", { size: 110 })],
  }),
  magnet: sh([9, 19, 22], [7.5, 21, 19], [0, 22, -3.8], [0, 23, -3.8], {
    exp: 1.15,
    x: { magnetAt: "chumbak" },
    cut: { at: "jahazon", p: [[7, 6, 45], [6, 5.5, 42]], l: [[1.5, 10, 0], [1.5, 10.5, 2]], x: { magnet: true, linesAt: "jahazon", ship: true, wild: true, wildAt: "bigaad" } },
    ov: [chip("LOKKATHA", "kehte", { bg: "#3a2a5a", until: "chumbak" }), stamp("VISHAAL CHUMBAK?", "chumbak", { size: 80, until: "jahazon" }), stamp("COMPASS GADBAD!", "bigaad", { size: 80 })],
  }),
  pagoda: sh([-3, 3.4, 50], [-2.5, 3.6, 46], [1, 8, 0], [1, 8.5, 0], {
    fov: 60,
    exp: 1.2,
    x: { set: "pagoda", pointAt: "black" },
    ov: [tag("EUROPE KE NAAVIK", "europe", { size: 52, until: "black" }), stamp("'BLACK PAGODA'", "black", { size: 88 })],
  }),
  removed: sh([13, 13, 27], [10, 14, 23], [0, 16, -3], [0, 17, -3], {
    exp: 1.15,
    shake: 0.02,
    x: { magnet: true, liftAt: "nikala", wobbleAt: "santulan" },
    ov: [chip("KAHANI HAI...", "kahani", { bg: "#3a2a5a", until: "nikala" }), stamp("CHUMBAK NIKALA!", "nikala", { size: 80, until: "santulan" }), stamp("SANTULAN BIGDA!", "santulan", { size: 82 })],
  }),
  truth: sh([20, 8, 13], [18, 8, 9], [0, 8, -3.5], [0, 7, -3.5], {
    exp: 1.15,
    flash: "gir",
    x: { collapseAt: "gir", quesAt: "rahasya", quesMode: "side" },
    ov: [stamp("SACH?", "sach", { size: 130, until: "shikhar" }), chip("MUKHYA SHIKHAR: GIR CHUKA", "gir", { bg: "#7a1a1a", until: "rahasya" }), stamp("WAJAH? RAHASYA!", "rahasya", { size: 78 })],
  }),
  sand: sh([10, 6, 21], [8, 6.5, 17], [0, 4.5, 3], [0, 4.5, 4], {
    exp: 1.15,
    x: { ruin: true, cut: true, fillAt: "ret", sealAt: "band", brits: true, pointAt: "ret" },
    ov: [date("1903", "SAN", "1903", { until: "angrezon" }), tag("ANGREZ", "angrezon", { size: 54, until: "ret" }), stamp("RET SE BHARA!", "ret", { size: 84, until: "band" }), stamp("BAND!", "band", { size: 130 })],
  }),
  now: sh([9, 5.5, 20], [7, 5.2, 16.5], [0, 4.0, 4], [0, 4.0, 4], {
    exp: 1.15,
    x: { ruin: true, cut: true, full: true, digAt: "ret", workers: true },
    ov: [date("2022", "SAN", "2022", { until: "119" }), stamp("119 SAAL BAAD!", "119", { size: 84, until: "ret" }), chip("RET NIKALNA SHURU", "ret", { bg: "#1a5a2a" })],
  }),
  note: sh([0.8, 2.6, 9.5], [0.6, 2.8, 8.2], [0.3, 2.4, 0], [0.3, 2.6, 0], {
    exp: 1.15,
    x: { set: "note", jebAt: "jeb", noteAt: "note" },
    cut: { at: "10", p: [[-0.2, 3.25, 5.2], [-0.4, 3.25, 4.4]], l: [[-0.3, 3.2, 0.4], [-0.6, 3.2, 0.5]] },
    ov: [stamp("AAPKI JEB MEIN!", "jeb", { size: 84, until: "10" }), chip("10 RUPAYE KA NOTE", "10", { bg: "#7a4a2a", until: "note" }), stamp("KONARK KA PAHIYA!", "note", { size: 74 })],
  }),
  cta: sh([15, 6, 26], [13, 7, 23], [0, 12, -2], [0, 12, -2], { exp: 1.15, x: { magnet: true, ques: true }, ov: [cta("SACH", "KAHANI")] }),
});

const short = makeShort({ timeline: timelineJson as Timeline, scenes: SCENES, audio: "konark-magnet/mix.m4a", line1: "AGAR AAP", line2: "KONARK MEIN...", nudge: "rath" });
export const KonarkMagnet = short.Ep;
export const konarkMagnetFrames = short.total;
