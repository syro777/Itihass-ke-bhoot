/* Dow Hill, Kurseong: the headless boy of "Death Road" (haunting style, HauntFX).
 * Original low-poly builds; every ghost story is framed as a legend ("kehte hain", "kissa hai"). */
import React from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { BP, Bean, BeanLook, walk } from "../../components/three/Bean";
import { HauntFX } from "../../components/three/Haunt";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { rand, SkyDome, softTexture, Stars } from "../../components/three/World";
import { FPS, lerp, Timeline } from "../../lib/util";
import timelineJson from "../../data/dow-hill.timeline.json";
import { ColonialSchool, DayLights, Deodar, Moon, NightLights } from "../bhootiya-5/Worlds";

const TAN_L = 0.2027; // uphill slope left of the road
const TAN_R = 0.35; // valley slope right of the road
const groundY = (x: number) => (x < -2.6 ? (-2.6 - x) * TAN_L : x > 2.8 ? -0.2 - (x - 2.8) * TAN_R : 0);

/* ---------------- trees ---------------- */
const Crypto: React.FC<{ position: V3; s?: number; c?: string }> = ({ position, s = 1, c = "#1c3326" }) => (
  <group position={position} scale={s}>
    <mesh position={[0, 3, 0]} castShadow>
      <cylinderGeometry args={[0.11, 0.22, 6, 6]} />
      <meshStandardMaterial color="#3a2a1e" roughness={1} />
    </mesh>
    <mesh position={[0, 6.4, 0]} castShadow>
      <coneGeometry args={[0.9, 5.4, 7]} />
      <meshStandardMaterial color={c} flatShading roughness={0.95} />
    </mesh>
    <mesh position={[0, 4.7, 0]}>
      <coneGeometry args={[1.1, 2.6, 7]} />
      <meshStandardMaterial color={c} flatShading roughness={0.95} />
    </mesh>
  </group>
);

type Tr = { x: number; y: number; z: number; s: number; k: number; c: string };
const KEEP_OUT: [number, number, number][] = [
  [-4.2, -6, 1.8], // grey lady
  [-5.2, 0.6, 2.6], // woodcutters' clearing
  [-6.9, -1.8, 1.8],
  [-3.6, 3.2, 1.6],
];
const TREES: Tr[] = (() => {
  const out: Tr[] = [];
  const cols = ["#1c3326", "#213a2a", "#18301f", "#24402e"];
  for (let i = 0; i < 150; i++) {
    const left = i < 85;
    const d = Math.pow(rand(i, 41), 1.25);
    const x = left ? -(3.3 + d * 34) : 3.6 + d * 34;
    const z = -105 + rand(i + 1, 41) * 128;
    if (KEEP_OUT.some(([kx, kz, r]) => Math.hypot(x - kx, z - kz) < r)) continue;
    out.push({ x, y: groundY(x), z, s: 0.9 + rand(i + 2, 41) * 0.7, k: rand(i + 3, 41) > 0.4 ? 1 : 0, c: cols[i % 4] });
  }
  return out;
})();

/* ---------------- road furniture ---------------- */
const Lamp: React.FC<{ position: V3; f: number; power?: number; color?: string; flick?: boolean }> = ({ position, f, power = 1, color = "#ffb060", flick = false }) => {
  const fl = flick ? (rand(Math.floor(f / 3), 77) < 0.18 ? 0.25 : 1) : 1;
  const k = power * fl;
  return (
    <group position={position}>
      <mesh position={[0, 2.4, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 4.8, 8]} />
        <meshStandardMaterial color="#2a2c30" roughness={0.6} />
      </mesh>
      <mesh position={[0.55, 4.75, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, 1.1, 6]} />
        <meshStandardMaterial color="#2a2c30" />
      </mesh>
      <mesh position={[1.05, 4.62, 0]}>
        <boxGeometry args={[0.42, 0.14, 0.26]} />
        <meshStandardMaterial color="#1a1a1c" />
      </mesh>
      <mesh position={[1.05, 4.53, 0]}>
        <boxGeometry args={[0.34, 0.04, 0.2]} />
        <meshBasicMaterial color={color} toneMapped={false} transparent opacity={0.3 + 0.7 * k} />
      </mesh>
      <sprite position={[1.05, 4.45, 0]} scale={[2.2 * k + 0.2, 2.2 * k + 0.2, 1]}>
        <spriteMaterial map={softTexture()} color={color} transparent opacity={0.55 * k} depthWrite={false} toneMapped={false} />
      </sprite>
      <pointLight position={[1.05, 4.2, 0]} color={color} intensity={16 * k} distance={15} decay={1.5} />
    </group>
  );
};

const Parapet: React.FC = () => (
  <group>
    {new Array(56).fill(0).map((_, i) => {
      const z = 20 - i * 2.2;
      return (
        <mesh key={i} position={[2.6, 0.27, z]} castShadow receiveShadow>
          <boxGeometry args={[0.32, 0.55, 1.35]} />
          <meshStandardMaterial color={i % 2 ? "#d8d6cc" : "#202022"} roughness={0.9} />
        </mesh>
      );
    })}
  </group>
);

