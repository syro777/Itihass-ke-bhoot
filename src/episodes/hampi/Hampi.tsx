/* Hampi / Vijayanagara as a Zack-style "Agar aap..." explainer: the jewel bazaar described by travellers,
 * the capital founded in 1336, "second-largest city" (as historians estimate), Paes's comparison with Rome,
 * Talikota 1565, the sack, today's ruins and the musical pillars of the Vittala temple.
 * All models are original low-poly builds. */
import React from "react";
import * as THREE from "three";
import { BP, Bean, BeanLook, walk } from "../../components/three/Bean";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { Studio } from "../../components/three/Studio";
import { rand, softTexture, textTexture } from "../../components/three/World";
import { lerp, Timeline } from "../../lib/util";
import timelineJson from "../../data/hampi.timeline.json";
import { Fire } from "../bhootiya-5/Worlds";

const GR = "#b09478"; // Hampi granite
const GR_L = "#c8ac8c";
const GR_D = "#8a705a";
const BOULDER = ["#c08a5e", "#b07a50", "#cf9a6a", "#a8744c"];
const YOU: BeanLook = { body: "#f2ead8", legs: "#e8dcc0", hat: "turban", hatColor: "#d89a30", skin: "#b07a4a" };
const YOU_NOW: BeanLook = { body: "#2b6ab0", legs: "#2a2f3a", hat: "hair", hatColor: "#1a1410", skin: "#c08a5a" };
const MERCHANT: BeanLook = { body: "#f4f0e4", legs: "#f4f0e4", hat: "turban", hatColor: "#c0392b", skin: "#a8744c", beard: "#2a1a10", coat: true };
const MERCHANT2: BeanLook = { body: "#e8c860", legs: "#f2ead8", hat: "turban", hatColor: "#f2efe6", skin: "#b07a4a", coat: true };
const KING: BeanLook = { body: "#f2e0a8", legs: "#f2ead8", hat: "turban", hatColor: "#e0b040", skin: "#a8744c", beard: "#1a1410", coat: true };
const PAES: BeanLook = { body: "#24242e", legs: "#24242e", hat: "cap", hatColor: "#141418", skin: "#ecc8a8", beard: "#6a4224", coat: true, held: "map" };
const VSOL: BeanLook = { body: "#efe6cc", legs: "#d8c8a0", hat: "turban", hatColor: "#e07a1a", skin: "#a8744c", held: "stick" };
const DSOL: BeanLook = { body: "#2a5a3a", legs: "#e8e0cc", hat: "turban", hatColor: "#f2efe6", skin: "#b88462", held: "stick", beard: "#1a1410" };
const CROWD = ["#e07a1a", "#c0392b", "#2b6fe6", "#f2ead8", "#8a3a8a", "#3a8a5a", "#e8b23a"];

const pop = (v: number) => (v <= 0 ? 0 : v >= 1 ? 1 : Math.sin(v * Math.PI * 0.5) * (1 + 0.25 * Math.sin(v * Math.PI)));

const Box: React.FC<{ p: V3; s: V3; c?: string; r?: V3; e?: string; ei?: number }> = ({ p, s, c = GR, r = [0, 0, 0], e, ei = 0 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.9} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);

const lazyTex = (mk: () => THREE.Texture) => {
  let t: THREE.Texture | undefined;
  return () => t ?? (t = mk());
};
const NUM_TEX = [1, 2, 3].map((n) => lazyTex(() => textTexture([{ text: String(n), size: 330, color: "#ffffff" }], 512, 512, n === 1 ? "#e0a820" : n === 2 ? "#9aa4b0" : "#b0703a")));
const NOTE_TEX = lazyTex(() => textTexture([{ text: "♪", size: 420, color: "#ffffff", font: "700" }], 512, 512));
const SIGN_TEX = lazyTex(() => textTexture([{ text: "PLEASE", size: 90, color: "#ffffff" }, { text: "DO NOT TOUCH", size: 110, color: "#ffffff" }], 1024, 400, "#b81c1c"));