const FogBank: React.FC<{ f: number; op?: number; color?: string; zMin?: number; zMax?: number; y?: number }> = ({ f, op = 0.16, color = "#9aa8c0", zMin = -40, zMax = 10, y = 0.5 }) => (
  <group>
    {new Array(22).fill(0).map((_, i) => {
      const z = zMin + rand(i, 61) * (zMax - zMin);
      const x = (rand(i + 1, 61) - 0.5) * 16 + (((f * 0.012 + rand(i + 2, 61) * 20) % 20) - 10) * 0.6;
      return (
        <sprite key={i} position={[x, y + rand(i + 3, 61) * 1.2, z]} scale={[9, 2.6, 1]}>
          <spriteMaterial map={softTexture()} color={color} transparent opacity={op * (0.7 + 0.3 * Math.sin(f / 40 + i))} depthWrite={false} />
        </sprite>
      );
    })}
  </group>
);

/** Distant ridges with the lights of a hill town. */
const Ridges: React.FC = () => (
  <group>
    {[
      [-70, -140, 60, 80],
      [20, -165, 80, 100],
      [95, -150, 65, 90],
      [-150, -180, 80, 110],
    ].map(([cx, cz, h, r], i) => (
      <group key={i}>
        <mesh position={[cx, h / 2 - 12, cz]}>
          <coneGeometry args={[r, h, 9]} />
          <meshStandardMaterial color="#141c1a" flatShading roughness={1} />
        </mesh>
        {i === 1 &&
          new Array(60).fill(0).map((_, k) => {
            const a = (rand(k, 91) - 0.5) * 1.5;
            const d = r * (0.45 + rand(k + 1, 91) * 0.5);
            return (
              <mesh key={k} position={[cx + Math.sin(a) * d, h * (1 - d / r) - 12 + 0.5, cz + Math.cos(a) * d]}>
                <sphereGeometry args={[0.55, 6, 4]} />
                <meshBasicMaterial color={rand(k + 2, 91) > 0.3 ? "#ffcf80" : "#ffffff"} toneMapped={false} />
              </mesh>
            );
          })}
      </group>
    ))}
  </group>
);

/* ---------------- ghosts ---------------- */
/** Headless boy in a school blazer: pale, slightly see-through, mist rising from the collar. */
const GhostBoy: React.FC<{ position: V3; rotY?: number; phase?: number; amt?: number; op?: number; s?: number }> = ({ position, rotY = 0, phase = 0, amt = 0.55, op = 1, s = 1.15 }) => {
  const f = useCurrentFrame();
  if (op <= 0.01) return null;
  const sw = Math.sin(phase) * amt;
  const bob = Math.abs(Math.cos(phase)) * 0.03 * (amt > 0 ? 1 : 0);
  const M = (c: string, o = 0.82, e = 0.45) => (
    <meshStandardMaterial color={c} emissive={c} emissiveIntensity={e} roughness={0.8} transparent opacity={o * op} depthWrite={o * op > 0.6} />
  );
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={s}>
      <group position={[0, bob, 0]}>
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * 0.1, 0.62, 0]} rotation={[sd * sw, 0, 0]}>
            <mesh position={[0, -0.1, 0]}>
              <cylinderGeometry args={[0.105, 0.1, 0.2, 10]} />
              {M("#6e7484")}
            </mesh>
            <mesh position={[0, -0.33, 0]}>
              <cylinderGeometry args={[0.055, 0.05, 0.28, 8]} />
              {M("#c4d0ec")}
            </mesh>
            <mesh position={[0, -0.5, 0]}>
              <cylinderGeometry args={[0.062, 0.058, 0.12, 8]} />
              {M("#e6ecff")}
            </mesh>
            <mesh position={[0, -0.58, 0.05]}>
              <boxGeometry args={[0.12, 0.07, 0.24]} />
              {M("#1c2030", 0.9, 0.1)}
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.68, 0]}>
          <cylinderGeometry args={[0.2, 0.23, 0.2, 14]} />
          {M("#6e7484")}
        </mesh>
        <mesh position={[0, 0.96, 0]}>
          <capsuleGeometry args={[0.2, 0.3, 6, 14]} />
          {M("#34426e")}
        </mesh>
        {/* shirt front, tie, badge */}
        <mesh position={[0, 1.07, 0.17]} rotation={[-0.15, 0, 0]}>
          <planeGeometry args={[0.13, 0.22]} />
          {M("#e8eeff", 0.9, 0.6)}
        </mesh>
        <mesh position={[0, 1.02, 0.195]} rotation={[-0.15, 0, 0]}>
          <boxGeometry args={[0.045, 0.24, 0.01]} />
          {M("#8a1c22", 0.95, 0.3)}
        </mesh>
        <mesh position={[-0.1, 1.08, 0.19]}>
          <circleGeometry args={[0.03, 10]} />
          {M("#e0b040", 0.95, 0.5)}
        </mesh>
        {/* collar and the empty neck */}
        <mesh position={[0, 1.24, 0]}>
          <cylinderGeometry args={[0.1, 0.13, 0.08, 14, 1, true]} />
          <meshStandardMaterial color="#e8eeff" emissive="#e8eeff" emissiveIntensity={0.6} side={THREE.DoubleSide} transparent opacity={0.9 * op} />
        </mesh>
        <mesh position={[0, 1.255, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.095, 14]} />
          <meshBasicMaterial color="#0a0608" transparent opacity={0.95 * op} />
        </mesh>
        {[0, 1, 2].map((i) => {
          const ph = ((f * 0.02 + i / 3) % 1 + 1) % 1;
          return (
            <sprite key={i} position={[Math.sin(f / 20 + i * 2) * 0.05, 1.32 + ph * 0.5, 0]} scale={[0.3 + ph * 0.3, 0.3 + ph * 0.4, 1]}>
              <spriteMaterial map={softTexture()} color="#d6e4ff" transparent opacity={0.4 * (1 - ph) * op} depthWrite={false} />
            </sprite>
          );
        })}
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * 0.27, 1.13, 0]} rotation={[-sd * sw * 0.8, 0, sd * 0.08]}>
            <mesh position={[0, -0.2, 0]}>
              <capsuleGeometry args={[0.065, 0.28, 4, 8]} />
              {M("#34426e")}
            </mesh>
            <mesh position={[0, -0.42, 0]}>
              <sphereGeometry args={[0.07, 10, 8]} />
              {M("#c4d0ec")}
            </mesh>
          </group>
        ))}
        <sprite position={[0, 0.85, -0.05]} scale={[1.6, 2.3, 1]}>
          <spriteMaterial map={softTexture()} color="#9ab4ff" transparent opacity={0.22 * op} depthWrite={false} />
        </sprite>
      </group>
    </group>
  );
};

/** Lady in grey: translucent, floating, red eyes that light up. */
export const GreyLady: React.FC<{ position: V3; op: number; eyes: number; rotY?: number }> = ({ position, op, eyes, rotY = 0 }) => {
  const f = useCurrentFrame();
  const c = "#b8bccb";
  const m = (o: number) => <meshBasicMaterial color={c} transparent opacity={o * op} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />;
  return (
    <group position={[position[0], position[1] + 0.1 + Math.sin(f / 18) * 0.06, position[2]]} rotation={[0, rotY, 0]}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.55 + i * 0.32, 0]}>
          <cylinderGeometry args={[0.28 - i * 0.03, 0.62 - i * 0.12, 1.15 - i * 0.2, 18, 1, true]} />
          {m(0.12 + i * 0.07)}
        </mesh>
      ))}
      <mesh position={[0, 1.55, 0]}>
        <cylinderGeometry args={[0.17, 0.27, 0.6, 14]} />
        {m(0.3)}
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 0.25, 1.48, 0.03]} rotation={[0.12, 0, sd * 0.12]}>
          <cylinderGeometry args={[0.045, 0.06, 0.66, 8]} />
          {m(0.3)}
        </mesh>
      ))}
      <mesh position={[0, 2.05, 0]}>
        <sphereGeometry args={[0.19, 16, 12]} />
        {m(0.42)}
      </mesh>
      {/* long dark hair */}
      <mesh position={[0, 1.8, -0.08]}>
        <cylinderGeometry args={[0.2, 0.26, 0.75, 14, 1, true, Math.PI * 0.6, Math.PI * 1.8]} />
        <meshBasicMaterial color="#2a2c34" transparent opacity={0.65 * op} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 2.12, -0.02]} scale={[1.08, 0.75, 1.08]}>
        <sphereGeometry args={[0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshBasicMaterial color="#2a2c34" transparent opacity={0.7 * op} depthWrite={false} />
      </mesh>
      {[-1, 1].map((sd) => (
        <group key={sd} position={[sd * 0.065, 2.07, 0.17]}>
          <mesh>
            <sphereGeometry args={[0.026, 8, 6]} />
            <meshBasicMaterial color="#ff2020" toneMapped={false} transparent opacity={Math.min(1, eyes * 1.2)} />
          </mesh>
          <sprite scale={[0.28 * eyes + 0.01, 0.28 * eyes + 0.01, 1]}>
            <spriteMaterial map={softTexture()} color="#ff2a2a" transparent opacity={0.9 * eyes} depthWrite={false} toneMapped={false} />
          </sprite>
        </group>
      ))}
      <pointLight position={[0, 2.05, 0.4]} color="#ff3030" intensity={3 * eyes} distance={4} decay={1.5} />
      <sprite position={[0, 1.3, -0.1]} scale={[2.0, 3.2, 1]}>
        <spriteMaterial map={softTexture()} color="#c8ccd8" transparent opacity={0.2 * op} depthWrite={false} />
      </sprite>
    </group>
  );
};

/* ---------------- woodcutters' clearing ---------------- */
const WOOD: BeanLook = { body: "#5a4030", legs: "#2a2a2a", hat: "beanie", hatColor: "#7a2a1a", held: "stick", skin: "#b88462" };
const WOOD2: BeanLook = { body: "#3e4a3a", legs: "#3a3028", hat: "cap", hatColor: "#2a3a5a", backpack: "#6a4a2a", skin: "#a87452" };