/* ---------------- architecture ---------------- */
const Gopuram: React.FC<{ p: V3; s?: number; rotY?: number; broken?: boolean }> = ({ p, s = 1, rotY = 0, broken = false }) => {
  const tiers = broken ? 4 : 7;
  return (
    <group position={p} scale={s} rotation={[0, rotY, 0]}>
      <Box p={[0, 1.5, 0]} s={[6, 3, 3.4]} c={GR} />
      <Box p={[0, 1.2, 1.71]} s={[1.3, 2.4, 0.05]} c="#2a1c12" />
      <Box p={[0, 0.15, 0]} s={[6.4, 0.3, 3.8]} c={GR_D} />
      {new Array(tiers).fill(0).map((_, i) => (
        <group key={i} position={[0, 3.35 + i * 0.75, 0]}>
          <Box p={[0, 0, 0]} s={[5.4 - i * 0.6, 0.75, 3.0 - i * 0.3]} c={i % 2 ? GR_L : "#d8c4a4"} />
          {[-1, 0, 1].map((k) => (
            <Box key={k} p={[k * (1.6 - i * 0.18), 0, 1.5 - i * 0.15 + 0.01]} s={[0.32, 0.42, 0.04]} c="#5a4030" />
          ))}
        </group>
      ))}
      {!broken && (
        <>
          <mesh position={[0, 3.35 + 7 * 0.75 + 0.1, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <capsuleGeometry args={[0.42, 1.5, 6, 12]} />
            <meshStandardMaterial color="#d8c4a4" roughness={0.85} />
          </mesh>
          {[-0.8, -0.4, 0, 0.4, 0.8].map((x) => (
            <mesh key={x} position={[x, 3.35 + 7 * 0.75 + 0.75, 0]}>
              <coneGeometry args={[0.09, 0.4, 8]} />
              <meshStandardMaterial color="#d8a030" metalness={0.6} roughness={0.35} />
            </mesh>
          ))}
        </>
      )}
    </group>
  );
};

/** A row of Hampi-bazaar pavilions: pillars, slab roof and a plinth, running along -z. */
const Colonnade: React.FC<{ x: number; z0: number; len: number; side: number; broken?: boolean }> = ({ x, z0, len, side, broken = false }) => {
  const n = Math.floor(len / 1.6);
  return (
    <group>
      <Box p={[x, 0.25, z0 - len / 2]} s={[3.0, 0.5, len]} c={GR_D} />
      {[0, 1].map((row) =>
        new Array(n).fill(0).map((_, k) => {
          const z = z0 - 0.8 - k * 1.6;
          const h = broken && rand(k + row * 31, 7) > 0.55 ? 0.6 + rand(k, 9) * 1.4 : 2.6;
          return <Box key={`${row}${k}`} p={[x - side * 0.9 + side * row * 1.8, 0.5 + h / 2, z]} s={[0.36, h, 0.36]} c={GR_L} />;
        }),
      )}
      {!broken && (
        <>
          <Box p={[x, 3.2, z0 - len / 2]} s={[3.4, 0.22, len]} c={GR} />
          <Box p={[x - side * 1.6, 3.0, z0 - len / 2]} s={[0.5, 0.12, len]} r={[0, 0, side * 0.5]} c={GR_D} />
        </>
      )}
    </group>
  );
};

export const BoulderHill: React.FC<{ p: V3; n?: number; R?: number; H?: number; seed?: number }> = ({ p, n = 18, R = 6, H = 6, seed = 1 }) => (
  <group position={p}>
    {new Array(n).fill(0).map((_, i) => {
      const a = rand(i, seed) * Math.PI * 2;
      const r = Math.sqrt(rand(i + 1, seed)) * R;
      const sz = 0.9 + rand(i + 2, seed) * 1.8;
      const y = (1 - r / R) * H * (0.4 + 0.6 * rand(i + 3, seed)) + sz * 0.6;
      return (
        <mesh key={i} position={[Math.cos(a) * r, y, Math.sin(a) * r]} rotation={[rand(i + 4, seed) * 3, rand(i + 5, seed) * 3, 0]} scale={[sz, sz * (0.75 + 0.3 * rand(i + 6, seed)), sz]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={BOULDER[i % 4]} roughness={0.95} flatShading />
        </mesh>
      );
    })}
  </group>
);

export const Elephant: React.FC<{ p: V3; rotY?: number; s?: number; cloth?: string; f?: number }> = ({ p, rotY = 0, s = 1, cloth = "#c0392b", f = 0 }) => {
  const c = "#7a7478";
  const sw = Math.sin(f / 6) * 0.15;
  return (
    <group position={p} rotation={[0, rotY, 0]} scale={s}>
      <mesh position={[0, 1.65, 0]} scale={[1, 0.85, 1.4]} castShadow>
        <sphereGeometry args={[1, 18, 12]} />
        <meshStandardMaterial color={c} roughness={0.9} />
      </mesh>
      {[
        [-0.55, 0.8],
        [0.55, 0.8],
        [-0.55, -0.8],
        [0.55, -0.8],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.6, z]} castShadow>
          <cylinderGeometry args={[0.27, 0.3, 1.2, 10]} />
          <meshStandardMaterial color={c} roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 2.05, 1.45]} castShadow>
        <sphereGeometry args={[0.68, 16, 12]} />
        <meshStandardMaterial color={c} roughness={0.9} />
      </mesh>
      <group position={[0, 1.75, 1.95]} rotation={[0.25 + sw, 0, 0]}>
        <mesh position={[0, -0.45, 0]}>
          <cylinderGeometry args={[0.16, 0.22, 0.9, 10]} />
          <meshStandardMaterial color={c} roughness={0.9} />
        </mesh>
        <mesh position={[0, -1.05, 0.08]} rotation={[-0.35, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.15, 0.5, 10]} />
          <meshStandardMaterial color={c} roughness={0.9} />
        </mesh>
      </group>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh position={[sd * 0.66, 2.1, 1.25]} rotation={[0, sd * 0.9, 0]} scale={[0.6, 0.75, 1]}>
            <circleGeometry args={[0.75, 14]} />
            <meshStandardMaterial color="#6a6468" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[sd * 0.25, 1.6, 2.05]} rotation={[1.2, 0, 0]}>
            <coneGeometry args={[0.06, 0.6, 8]} />
            <meshStandardMaterial color="#f2ead8" />
          </mesh>
          <mesh position={[sd * 0.32, 2.25, 1.98]}>
            <sphereGeometry args={[0.06, 8, 6]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        </group>
      ))}
      <Box p={[0, 2.35, -0.1]} s={[1.9, 0.08, 1.9]} c={cloth} />
      <Box p={[0, 2.31, -0.1]} s={[1.95, 0.04, 1.95]} c="#e0b040" />
      <Box p={[0, 2.75, -0.2]} s={[1.0, 0.7, 1.1]} c="#e0b040" />
      <Box p={[0, 3.2, -0.2]} s={[1.15, 0.1, 1.25]} c={cloth} />
    </group>
  );
};

export const Banner: React.FC<{ p: V3; c: string; f: number; fall?: number; emblem?: boolean }> = ({ p, c, f, fall = 0, emblem = false }) => (
  <group position={p} rotation={[0, 0, fall * 1.35]}>
    <mesh position={[0, 2.2, 0]} castShadow>
      <cylinderGeometry args={[0.05, 0.05, 4.4, 6]} />
      <meshStandardMaterial color="#5a3a20" />
    </mesh>
    <group position={[0, 3.8, 0]} rotation={[0, Math.sin(f / 9 + p[0]) * 0.35, 0]}>
      <mesh position={[0.7, 0, 0]} castShadow>
        <planeGeometry args={[1.4, 0.9]} />
        <meshStandardMaterial color={c} side={THREE.DoubleSide} />
      </mesh>
      {emblem && (
        <mesh position={[0.7, 0, 0.01]}>
          <circleGeometry args={[0.22, 16]} />
          <meshStandardMaterial color="#e0b040" side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  </group>
);

const Cannon: React.FC<{ p: V3; rotY?: number; fire?: number }> = ({ p, rotY = 0, fire = 0 }) => (
  <group position={p} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.65, 0.1]} rotation={[Math.PI / 2 - 0.15, 0, 0]} castShadow>
      <cylinderGeometry args={[0.16, 0.24, 1.7, 12]} />
      <meshStandardMaterial color="#3a3a40" metalness={0.6} roughness={0.4} />
    </mesh>
    {[-1, 1].map((sd) => (
      <mesh key={sd} position={[sd * 0.32, 0.4, -0.2]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.4, 0.4, 0.1, 14]} />
        <meshStandardMaterial color="#5a3a20" />
      </mesh>
    ))}
    {fire > 0 && (
      <sprite position={[0, 0.8, 1.2]} scale={[2.6 * fire, 2.6 * fire, 1]}>
        <spriteMaterial map={softTexture()} color="#ffd080" transparent opacity={fire} depthWrite={false} toneMapped={false} />
      </sprite>
    )}
  </group>
);

const Smoke: React.FC<{ p: V3; f: number; seed: number; s?: number }> = ({ p, f, seed, s = 1 }) => (
  <group position={p}>
    {[0, 1, 2, 3, 4].map((i) => {
      const ph = ((f * 0.012 + i / 5 + seed * 0.13) % 1 + 1) % 1;
      return (
        <sprite key={i} position={[Math.sin(seed + i) * 0.6 + ph * 2, 1 + ph * 9 * s, 0]} scale={[(2 + ph * 5) * s, (2 + ph * 5) * s, 1]}>
          <spriteMaterial map={softTexture()} color="#2a2220" transparent opacity={0.5 * (1 - ph)} depthWrite={false} />
        </sprite>
      );
    })}
  </group>
);

/** The stone chariot (Garuda shrine) of the Vittala temple. */
const Chariot: React.FC<{ p: V3; s?: number; rotY?: number }> = ({ p, s = 1, rotY = 0 }) => (
  <group position={p} scale={s} rotation={[0, rotY, 0]}>
    <Box p={[0, 0.55, 0]} s={[2.6, 1.1, 3.6]} c={GR} />
    {[0.18, 0.55, 0.92].map((y) => (
      <Box key={y} p={[0, y, 0]} s={[2.68, 0.1, 3.68]} c={GR_D} />
    ))}
    {[-1, 1].map((sd) =>
      [-0.9, 0.9].map((z) => (
        <group key={`${sd}${z}`} position={[sd * 1.42, 0.82, z]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.8, 0.8, 0.2, 28]} />
            <meshStandardMaterial color={GR_L} roughness={0.85} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, sd * 0.11, 0]}>
            <torusGeometry args={[0.55, 0.05, 6, 24]} />
            <meshStandardMaterial color={GR_D} />
          </mesh>
          <mesh position={[0, sd * 0.13, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.12, 14]} />
            <meshStandardMaterial color={GR_D} />
          </mesh>
        </group>
      )),
    )}
    <Box p={[0, 1.95, -0.2]} s={[1.9, 1.7, 2.4]} c={GR_L} />
    <Box p={[0, 1.7, 1.02]} s={[0.6, 1.1, 0.05]} c="#2a1c12" />
    {[-0.8, 0.8].map((x) => (
      <Box key={x} p={[x, 1.95, 1.3]} s={[0.22, 1.7, 0.22]} c={GR} />
    ))}
    <Box p={[0, 2.9, 0]} s={[2.3, 0.22, 3.0]} c={GR} />
    {[0, 1, 2].map((i) => (
      <Box key={i} p={[0, 3.12 + i * 0.25, 0]} s={[1.7 - i * 0.4, 0.25, 2.2 - i * 0.5]} c={i % 2 ? GR_L : GR} />
    ))}
    <mesh position={[0, 3.95, 0]} scale={[1, 0.8, 1]}>
      <sphereGeometry args={[0.32, 14, 10]} />
      <meshStandardMaterial color={GR_L} />
    </mesh>
    {[-0.65, 0.65].map((x) => (
      <Elephant key={x} p={[x, 0, 2.45]} s={0.42} cloth={GR_D} />
    ))}
  </group>
);

/** Ranga Mantapa pillar: a core shaft ringed by slender colonnettes. */
const MusicPillar: React.FC<{ p: V3; h?: number }> = ({ p, h = 3.4 }) => (
  <group position={p}>
    <Box p={[0, 0.2, 0]} s={[1.1, 0.4, 1.1]} c={GR_D} />
    <Box p={[0, h / 2, 0]} s={[0.5, h, 0.5]} c={GR} />
    {new Array(8).fill(0).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return (
        <mesh key={i} position={[Math.cos(a) * 0.42, h / 2, Math.sin(a) * 0.42]} castShadow>
          <cylinderGeometry args={[0.07, 0.08, h - 0.5, 8]} />
          <meshStandardMaterial color={GR_L} roughness={0.8} />
        </mesh>
      );
    })}
    <Box p={[0, h - 0.12, 0]} s={[1.25, 0.28, 1.25]} c={GR_D} />
  </group>
);

/** Expanding sound rings and floating notes around a point. */
const Sound: React.FC<{ p: V3; since: number; strength?: number }> = ({ p, since, strength = 1 }) => {
  if (since < 0) return null;
  return (
    <group position={p}>
      {[0, 1, 2].map((i) => {
        const ph = ((since / 26 + i / 3) % 1 + 1) % 1;
        return (
          <mesh key={i} rotation={[Math.PI / 2, 0, 0]} scale={0.6 + ph * 2.4}>
            <torusGeometry args={[1, 0.02, 6, 40]} />
            <meshBasicMaterial color="#ffd060" transparent opacity={0.85 * (1 - ph) * strength} toneMapped={false} depthWrite={false} />
          </mesh>
        );
      })}
      {[0, 1, 2, 3].map((i) => {
        const ph = ((since / 40 + i / 4) % 1 + 1) % 1;
        return (
          <sprite key={`n${i}`} position={[Math.sin(i * 2.3) * (0.5 + ph), 0.2 + ph * 2.2, Math.cos(i * 1.7) * 0.4]} scale={[0.45, 0.45, 1]}>
            <spriteMaterial map={NOTE_TEX()} color={i % 2 ? "#ffd060" : "#ffffff"} transparent opacity={(1 - ph) * strength} depthWrite={false} toneMapped={false} />
          </sprite>
        );
      })}
    </group>
  );
};