const LogPile: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position} rotation={[0, 0.4, 0]}>
    {[
      [0, 0.16, 0],
      [0.34, 0.16, 0],
      [-0.34, 0.16, 0],
      [0.17, 0.45, 0],
      [-0.17, 0.45, 0],
      [0, 0.74, 0],
    ].map((pp, i) => (
      <mesh key={i} position={pp as V3} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 1.6, 9]} />
        <meshStandardMaterial color={i % 2 ? "#6a4a2e" : "#5a3e26"} roughness={1} />
      </mesh>
    ))}
    {/* chopping stump with an axe */}
    <group position={[1.2, 0, 0.5]}>
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.34, 0.5, 10]} />
        <meshStandardMaterial color="#5a3e26" roughness={1} />
      </mesh>
      <mesh position={[0, 0.505, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.3, 12]} />
        <meshStandardMaterial color="#b08a5a" />
      </mesh>
      <group position={[0.05, 0.55, 0]} rotation={[0, 0, -0.5]}>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.03, 0.035, 0.8, 6]} />
          <meshStandardMaterial color="#8a6a40" />
        </mesh>
        <mesh position={[0, -0.02, 0]}>
          <boxGeometry args={[0.26, 0.12, 0.04]} />
          <meshStandardMaterial color="#9aa0a8" metalness={0.7} roughness={0.35} />
        </mesh>
      </group>
    </group>
  </group>
);

/* ---------------- the forest road ---------------- */
const Forest: React.FC<{ f: number; fogFar?: number; red?: number; aerial?: boolean; lampFlick?: boolean; children?: React.ReactNode }> = ({ f, fogFar = 62, red = 0, aerial = false, lampFlick = false, children }) => {
  const fogC = new THREE.Color(aerial ? "#3a4858" : "#28323e").lerp(new THREE.Color("#3a0c0c"), red);
  const moon: V3 = aerial ? [-30, 38, -150] : [-45, 70, -150];
  return (
    <>
      <fog attach="fog" args={[fogC, aerial ? 25 : 5, aerial ? 210 : fogFar]} />
      <SkyDome top="#070a12" horizon={red > 0.5 ? "#4a1414" : "#33404e"} />
      <Stars count={500} opacity={aerial ? 0.8 : 0.5} />
      <Moon position={moon} size={34} />
      <NightLights moon={moon} strength={aerial ? 0.95 : 0.62} />
      {red > 0 && <ambientLight color="#ff2a1a" intensity={0.5 * red} />}
      {/* ground: uphill left, road, valley right */}
      <group position={[-2.6, 0, -40]} rotation={[0, 0, -Math.atan(TAN_L)]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-40, 0, 0]} receiveShadow>
          <planeGeometry args={[80, 220]} />
          <meshStandardMaterial color="#1a2216" roughness={1} />
        </mesh>
      </group>
      <group position={[2.8, -0.2, -40]} rotation={[0, 0, -Math.atan(TAN_R)]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[40, 0, 0]} receiveShadow>
          <planeGeometry args={[80, 220]} />
          <meshStandardMaterial color="#161d14" roughness={1} />
        </mesh>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.005, -40]} receiveShadow>
        <planeGeometry args={[5.6, 220]} />
        <meshStandardMaterial color="#2a2a2e" roughness={0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.7, 0.01, -40]}>
        <planeGeometry args={[0.35, 220]} />
        <meshStandardMaterial color="#3a3226" roughness={1} />
      </mesh>
      <Parapet />
      {TREES.map((q, i) => (q.k ? <Crypto key={i} position={[q.x, q.y - 0.1, q.z]} s={q.s} c={q.c} /> : <Deodar key={i} position={[q.x, q.y - 0.1, q.z]} s={q.s * 0.95} c={q.c} />))}
      <Lamp position={[-3.0, 0.08, -1]} f={f} flick={lampFlick} color={red > 0.5 ? "#ff3a2a" : "#ffb060"} />
      <Lamp position={[-3.0, 0.08, -21]} f={f} power={0.8} color={red > 0.5 ? "#ff3a2a" : "#ffb060"} />
      <Lamp position={[-3.0, 0.08, -42]} f={f} power={0.7} />
      {aerial && <Ridges />}
      {children}
      <FogBank f={f} op={aerial ? 0.1 : 0.15} color={red > 0.5 ? "#a05050" : "#9aa8c0"} />
      {aerial &&
        new Array(16).fill(0).map((_, i) => (
          <sprite key={i} position={[(rand(i, 71) - 0.5) * 120 + Math.sin(f / 60 + i) * 3, 6 + rand(i + 1, 71) * 7, -100 + rand(i + 2, 71) * 110]} scale={[40, 10, 1]}>
            <spriteMaterial map={softTexture()} color="#a8b6cc" transparent opacity={0.24} depthWrite={false} />
          </sprite>
        ))}
    </>
  );
};