/* ---------------- gems ---------------- */
const GEM_COLS = ["#e0102a", "#12a85a", "#e8f4ff", "#f8f4ec", "#2a5ae0"];
const GemTray: React.FC<{ p: V3; f: number; seed?: number; s?: number }> = ({ p, f, seed = 1, s = 1 }) => (
  <group position={p} scale={s}>
    <Box p={[0, 0.32, 0]} s={[1.5, 0.64, 1.0]} c="#6a4020" />
    <Box p={[0, 0.66, 0]} s={[1.6, 0.06, 1.1]} c="#7a2a2a" />
    {new Array(30).fill(0).map((_, i) => {
      const k = i % 5;
      const x = (rand(i, seed) - 0.5) * 1.3;
      const z = (rand(i + 1, seed) - 0.5) * 0.85;
      const pile = 1 - Math.min(1, Math.hypot(x / 0.65, z / 0.42));
      const pearl = k === 3;
      return (
        <mesh key={i} position={[x, 0.73 + pile * 0.16, z]} rotation={[rand(i + 2, seed) * 3, rand(i + 3, seed) * 3, 0]}>
          {pearl ? <sphereGeometry args={[0.055, 10, 8]} /> : <octahedronGeometry args={[0.075, 0]} />}
          <meshStandardMaterial
            color={GEM_COLS[k]}
            emissive={GEM_COLS[k]}
            emissiveIntensity={pearl ? 0.15 : 0.35}
            metalness={pearl ? 0.1 : 0.3}
            roughness={pearl ? 0.35 : 0.1}
            flatShading
          />
        </mesh>
      );
    })}
    {[0, 1, 2, 3, 4].map((i) => {
      const tw = Math.max(0, Math.sin(f / 5 + i * 2.1 + seed));
      return (
        <sprite key={`s${i}`} position={[(rand(i + 40, seed) - 0.5) * 1.1, 0.95, (rand(i + 41, seed) - 0.5) * 0.7]} scale={[0.35 * tw + 0.01, 0.35 * tw + 0.01, 1]}>
          <spriteMaterial map={softTexture()} color="#ffffff" transparent opacity={tw} depthWrite={false} toneMapped={false} />
        </sprite>
      );
    })}
  </group>
);

/* ---------------- sets ---------------- */
const Bazaar: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Studio warm top="#f2c890" horizon="#fbeedc" floor="#e2c8a0" size={16} fogNear={45} fogFar={150} />
    <Colonnade x={6.2} z0={6} len={52} side={1} />
    <Colonnade x={-6.2} z0={6} len={52} side={-1} />
    <Gopuram p={[0, 0, -54]} s={1.7} />
    <BoulderHill p={[-22, 0, -30]} R={9} H={10} n={26} seed={3} />
    <BoulderHill p={[24, 0, -38]} R={10} H={12} n={26} seed={5} />
    <BoulderHill p={[-30, 0, 0]} R={8} H={7} n={18} seed={8} />
    <BoulderHill p={[28, 0, -4]} R={8} H={8} n={18} seed={9} />
    {[1.6, -4.2, -10.5, -17, -24, -31].map((z, i) => (
      <group key={z}>
        <GemTray p={[3.55, 0, z]} f={f} seed={i * 2 + 1} />
        <GemTray p={[-3.55, 0, z - 2.4]} f={f} seed={i * 2 + 2} />
        <Bean position={[4.7, 0.5, z - (i === 0 ? 1.3 : 0.6)]} rotY={-Math.PI / 2} pose={{ ...BP.idle, ra: [0.8, -0.2] }} look={i % 2 ? MERCHANT2 : MERCHANT} blink={(f + i * 13) % 80 < 4} />
        <Bean position={[-4.7, 0.5, z - 2.4]} rotY={Math.PI / 2} pose={{ ...BP.idle, la: [0.8, 0.2] }} look={i % 2 ? MERCHANT : MERCHANT2} blink={(f + i * 17) % 80 < 4} />
      </group>
    ))}
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const dir = i % 2 ? 1 : -1;
      const z = -6 - i * 4.5 + ((f * 0.03 * dir + 30) % 6);
      return <Bean key={i} position={[(i % 3 - 1) * 1.3, 0, z]} rotY={dir > 0 ? 0 : Math.PI} pose={walk((f + i * 11) * 0.2, 0.5)} look={{ ...YOU, body: CROWD[i], hatColor: CROWD[(i + 3) % 7] }} />;
    })}
    <Bean position={[2.0, 0, 1.6]} rotY={Math.PI / 2} scale={1.05} pose={{ ...BP.shock, head: [0, 0.18] }} look={{ ...YOU, eyes: "wide" }} blink={(f + 40) % 90 < 3} />
  </>
);

const HOUSES = (() => {
  const out: { x: number; z: number; w: number; d: number; h: number; c: string }[] = [];
  for (let i = 0; i < 70; i++) {
    const x = -15 + rand(i, 13) * 30;
    const z = -17 + rand(i + 1, 13) * 28;
    if (Math.abs(x - 4) < 4 && Math.abs(z - 2) < 4) continue;
    if (Math.abs(x + 6) < 3.5 && Math.abs(z + 8) < 3) continue;
    if (Math.abs(x - 8) < 3.5 && Math.abs(z + 12) < 3) continue;
    out.push({ x, z, w: 1.2 + rand(i + 2, 13) * 1.4, d: 1.2 + rand(i + 3, 13) * 1.4, h: 0.8 + rand(i + 4, 13) * 1.0, c: ["#d8c09a", "#c8a878", "#e0cca8", "#b89870"][i % 4] });
  }
  return out;
})();

const City: React.FC<{ f: number; burn?: boolean }> = ({ f, burn = false }) => (
  <>
    {burn ? (
      <Studio top="#140a0a" horizon="#b8401a" floor="#4a3020" size={30} fogNear={60} fogFar={200} />
    ) : (
      <Studio warm top="#9cc4e8" horizon="#f6eee0" floor="#d8c49c" size={30} fogNear={80} fogFar={260} />
    )}
    <mesh rotation={[-Math.PI / 2, 0, 0.12]} position={[0, 0.02, -27]}>
      <planeGeometry args={[160, 7]} />
      <meshStandardMaterial color={burn ? "#3a2a2a" : "#4a8ab0"} roughness={0.3} />
    </mesh>
    {[
      [0, -19, 32, 0],
      [0, 13, 32, 0],
      [-16, -3, 32, 1],
      [16, -3, 32, 1],
    ].map(([x, z, l, rot], i) => (
      <group key={i}>
        <Box p={[x, 0.8, z]} s={rot ? [0.9, 1.6, l] : [l, 1.6, 0.9]} c={GR_D} />
        {[-1, 1].map((sd) => (
          <Box key={sd} p={rot ? [x, 1.1, z + sd * (l / 2)] : [x + sd * (l / 2), 1.1, z]} s={[1.8, 2.2, 1.8]} c={GR} />
        ))}
      </group>
    ))}
    {HOUSES.map((h, i) => (
      <group key={i}>
        <Box p={[h.x, h.h / 2, h.z]} s={[h.w, h.h, h.d]} c={burn ? "#5a4434" : h.c} />
        <Box p={[h.x, h.h + 0.05, h.z]} s={[h.w + 0.2, 0.1, h.d + 0.2]} c={burn ? "#3a2a22" : "#a07a50"} />
      </group>
    ))}
    {/* Mahanavami platform */}
    {[0, 1, 2].map((i) => (
      <Box key={i} p={[4, 0.4 + i * 0.8, 2]} s={[6 - i * 1.5, 0.8, 6 - i * 1.5]} c={i % 2 ? GR_L : GR} />
    ))}
    <Gopuram p={[-6, 0, -8]} s={0.75} broken={burn} />
    <Gopuram p={[8, 0, -12]} s={0.65} rotY={-0.3} broken={burn} />
    <Gopuram p={[-2, 0, 9]} s={0.5} rotY={Math.PI} broken={burn} />
    <BoulderHill p={[-26, 0, -10]} R={9} H={11} n={28} seed={11} />
    <BoulderHill p={[24, 0, -16]} R={10} H={12} n={28} seed={12} />
    <BoulderHill p={[-22, 0, 18]} R={8} H={8} n={20} seed={13} />
    <BoulderHill p={[26, 0, 14]} R={8} H={9} n={20} seed={14} />
    <BoulderHill p={[4, 0, -44]} R={14} H={14} n={34} seed={15} />
    {burn &&
      [
        [-8, -4],
        [2, -10],
        [10, -2],
        [-12, 6],
        [6, 8],
        [-4, -14],
        [12, -10],
      ].map(([x, z], i) => (
        <group key={i}>
          <Fire position={[x, 0.8, z]} s={1.6} light={0.8} />
          <Smoke p={[x, 1, z]} f={f} seed={i} s={1.3} />
        </group>
      ))}
  </>
);