/* ---------------- school (night / day) ---------------- */
const SCHOOL_TREES: Tr[] = (() => {
  const out: Tr[] = [];
  for (let i = 0; i < 46; i++) {
    const a = rand(i, 51) * Math.PI * 2;
    const r = 18 + rand(i + 1, 51) * 30;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r - 4;
    if (z > 4 && Math.abs(x) < 16) continue;
    out.push({ x, y: 0, z, s: 1 + rand(i + 2, 51) * 0.7, k: rand(i + 3, 51) > 0.5 ? 1 : 0, c: ["#1c3326", "#213a2a", "#24402e"][i % 3] });
  }
  return out;
})();

const STUDENT: BeanLook = { body: "#24305a", legs: "#6a6e78", skin: "#c99a74", hat: "hair", hatColor: "#1a1410" };

const SchoolSet: React.FC<{ f: number; day?: boolean; lit?: number }> = ({ f, day = false, lit = 0.3 }) => (
  <>
    {day ? (
      <>
        <fog attach="fog" args={["#c4d0da", 30, 170]} />
        <SkyDome top="#6a92c0" horizon="#dfe8ee" />
        <DayLights warm={false} sun={[40, 70, 50]} />
      </>
    ) : (
      <>
        <fog attach="fog" args={["#26303c", 8, 75]} />
        <SkyDome top="#070a12" horizon="#33404e" />
        <Stars count={500} opacity={0.5} />
        <Moon position={[50, 60, -120]} size={34} />
        <NightLights moon={[50, 60, -120]} strength={0.6} />
      </>
    )}
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[300, 300]} />
      <meshStandardMaterial color={day ? "#4a6a3a" : "#1a2216"} roughness={1} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 9]} receiveShadow>
      <planeGeometry args={[22, 8]} />
      <meshStandardMaterial color={day ? "#9a8a72" : "#33302c"} roughness={1} />
    </mesh>
    <ColonialSchool position={[0, 0, 0]} name="EST. 1879" lit={day ? 0 : lit} />
    {SCHOOL_TREES.map((q, i) => (q.k ? <Crypto key={i} position={[q.x, 0, q.z]} s={q.s} c={q.c} /> : <Deodar key={i} position={[q.x, 0, q.z]} s={q.s} c={q.c} />))}
    {!day && <Lamp position={[-9, 0, 9]} f={f} power={0.9} />}
    {!day && <FogBank f={f} op={0.13} zMin={-10} zMax={20} y={0.4} />}
    {day &&
      [
        [-3, 9.5, 0.6, 0],
        [-1.6, 10.6, 0.6, 9],
        [2.6, 8.8, -0.7, 20],
        [4.0, 10.2, -0.7, 31],
      ].map(([sx, sz, dir, ph], i) => (
        <Bean key={i} position={[sx + dir * ((f * 0.03) % 4), 0, sz]} rotY={dir > 0 ? Math.PI / 2 : -Math.PI / 2} scale={0.78} pose={walk((f + ph) * 0.22, 0.5)} look={{ ...STUDENT, body: i % 2 ? "#24305a" : "#2a3a6a", hatColor: i === 2 ? "#3a2418" : "#1a1410" }} />
      ))}
    {day && <Bean position={[5.6, 0, 7.6]} rotY={-0.5} scale={0.98} pose={{ ...BP.idle, la: [0.5, 0.3] }} look={{ body: "#5a5a5e", legs: "#2a2a30", skin: "#d2a07a", hat: "hair", hatColor: "#6a6a6a", glasses: true, held: "map" }} blink={f % 80 < 4} />}
  </>
);

/* ---------------- empty school corridor ---------------- */
const Corridor: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const stepStart = typeof p.x.stepsAt === "string" ? p.wf(p.x.stepsAt as string) : 10;
  const L = 34;
  const zc = 4 - L / 2;
  const STEPS = 14;
  return (
    <>
      <color attach="background" args={["#05070c"]} />
      <fog attach="fog" args={["#080b12", 3, 24]} />
      <ambientLight intensity={0.42} />
      <hemisphereLight args={["#6a7aaa", "#2a1e14", 0.95]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, zc]} receiveShadow>
        <planeGeometry args={[4.4, L]} />
        <meshStandardMaterial color="#4a3424" roughness={0.45} />
      </mesh>
      {[-1.1, 0, 1.1].map((px) => (
        <mesh key={px} rotation={[-Math.PI / 2, 0, 0]} position={[px, 0.003, zc]}>
          <planeGeometry args={[0.02, L]} />
          <meshBasicMaterial color="#2a1c12" />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.6, zc]}>
        <planeGeometry args={[4.4, L]} />
        <meshStandardMaterial color="#1c1c22" />
      </mesh>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh position={[sd * 2.2, 1.8, zc]} rotation={[0, -sd * Math.PI / 2, 0]}>
            <planeGeometry args={[L, 3.6]} />
            <meshStandardMaterial color="#6a6258" roughness={0.95} />
          </mesh>
          <mesh position={[sd * 2.19, 0.5, zc]} rotation={[0, -sd * Math.PI / 2, 0]}>
            <planeGeometry args={[L, 1.0]} />
            <meshStandardMaterial color="#3a2c22" roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* tall arched windows (left) with moonlight pools */}
      {new Array(8).fill(0).map((_, i) => {
        const z = 2 - i * 4;
        return (
          <group key={i}>
            <group position={[-2.17, 2.0, z]} rotation={[0, Math.PI / 2, 0]}>
              <mesh>
                <planeGeometry args={[1.3, 1.9]} />
                <meshBasicMaterial color="#7f9ad0" toneMapped={false} />
              </mesh>
              <mesh position={[0, 0.95, 0]}>
                <circleGeometry args={[0.65, 16, 0, Math.PI]} />
                <meshBasicMaterial color="#7f9ad0" toneMapped={false} />
              </mesh>
              <mesh position={[0, 0.2, 0.01]}>
                <planeGeometry args={[0.07, 2.6]} />
                <meshBasicMaterial color="#14161c" />
              </mesh>
              <mesh position={[0, 0.3, 0.01]}>
                <planeGeometry args={[1.3, 0.07]} />
                <meshBasicMaterial color="#14161c" />
              </mesh>
            </group>
            <mesh rotation={[-Math.PI / 2, 0, 0.35]} position={[-0.7, 0.006, z + 0.4]}>
              <planeGeometry args={[2.0, 1.2]} />
              <meshBasicMaterial color="#8aa6e0" transparent opacity={0.26} depthWrite={false} blending={THREE.AdditiveBlending} />
            </mesh>
            <pointLight position={[-1.2, 1.8, z]} color="#8aa6e0" intensity={5.5} distance={6} decay={1.5} />
          </group>
        );
      })}
      {/* classroom doors (right) */}
      {new Array(8).fill(0).map((_, i) => {
        const z = 0.5 - i * 4;
        const open = i === 2 ? 0.25 + 0.4 * Math.min(1, Math.max(0, (f - stepStart) / 60)) : 0;
        return (
          <group key={i} position={[2.17, 0, z]}>
            <mesh position={[0, 1.2, 0]}>
              <boxGeometry args={[0.05, 2.5, 1.3]} />
              <meshStandardMaterial color="#120c08" />
            </mesh>
            <group position={[-0.02, 0, 0.58]} rotation={[0, -open * 1.2, 0]}>
              <mesh position={[-0.02, 1.15, -0.56]} castShadow>
                <boxGeometry args={[0.06, 2.3, 1.12]} />
                <meshStandardMaterial color="#4a2e1a" roughness={0.7} />
              </mesh>
              <mesh position={[-0.07, 1.1, -0.98]}>
                <sphereGeometry args={[0.04, 8, 6]} />
                <meshStandardMaterial color="#c09a40" metalness={0.8} roughness={0.3} />
              </mesh>
            </group>
            <mesh position={[-0.04, 2.55, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[0.36, 0.18]} />
              <meshStandardMaterial color="#d8d0b8" />
            </mesh>
          </group>
        );
      })}
      {/* hanging lamps, all off, gently swinging */}
      {[-2, -10, -18].map((z, i) => (
        <group key={z} position={[0, 3.6, z]} rotation={[Math.sin(f / 22 + i) * 0.06, 0, Math.sin(f / 27 + i) * 0.05]}>
          <mesh position={[0, -0.4, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.8, 4]} />
            <meshBasicMaterial color="#111" />
          </mesh>
          <mesh position={[0, -0.85, 0]}>
            <coneGeometry args={[0.28, 0.22, 14, 1, true]} />
            <meshStandardMaterial color="#2a3a2a" side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.8, 4 - L]}>
        <planeGeometry args={[4.4, 3.6]} />
        <meshBasicMaterial color="#020203" />
      </mesh>
      {/* ghostly footprints walking towards the camera */}
      {new Array(STEPS).fill(0).map((_, k) => {
        const since = f - (stepStart + k * 5);
        if (since < 0) return null;
        const z = -10.5 + k * 0.78;
        const sd = k % 2 ? 1 : -1;
        const glow = Math.max(0, 1 - since / 14);
        return (
          <group key={k} position={[sd * 0.14 + 0.1, 0.008, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <mesh scale={[0.085, 0.16, 1]}>
              <circleGeometry args={[1, 14]} />
              <meshBasicMaterial color="#cfe0ff" transparent opacity={0.45 + 0.5 * glow} depthWrite={false} toneMapped={false} />
            </mesh>
            <mesh position={[0, -0.21, 0]} scale={[0.07, 0.08, 1]}>
              <circleGeometry args={[1, 12]} />
              <meshBasicMaterial color="#cfe0ff" transparent opacity={0.45 + 0.5 * glow} depthWrite={false} toneMapped={false} />
            </mesh>
            {glow > 0 && (
              <sprite position={[0, -0.05, 0.1]} scale={[0.8, 0.8, 1]}>
                <spriteMaterial map={softTexture()} color="#9ab8ff" transparent opacity={0.6 * glow} depthWrite={false} />
              </sprite>
            )}
          </group>
        );
      })}
      {/* a forgotten school bag */}
      <group position={[1.3, 0, -5]} rotation={[0, 0.5, 0]}>
        <mesh position={[0, 0.22, 0]} castShadow>
          <boxGeometry args={[0.42, 0.44, 0.18]} />
          <meshStandardMaterial color="#6a1c1c" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.48, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.08, 0.02, 6, 12, Math.PI]} />
          <meshStandardMaterial color="#3a1010" />
        </mesh>
      </group>
    </>
  );
};