const Founders: React.FC<{ f: number; after: WP["after"]; ramp: WP["ramp"] }> = ({ f, ramp }) => {
  const drop = ramp("neev", 14);
  return (
    <>
      <Studio warm top="#f0c890" horizon="#fbeedc" floor="#dcc49a" size={8} fogNear={20} fogFar={70} />
      <BoulderHill p={[-6, 0, -9]} R={5} H={6} n={16} seed={21} />
      <BoulderHill p={[7, 0, -10]} R={5} H={5} n={14} seed={22} />
      <Box p={[0, 0.15, 0]} s={[3.2, 0.3, 2.2]} c={GR_D} />
      <Box p={[0, 0.55 + (1 - drop) * 1.6, 0]} s={[1.4, 0.5, 0.9]} c={GR_L} />
      <Bean position={[-1.35, 0, 0.6]} rotY={0.9} pose={{ ...BP.point, ra: [1.2 - drop * 0.4, -0.2] }} look={KING} blink={f % 70 < 4} />
      <Bean position={[1.35, 0, 0.6]} rotY={-0.9} pose={{ ...BP.idle, la: [1.1, 0.2] }} look={{ ...KING, body: "#e8c878", hatColor: "#c0392b" }} blink={(f + 30) % 70 < 4} />
      {drop > 0.9 && (
        <sprite position={[0, 0.7, 0.2]} scale={[3, 1.2, 1]}>
          <spriteMaterial map={softTexture()} color="#e8d8b8" transparent opacity={Math.max(0, 1 - (drop - 0.9) * 4)} depthWrite={false} />
        </sprite>
      )}
    </>
  );
};

const Beijing: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Box p={[0, 0.6, 0]} s={[3.2, 1.2, 1.7]} c="#a83228" />
    <Box p={[0, 0.45, 0.86]} s={[0.7, 0.9, 0.04]} c="#2a1410" />
    <Box p={[0, 1.55, 0]} s={[2.4, 0.7, 1.2]} c="#c0402e" />
    {[
      [1.35, 3.8, 2.4],
      [2.15, 2.8, 1.8],
    ].map(([y, w, d], i) => (
      <mesh key={i} position={[0, y as number, 0]} rotation={[0, Math.PI / 4, 0]} scale={[(w as number) / 1.41, 1, (d as number) / 1.41]} castShadow>
        <coneGeometry args={[1, 0.6, 4]} />
        <meshStandardMaterial color="#d8a020" roughness={0.6} />
      </mesh>
    ))}
  </group>
);

const Podium: React.FC<{ f: number; ramp: WP["ramp"] }> = ({ f, ramp }) => {
  const b = pop(ramp("beijing", 12));
  const v = pop(ramp("doosra", 12));
  const ped: [number, number, number, number][] = [
    [0, 2.4, 0, 1],
    [-3.2, 1.7, 1, 2],
    [3.2, 1.1, 2, 3],
  ];
  return (
    <>
      <Studio top="#c8d8ea" horizon="#eef2f6" floor="#e2e8ee" size={10} fogNear={30} fogFar={90} />
      {ped.map(([x, h, , n]) => (
        <group key={n}>
          <Box p={[x, h / 2, 0]} s={[2.8, h, 2.2]} c="#f4f6f8" />
          <mesh position={[x, h / 2, 1.11]}>
            <planeGeometry args={[1.0, 1.0]} />
            <meshBasicMaterial map={NUM_TEX[n - 1]()} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <Beijing p={[0, 2.4, 0]} s={0.55 * b + 0.001} />
      <group position={[-3.2, 1.7, 0]} scale={v + 0.001}>
        <Gopuram p={[0, 0, -0.2]} s={0.3} />
        <group position={[1.0, 0, 0.5]} scale={0.2}>
          <BoulderHill p={[0, 0, 0]} R={2} H={1.5} n={6} seed={31} />
        </group>
        {v > 0.9 && (
          <sprite position={[0, 1.4, 0]} scale={[4, 4, 1]}>
            <spriteMaterial map={softTexture()} color="#ffd060" transparent opacity={0.35 + 0.1 * Math.sin(f / 5)} depthWrite={false} toneMapped={false} />
          </sprite>
        )}
      </group>
    </>
  );
};

const Arena: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    {[0, 1, 2].map((tier) => (
      <group key={tier} position={[0, 0.35 + tier * 0.7, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[2.2, 2.2, 0.7, 32, 1, true, 0, tier === 2 ? Math.PI * 1.3 : Math.PI * 2]} />
          <meshStandardMaterial color="#dccca8" side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
        {new Array(tier === 2 ? 11 : 16).fill(0).map((_, i) => {
          const a = (i / 16) * Math.PI * 2 + 0.1;
          return (
            <mesh key={i} position={[Math.sin(a) * 2.21, -0.03, Math.cos(a) * 2.21]} rotation={[0, a, 0]}>
              <planeGeometry args={[0.32, 0.45]} />
              <meshStandardMaterial color="#5a4a3a" side={THREE.DoubleSide} />
            </mesh>
          );
        })}
      </group>
    ))}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
      <circleGeometry args={[2.15, 32]} />
      <meshStandardMaterial color="#c8b088" />
    </mesh>
  </group>
);

const PaesSet: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Studio warm top="#f0d0a0" horizon="#fbf0e0" floor="#e4d2b4" size={6} fogNear={14} fogFar={50} />
    <Box p={[0.15, 0.75, -0.55]} s={[1.6, 0.08, 0.8]} c="#6a4020" />
    {[-0.6, 0.9].map((x) =>
      [-0.85, -0.25].map((z) => <Box key={`${x}${z}`} p={[x, 0.37, z]} s={[0.08, 0.74, 0.08]} c="#5a3418" />),
    )}
    <mesh position={[0.15, 0.8, -0.5]} rotation={[-Math.PI / 2, 0, 0.1]}>
      <planeGeometry args={[0.8, 0.55]} />
      <meshStandardMaterial color="#efe0b4" />
    </mesh>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[0.05 + (i % 2) * 0.05, 0.805, -0.66 + i * 0.07]} rotation={[-Math.PI / 2, 0, 0.1]}>
        <planeGeometry args={[0.5 - (i % 3) * 0.1, 0.015]} />
        <meshBasicMaterial color="#3a2a1a" />
      </mesh>
    ))}
    <mesh position={[0.55, 0.95, -0.4]} rotation={[0.3, 0, -0.5]}>
      <coneGeometry args={[0.03, 0.4, 6]} />
      <meshStandardMaterial color="#f8f8f4" />
    </mesh>
    <Bean position={[0.15, 0, -1.4]} rotY={0.3} pose={{ ...BP.hold, ra: [1.25 + Math.sin(f / 4) * 0.08, -0.25], head: [0, 0.32] }} look={PAES} blink={f % 75 < 4} />
    <BoulderHill p={[-4, 0, -6]} R={3} H={3} n={10} seed={41} />
    <Gopuram p={[3.5, 0, -8]} s={0.5} rotY={-0.4} />
  </>
);

const Compare: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Studio top="#c8d8ea" horizon="#eef2f6" floor="#e2e8ee" size={8} fogNear={25} fogFar={80} />
    {[-3.2, 3.2].map((x) => (
      <Box key={x} p={[x, 0.3, 0]} s={[5.4, 0.6, 5.4]} c="#f4f6f8" />
    ))}
    <group position={[-3.2, 0.6, 0]}>
      <Gopuram p={[0, 0, -0.6]} s={0.42} />
      <group position={[-1.5, 0, 1.2]} scale={0.25}>
        <BoulderHill p={[0, 0, 0]} R={2.5} H={2} n={7} seed={51} />
      </group>
      <group position={[1.6, 0, 0.9]} scale={0.25}>
        <BoulderHill p={[0, 0, 0]} R={2.2} H={1.8} n={6} seed={52} />
      </group>
    </group>
    <Arena p={[3.2, 0.6, 0]} s={0.95} />
    {[0.22, -0.22].map((y) => (
      <Box key={y} p={[0, 1.6 + y + Math.sin(f / 8) * 0.05, 0.5]} s={[0.9, 0.22, 0.22]} c="#e03030" />
    ))}
  </>
);

const Battle: React.FC<{ f: number; t: number; adv?: boolean; fall?: number }> = ({ f, t, adv = false, fall = 0 }) => {
  const push = adv ? t * 3.2 : 0;
  return (
    <>
      <Studio top="#2a1a2a" horizon="#e07a3a" floor="#7a5a3e" size={22} fogNear={40} fogFar={150} />
      <BoulderHill p={[-30, 0, -24]} R={10} H={10} n={24} seed={61} />
      <BoulderHill p={[30, 0, -28]} R={10} H={10} n={24} seed={62} />
      {/* Vijayanagara side (left) */}
      {[-1.5, 2.5].map((z, i) => (
        <Elephant key={z} p={[-7.0 + push * 0.4, 0, z]} rotY={Math.PI / 2 + (fall > 0.5 ? 2.4 : 0) * fall} s={0.9} f={f + i * 7} cloth="#c0392b" />
      ))}
      {new Array(12).fill(0).map((_, i) => (
        <Bean key={i} position={[-4.6 - (i % 3) * 1.1 + push * 0.3, 0, -4 + Math.floor(i / 3) * 2.2]} rotY={Math.PI / 2} scale={0.9} pose={fall > 0.5 ? BP.cover : { ...BP.point, ra: [2.2, -0.2] }} look={VSOL} />
      ))}
      <Banner p={[-6, 0, 0.5]} c="#e07a1a" f={f} fall={fall} emblem />
      <Banner p={[-8.5, 0, -3.5]} c="#e8b23a" f={f + 9} fall={fall * 0.8} emblem />
      {/* Deccan alliance (right) */}
      {new Array(14).fill(0).map((_, i) => (
        <Bean key={i} position={[4.6 + (i % 3) * 1.1 - push, 0, -4.4 + Math.floor(i / 3) * 2.0]} rotY={-Math.PI / 2} scale={0.9} pose={adv ? walk(f * 0.25 + i, 0.7, true) : { ...BP.point, ra: [2.2, -0.2] }} look={DSOL} />
      ))}
      {[-3.5, 0.5, 4.2].map((z, i) => (
        <Banner key={z} p={[7.5 - push, 0, z]} c={["#1a6a3a", "#2a7a4a", "#145a30"][i]} f={f + i * 5} />
      ))}
      {[-2.2, 2.8].map((z, i) => {
        const shot = adv ? Math.max(0, 1 - ((f + i * 23) % 46) / 8) : 0;
        return <Cannon key={z} p={[9.5 - push, 0, z]} rotY={-Math.PI / 2} fire={shot} />;
      })}
      {[0, 1, 2, 3].map((i) => (
        <sprite key={i} position={[(rand(i, 71) - 0.5) * 10, 0.8, (rand(i + 1, 71) - 0.5) * 8]} scale={[8, 3, 1]}>
          <spriteMaterial map={softTexture()} color="#d8b890" transparent opacity={0.3} depthWrite={false} />
        </sprite>
      ))}
    </>
  );
};