/* ---------------- world dispatcher ---------------- */
const World: React.FC<WP> = (p) => {
  const { f, t, x, after, ramp } = p;
  const set = (x.set as string) ?? "road";
  if (set === "corridor") return <Corridor f={f} p={p} />;
  if (set === "school") return <SchoolSet f={f} lit={0.32 + 0.08 * Math.sin(f / 7)} />;
  if (set === "day") return <SchoolSet f={f} day />;
  if (set === "aerial") return <Forest f={f} aerial />;

  const flick = 0.86 + 0.14 * Math.sin(f / 3.1) * Math.sin(f / 1.7);
  let boy: React.ReactNode = null;
  if (x.boy === "hook") {
    boy = <GhostBoy position={[0.2, 0, lerp(-5.2, -1.6, t)]} phase={f * 0.19} op={flick} s={1.25} />;
  } else if (x.boy === "cross") {
    const tt = Math.min(1, t * 1.05);
    const bx = lerp(1.2, -3.8, tt);
    const bz = lerp(-4.2, -8.6, tt);
    const gone = after(x.vanishAt);
    const fade = gone ? Math.max(0, 1 - (f - p.wf(x.vanishAt as string)) / 10) : 1;
    boy = (
      <>
        <GhostBoy position={[bx, groundY(bx), bz]} rotY={Math.atan2(-5, -4.4)} phase={f * 0.19} op={flick * fade} s={1.3} />
        {gone && fade > 0 && (
          <sprite position={[bx, 1.0, bz]} scale={[3, 3.6, 1]}>
            <spriteMaterial map={softTexture()} color="#cfe0ff" transparent opacity={0.7 * fade} depthWrite={false} />
          </sprite>
        )}
      </>
    );
  } else if (x.boy === "pop") {
    const on = after(x.popAt);
    boy = on ? <GhostBoy position={[0.1, 0, 1.0]} amt={0} op={Math.min(1, ramp(x.popAt, 3)) * flick} s={1.2} /> : null;
  } else if (x.boy === "far") {
    boy = <GhostBoy position={[-0.6, 0, -11]} amt={0} op={0.8 * flick} s={1.25} />;
  }
  const shock = ramp(x.shockAt, 8);
  return (
    <Forest f={f} fogFar={(x.fogFar as number) ?? 62} red={x.red === true ? 1 : 0} lampFlick={x.flickLamp === true}>
      {boy}
      {x.wood === true && (
        <>
          <LogPile position={[-6.9, groundY(-6.9) + 0.02, -1.8]} />
          <Bean
            position={[-4.3, groundY(-4.3), 0.9]}
            rotY={lerp(-0.6, 2.75, shock)}
            pose={after(x.dekhaAt) ? BP.shock : { ...BP.idle, ra: [0.5, -0.2] }}
            look={{ ...WOOD, eyes: shock > 0.5 ? "wide" : "normal" }}
          />
          <Bean
            position={[-5.9, groundY(-5.9), -0.2]}
            rotY={lerp(0.3, 2.55, ramp(x.shockAt, 8, 6))}
            pose={after(x.dekhaAt, 4) ? { ...BP.point, ra: [1.5, -0.1] } : BP.idle}
            look={{ ...WOOD2, eyes: shock > 0.5 ? "wide" : "normal" }}
          />
        </>
      )}
      {x.lady === true && <GreyLady position={[-4.2, groundY(-4.2), -6]} rotY={0.45} op={0.6 + 0.3 * ramp(x.ladyAt, 20)} eyes={ramp(x.eyesAt, 6)} />}
    </Forest>
  );
};

const TL = timelineJson as Timeline;
const at = (id: string, sec: number) => {
  const s = TL.scenes.find((v) => v.id === id);
  return s ? Math.round((s.start + sec) * FPS) : -100;
};
const PURPLE = "#3a2a5a";
const SLATE = "#22324a";