const Ruins: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Studio warm top="#8cc0ea" horizon="#f8efe0" floor="#d8c094" size={20} fogNear={50} fogFar={180} />
    <Chariot p={[0, 0, 0]} s={1.0} rotY={0.5} />
    <Colonnade x={-7} z0={8} len={18} side={-1} broken />
    <Colonnade x={8} z0={4} len={14} side={1} broken />
    <Gopuram p={[-2, 0, -16]} s={1.0} broken />
    <BoulderHill p={[-16, 0, -14]} R={8} H={9} n={24} seed={81} />
    <BoulderHill p={[16, 0, -16]} R={9} H={10} n={24} seed={82} />
    {[
      [3, 3],
      [-3, 4],
      [5, -3],
    ].map(([x, z], i) => (
      <Box key={i} p={[x, 0.25, z]} s={[1.1, 0.5, 0.7]} r={[0, rand(i, 3) * 2, 0.1]} c={GR_D} />
    ))}
    <Bean position={[-3.4, 0, 3.4]} rotY={2.3} pose={{ ...BP.point, ra: [1.7, -0.2] }} look={YOU_NOW} blink={f % 70 < 4} />
    <Bean position={[-4.5, 0, 4.2]} rotY={2.5} pose={BP.idle} look={{ ...YOU_NOW, body: "#e8b23a", hatColor: "#3a2418" }} blink={(f + 20) % 70 < 4} />
  </>
);

const MANTAPA_P: V3[] = [-3.2, 0, 3.2].flatMap((x) => [-3.2, 0, 3.2].map((z) => [x, 0.5, z] as V3));

const Mantapa: React.FC<{ p: WP }> = ({ p }) => {
  const { f, x, after, wf } = p;
  const singSince = typeof x.singAt === "string" ? f - wf(x.singAt) : -1;
  const tapSince = typeof x.tapAt === "string" ? f - wf(x.tapAt) : -1;
  const rope = typeof x.ropeAt === "string" ? Math.min(1, Math.max(0, (f - wf(x.ropeAt)) / 8)) : 0;
  const you = x.you === true;
  const youX = lerp(1.05, 1.9, rope);
  return (
    <>
      <Studio warm top="#f0c890" horizon="#fbeedc" floor="#dcc49a" size={12} fogNear={30} fogFar={110} />
      <Box p={[0, 0.25, 0]} s={[11, 0.5, 11]} c={GR_D} />
      {[0.12, 0.38].map((y) => (
        <Box key={y} p={[0, y, 0]} s={[11.1, 0.06, 11.1]} c={GR} />
      ))}
      {MANTAPA_P.map((q, i) => (
        <MusicPillar key={i} p={q} />
      ))}
      <Box p={[0, 4.05, 0]} s={[10.4, 0.35, 10.4]} c={GR} />
      <Box p={[0, 3.85, 0]} s={[11.4, 0.12, 11.4]} c={GR_D} />
      {[-1, 1].map((sd) => (
        <Box key={sd} p={[0, 3.75, sd * 5.6]} s={[11.4, 0.1, 1.0]} r={[sd * 0.45, 0, 0]} c={GR_L} />
      ))}
      {[-1, 1].map((sd) => (
        <Box key={`s${sd}`} p={[sd * 5.6, 3.75, 0]} s={[1.0, 0.1, 11.4]} r={[0, 0, -sd * 0.45]} c={GR_L} />
      ))}
      <BoulderHill p={[-16, 0, -14]} R={7} H={8} n={20} seed={91} />
      <BoulderHill p={[17, 0, -12]} R={7} H={8} n={20} seed={92} />
      {singSince >= 0 && MANTAPA_P.map((q, i) => <Sound key={i} p={[q[0], 1.6, q[2]]} since={singSince - i * 3} strength={0.8} />)}
      {tapSince >= 0 && <Sound p={[0.45, 1.5, 0.15]} since={tapSince} />}
      {you && (
        <Bean
          position={[youX, 0.5, 0.25]}
          rotY={-Math.PI / 2}
          pose={rope > 0 ? { ...BP.shock, head: [0.5, 0] } : after(x.tapAt) ? { ...BP.point, ra: [1.4 + Math.max(0, Math.sin(f / 2.2)) * 0.2, 0.1], head: [0.45, 0] } : BP.idle}
          look={{ ...YOU_NOW, eyes: rope > 0 ? "wide" : "normal" }}
          blink={f % 70 < 4}
        />
      )}
      {rope > 0 && (
        <group scale={[1, rope, 1]}>
          {[-0.9, 0.9].map((z) => (
            <group key={z} position={[0.78, 0.5, z]}>
              <mesh position={[0, 0.45, 0]}>
                <cylinderGeometry args={[0.04, 0.05, 0.9, 8]} />
                <meshStandardMaterial color="#c8a040" metalness={0.6} roughness={0.35} />
              </mesh>
            </group>
          ))}
          <mesh position={[0.78, 1.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 1.8, 6]} />
            <meshStandardMaterial color="#b01c1c" />
          </mesh>
          <group position={[0.8, 1.7, -1.4]} rotation={[0, Math.PI / 2 - 0.3, 0]}>
            <mesh position={[0, -0.55, -0.02]}>
              <cylinderGeometry args={[0.03, 0.03, 1.1, 6]} />
              <meshStandardMaterial color="#333" />
            </mesh>
            <mesh>
              <planeGeometry args={[0.9, 0.36]} />
              <meshBasicMaterial map={SIGN_TEX()} toneMapped={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </group>
      )}
    </>
  );
};

const CtaSet: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Studio warm top="#e8905a" horizon="#ffe2b8" floor="#d8b088" size={14} fogNear={40} fogFar={140} />
    <Chariot p={[0, 0, 0]} rotY={0.4} />
    <BoulderHill p={[-12, 0, -12]} R={7} H={8} n={22} seed={95} />
    <BoulderHill p={[13, 0, -10]} R={7} H={8} n={22} seed={96} />
    <Gopuram p={[-1, 0, -14]} s={0.9} broken />
    <Bean position={[3.4, 0, 2.6]} rotY={-2.2} pose={{ ...BP.hold, head: [0, -0.1] }} look={YOU_NOW} blink={f % 70 < 4} />
  </>
);

/* ---------------- world dispatcher ---------------- */
const World: React.FC<WP> = (p) => {
  const { f, t, x, after, ramp } = p;
  switch (x.set) {
    case "bazaar":
      return <Bazaar f={f} />;
    case "city":
      return <City f={f} burn={x.burn === true} />;
    case "found":
      return <Founders f={f} after={after} ramp={ramp} />;
    case "podium":
      return <Podium f={f} ramp={ramp} />;
    case "paes":
      return <PaesSet f={f} />;
    case "cmp":
      return <Compare f={f} />;
    case "battle":
      return <Battle f={f} t={t} adv={x.adv === true} fall={ramp(x.fallAt, 14)} />;
    case "ruins":
      return <Ruins f={f} />;
    case "mantapa":
      return <Mantapa p={p} />;
    default:
      return <CtaSet f={f} />;
  }
};

const TL = timelineJson as Timeline;
const SAFFRON = "#b85a10";

export const SCENES = makeScenes(World, {
  hook: sh([6.4, 2.0, 1.62], [6.0, 1.95, 1.6], [2.1, 1.5, 1.6], [2.1, 1.6, 1.6], {
    entry: false,
    exp: 1.1,
    x: { set: "bazaar" },
    cut: { at: "hampi", p: [[0.6, 7.5, 15], [0.3, 5.5, 11]], l: [[0, 2.2, -14], [0, 2.6, -18]] },
    ov: [date("1520", "SAN", "1520", { until: "hampi" }), tag("HAMPI KA BAZAAR", "hampi", { size: 56, until: "heere" }), stamp("HEERE AUR MOTI!", "heere", { size: 100 })],
  }),
  capital: sh([36, 27, 36], [27, 21, 27], [0, 2, -6], [0, 2, -6], {
    exp: 1.05,
    x: { set: "city" },
    cut: { at: "neev", p: [[3.8, 2.7, 6.6], [3.2, 2.4, 5.6]], l: [[0, 1.2, 0], [0, 1.2, 0]], x: { set: "found" } },
    ov: [tag("VIJAYANAGARA SAMRAJYA", "vijayanagara", { size: 50, until: "jiski" }), chip("RAJDHANI: HAMPI", "rajdhani", { bg: SAFFRON, until: "neev" }), date("1336", "SAN", "1336")],
  }),
  size: sh([0, 4.4, 15], [0, 4.0, 12], [0, 2.6, 0], [0, 2.6, 0], {
    exp: 1.05,
    x: { set: "podium" },
    cut: { at: "doosra", p: [[-2.6, 3.6, 8.6], [-2.7, 3.5, 7.6]], l: [[-3.2, 2.5, 0], [-3.2, 2.6, 0]] },
    ov: [date("1500", "LAGBHAG", "1500", { until: "itihaaskaar" }), chip("ITIHAASKAAR MAANTE HAIN", "itihaaskaar", { bg: "#2a4a7a", until: "beijing" }), tag("NO. 1: BEIJING", "beijing", { size: 56, until: "doosra" }), stamp("NO. 2: VIJAYANAGARA!", "doosra", { size: 70 })],
  }),
  rome: sh([2.7, 2.3, 4.8], [2.3, 2.1, 4.0], [0, 1.4, -0.2], [0, 1.4, -0.2], {
    exp: 1.05,
    x: { set: "paes" },
    cut: { at: "rome", p: [[0, 4.6, 12], [0, 4.2, 10]], l: [[0, 1.5, 0], [0, 1.5, 0]], x: { set: "cmp" } },
    ov: [chip("PURTGALI YATRI", "portugali", { bg: "#1a3a6a", until: "domingo" }), tag("DOMINGO PAES", "domingo", { size: 60, until: "rome" }), stamp("ROME JITNA BADA!", "rome", { size: 90 })],
  }),
  talikota: sh([0, 11, 25], [0, 8.5, 19], [0, 1, -2], [0, 1, -2], {
    exp: 1.15,
    fov: 64,
    shake: 0.02,
    x: { set: "battle" },
    ov: [date("1565", "SAN", "1565", { until: "talikota" }), stamp("TALIKOTA KI LADAI", "talikota", { size: 78 })],
  }),
  defeat: sh([-17, 5.5, 10], [-14, 4.5, 8], [2, 1, -1], [1, 1, -1], {
    exp: 1.15,
    shake: 0.025,
    x: { set: "battle", adv: true, fallAt: "haar" },
    flash: "haar",
    ov: [chip("DAKKAN KI SALTANATEIN", "dakkan", { bg: "#1a5a3a", until: "haar" }), chip("MILKAR HAMLA", "milkar", { y: 790, bg: "#7a1a1a", until: "haar" }), stamp("VIJAYANAGARA HAARA!", "haar", { size: 74 })],
  }),
  loot: sh([24, 14, 24], [18, 10.5, 18], [0, 2, -4], [0, 2, -4], {
    exp: 1.25,
    x: { set: "city", burn: true },
    ov: [stamp("MAHINON TAK LOOT", "mahinon", { size: 80, until: "jalaya" }), stamp("AUR AAG!", "jalaya", { size: 120, color: "#ff6a1a" })],
  }),
  ruins: sh([9.5, 3.8, 14], [7.5, 3.2, 10.5], [0, 1.8, 0], [0, 1.9, 0], {
    exp: 1.05,
    x: { set: "ruins" },
    ov: [tag("AAJ", "aaj", { size: 64, until: "khandhar" }), stamp("KHANDHAR", "khandhar", { size: 120, until: "unesco" }), chip("UNESCO DHAROHAR", "unesco", { bg: "#1a4a8a", y: 780 }), date("1986", "SAN", "unesco")],
  }),
  twist: sh([7.5, 5.0, 12.5], [6.2, 4.4, 10.5], [0, 1.8, 0], [0, 1.8, 0], {
    exp: 1.05,
    x: { set: "mantapa", singAt: "gaate" },
    ov: [chip("HEERE LUT GAYE...", "heere", { bg: "#5a3a1a", until: "patthar" }), stamp("PAR PATTHAR GAATE HAIN!", "patthar", { size: 68 })],
  }),
  pillars: sh([3.0, 2.3, 5.4], [2.6, 2.1, 4.6], [0.4, 1.6, 0.3], [0.5, 1.6, 0.3], {
    exp: 1.05,
    x: { set: "mantapa", tapAt: "thapthapane", ropeAt: "chhoona", you: true },
    ov: [tag("VITTALA MANDIR", "vittala", { size: 60, until: "sangeet" }), chip("THAPTHAPAO TO SUR!", "sangeet", { bg: "#2a6a3a", until: "chhoona" }), stamp("AB CHHOONA MANA!", "chhoona", { size: 84, color: "#d02020" })],
  }),
  cta: sh([7.5, 2.7, 9.5], [6, 2.3, 7.5], [0, 1.9, 0], [0, 1.9, 0], { exp: 1.05, x: { set: "cta" }, ov: [cta("HAAN!", "ABHI NAHI")] }),
});

const short = makeShort({
  timeline: TL,
  scenes: SCENES,
  audio: "hampi/mix.m4a",
  line1: "AGAR AAP",
  line2: "HAMPI JAATE...",
  nudge: "capital",
});
export const Hampi = short.Ep;
export const hampiFrames = short.total;