export const SCENES = makeScenes(World, {
  hook: sh([0.8, 1.1, 5.4], [0.55, 1.15, 3.9], [0.1, 1.05, -2], [0.1, 1.0, -1], {
    entry: false,
    exp: 1.25,
    shake: 0.02,
    x: { boy: "hook", flickLamp: true },
    ov: [chip("DARJEELING KE PAAS", "darjeeling", { bg: SLATE, until: "kehte" }), chip("KEHTE HAIN...", "kehte", { bg: PURPLE, until: "bina" }), stamp("BINA SIR KA LADKA!", "bina", { size: 84 })],
  }),
  place: sh([14, 30, 26], [9, 24, 14], [-4, 4, -60], [-3, 4, -68], {
    exp: 1.45,
    x: { set: "aerial" },
    ov: [tag("KURSEONG, DARJEELING", "kurseong", { size: 50, until: "dow" }), stamp("DOW HILL", "dow", { size: 130, until: "oonche" }), chip("HAR WAQT DHUND", "dhund", { bg: SLATE })],
  }),
  school: sh([-14, 4.2, 35], [-10, 3.6, 28], [0, 5, 0], [0, 5.2, 0], {
    exp: 1.3,
    x: { set: "school" },
    ov: [date("1879", "SAN", "1879", { until: "boarding" }), stamp("BOARDING SCHOOL", "boarding", { size: 84 }), chip("ANGREZON KE ZAMANE KE", "angrezon", { y: 800, bg: "#5a3a1a" })],
  }),
  vacation: sh([0.45, 1.25, 4.4], [0.3, 1.15, 3.0], [0.1, 0.55, -8], [0.1, 0.5, -8], {
    exp: 1.5,
    shake: 0.012,
    x: { set: "corridor", stepsAt: "khaali" },
    ov: [chip("KEHTE HAIN...", "kehte", { bg: PURPLE, until: "chhuttiyon" }), chip("CHHUTTIYON MEIN, KHAALI SCHOOL", "chhuttiyon", { bg: SLATE, until: "kadmon" }), stamp("KADMON KI AAWAZ!", "kadmon", { size: 84 })],
  }),
  deathroad: sh([1.1, 1.6, 9.5], [0.9, 1.5, 7.5], [0, 1.0, -20], [0, 1.0, -20], {
    exp: 1.25,
    x: {},
    flash: "death",
    cut: { at: "death", p: [[1.6, 0.4, 3.2], [1.4, 0.45, 1.8]], l: [[-0.2, 0.9, -24], [-0.2, 1.0, -24]], x: { red: true, fogFar: 46 }, exp: 1.35 },
    ov: [tag("DOW HILL KI EK SADAK", "dow", { size: 50, until: "death" }), chip("LOG KEHTE HAIN...", "log", { bg: PURPLE, until: "death" }), stamp("DEATH ROAD!", "death", { size: 124, color: "#e02020" })],
  }),
  woodcutter: sh([-6.0, 3.0, 9.5], [-5.6, 2.8, 8.5], [-2.2, 0.9, -5.5], [-2.2, 0.9, -5.5], {
    exp: 1.3,
    x: { boy: "cross", wood: true, shockAt: "sir", dekhaAt: "dekha", vanishAt: "gayab" },
    cut: { at: "jo", p: [[0.6, 1.25, -1.6], [0.3, 1.25, -2.4]], l: [[-3.0, 0.9, -8], [-3.2, 0.9, -8.2]] },
    ov: [chip("KISSA HAI...", "kissa", { bg: PURPLE, until: "lakadhaaron" }), tag("LAKADHAARE", "lakadhaaron", { size: 56, until: "sir" }), stamp("BINA SIR KA!", "sir", { size: 104, until: "jo" }), stamp("GAYAB!", "gayab", { size: 140 })],
  }),
  lady: sh([0.8, 1.7, 3.6], [0.2, 1.75, 1.6], [-4.2, 1.9, -6], [-4.2, 2.0, -6], {
    exp: 1.3,
    x: { lady: true, ladyAt: "kuch", eyesAt: "laal" },
    ov: [chip("KUCH LOG KEHTE HAIN", "kuch", { bg: PURPLE, until: "laal" }), stamp("LAAL AANKHEIN!", "laal", { size: 96, color: "#ff3030", until: "grey" }), tag("THE GREY LADY", "grey", { size: 60 })],
  }),
  truth: sh([12, 4, 36], [9, 3.5, 30], [0, 4.2, 0], [0, 4.2, 0], {
    exp: 1.05,
    x: { set: "day" },
    ov: [stamp("SACH?", "sach", { size: 130, until: "koi" }), chip("KOI SABOOT NAHI", "koi", { bg: "#1a5a2a", until: "school" }), tag("SCHOOL KA KEHNA:", "school", { size: 50, until: "maut" }), chip("CAMPUS MEIN KOI MAUT NAHI", "maut", { bg: "#1a6a3a" })],
  }),
  twist: sh([0.2, 1.3, 9.0], [0.1, 1.25, 6.2], [0, 1.1, -6], [0, 1.15, -4], {
    exp: 1.25,
    shake: 0.015,
    x: { boy: "pop", popAt: "nahi", fogFar: 30 },
    flash: "nahi",
    ov: [chip("TO YE KAHANIYAN KAHAN SE?", "kahaniyan", { bg: SLATE, until: "shayad" }), chip("SHAYAD DHUND SE...", "shayad", { bg: PURPLE, until: "nahi" }), stamp("YA SHAYAD NAHI!", "nahi", { size: 96 })],
  }),
  cta: sh([1.4, 1.35, 6], [1.1, 1.3, 4.2], [-0.4, 1.1, -14], [-0.4, 1.1, -14], { exp: 1.2, x: { boy: "far" }, ov: [cta("HAAN!", "KABHI NAHI")] }),
});

const short = makeShort({
  timeline: TL,
  scenes: SCENES,
  audio: "dow-hill/mix.m4a",
  line1: "DOW HILL",
  line2: "DEATH ROAD",
  nudge: "school",
  fx: <HauntFX flashes={[at("hook", 3.35), at("woodcutter", 3.65), at("twist", 3.6)]} tint="#0a1020" strength={0.9} />,
});
export const DowHillEp = short.Ep;
export const dowHillFrames = short.total;
