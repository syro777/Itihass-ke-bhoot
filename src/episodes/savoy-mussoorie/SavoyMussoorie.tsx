/* Savoy Hotel, Mussoorie: the 1911 poisoning of Lady Garnet Orme (haunting style, HauntFX).
 * Original low-poly builds; the ghost, the doctor story and the Agatha Christie link are framed as
 * legends ("kehte hain", "kissa hai", "kaha jata hai"). No real hotel branding is shown. */
import React from "react";
import * as THREE from "three";
import { BP, Bean, BeanLook } from "../../components/three/Bean";
import { HauntFX } from "../../components/three/Haunt";
import { Candle, Room } from "../../components/three/Mystery3D";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { rand, SkyDome, softTexture, Stars, textTexture } from "../../components/three/World";
import { FPS, lerp, Timeline } from "../../lib/util";
import timelineJson from "../../data/savoy-mussoorie.timeline.json";
import { Deodar, Moon, NightLights } from "../bhootiya-5/Worlds";
import { GreyLady } from "../dow-hill/DowHill";

const PLASTER = "#d8d0c0";
const TIMBER = "#2e2420";
const ROOF = "#5a2a2a";

const LADY: BeanLook = { body: "#7a5a9a", legs: "#7a5a9a", hat: "hair", hatColor: "#4a3426", skin: "#f0d6c0", coat: true };
const EVA: BeanLook = { body: "#2a3a5a", legs: "#2a3a5a", hat: "hair", hatColor: "#6a4a2a", skin: "#f2d8c4", coat: true };
const JUDGE: BeanLook = { body: "#8a1414", legs: "#1a1a20", hat: "hair", hatColor: "#ececec", skin: "#f0c8a8", coat: true };
const LAWYER: BeanLook = { body: "#141418", legs: "#141418", hat: "hair", hatColor: "#3a2a1a", skin: "#e8c0a0", coat: true };
const DOC: BeanLook = { body: "#3a3a42", legs: "#2a2a30", hat: "hair", hatColor: "#8a8a8a", skin: "#ecc8a8", beard: "#6a6a6a", glasses: true, coat: true };
const WRITER: BeanLook = { body: "#3a5a3a", legs: "#5a4a3a", hat: "hair", hatColor: "#5a3a22", skin: "#f4dcc8", coat: true };

const Box: React.FC<{ p: V3; s: V3; c?: string; r?: V3; e?: string; ei?: number }> = ({ p, s, c = PLASTER, r = [0, 0, 0], e, ei = 0 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.9} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);

const lazyTex = (mk: () => THREE.Texture) => {
  let t: THREE.Texture | undefined;
  return () => t ?? (t = mk());
};
const POISON_TEX = lazyTex(() => textTexture([{ text: "POISON", size: 120, color: "#b81c1c" }, { text: "NOT TO BE TAKEN", size: 54, color: "#3a2a1a" }], 512, 320, "#efe4c8"));
const BOOK_TEX = lazyTex(() => textTexture([{ text: "1920", size: 150, color: "#e8c860" }], 512, 720, "#1c3a2a"));
const SIL_TEX = lazyTex(() => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 384;
  const g = c.getContext("2d")!;
  g.fillStyle = "#cfe0ff";
  g.fillRect(0, 0, 256, 384);
  g.fillStyle = "#0a0c14";
  g.beginPath();
  g.arc(128, 120, 34, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(80, 384);
  g.quadraticCurveTo(84, 190, 128, 160);
  g.quadraticCurveTo(172, 190, 176, 384);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
});

/* ---------------- the hotel ---------------- */
const Gable: React.FC<{ x: number; s?: number }> = ({ x, s = 3.4 }) => (
  <group position={[x, 7, 4.15]}>
    <Box p={[0, 0, -0.05]} s={[s + 0.35, s + 0.35, 0.4]} r={[0, 0, Math.PI / 4]} c={TIMBER} />
    <Box p={[0, 0, 0.05]} s={[s, s, 0.4]} r={[0, 0, Math.PI / 4]} c={PLASTER} />
    <Box p={[0, 0.6, 0.27]} s={[0.12, 1.4, 0.04]} c={TIMBER} />
    <Box p={[0, 0.25, 0.27]} s={[2.4, 0.1, 0.04]} c={TIMBER} />
  </group>
);

const WIN_X = new Array(9).fill(0).map((_, i) => -9.6 + i * 2.4);

const Hotel: React.FC<{ f: number; ghost?: number; lit?: number }> = ({ f, ghost = 0, lit = 1 }) => (
  <group>
    <Box p={[0, 3.5, 0]} s={[24, 7, 8]} />
    <mesh position={[0, 8.6, 0]} rotation={[0, Math.PI / 4, 0]} scale={[25 / (6 * Math.SQRT2), 1, 9 / (6 * Math.SQRT2)]} castShadow>
      <coneGeometry args={[6, 3.4, 4]} />
      <meshStandardMaterial color={ROOF} roughness={0.8} />
    </mesh>
    {[-7, 0, 7].map((x) => (
      <Gable key={x} x={x} />
    ))}
    {/* half-timbering on the upper floor */}
    {new Array(21).fill(0).map((_, i) => (
      <Box key={i} p={[-12 + i * 1.2, 5.3, 4.02]} s={[0.12, 3.4, 0.05]} c={TIMBER} />
    ))}
    {[3.6, 7.0].map((y) => (
      <Box key={y} p={[0, y, 4.03]} s={[24, 0.16, 0.06]} c={TIMBER} />
    ))}
    {/* windows */}
    {[1.6, 5.2].map((y, row) =>
      WIN_X.map((x, i) => {
        const isGhost = row === 1 && i === 5;
        const on = rand(i + row * 17, 3) > 0.35;
        const flick = rand(Math.floor(f / 4) + i * 7, 9) < 0.08 ? 0.3 : 1;
        return (
          <group key={`${row}${i}`} position={[x, y, 4.06]}>
            <mesh>
              <planeGeometry args={[1.0, 1.5]} />
              {isGhost && ghost > 0 ? (
                <meshBasicMaterial map={SIL_TEX()} color={new THREE.Color("#ffffff").multiplyScalar(0.35 + 0.65 * ghost)} toneMapped={false} />
              ) : (
                <meshStandardMaterial color="#1a1a22" emissive="#ffc070" emissiveIntensity={on ? 0.9 * lit * flick : 0.05} />
              )}
            </mesh>
            <Box p={[0, 0, 0.02]} s={[0.07, 1.5, 0.03]} c={TIMBER} />
            <Box p={[0, 0.2, 0.02]} s={[1.0, 0.07, 0.03]} c={TIMBER} />
            <Box p={[0, -0.82, 0.05]} s={[1.25, 0.1, 0.16]} c={TIMBER} />
            {isGhost && ghost > 0 && (
              <sprite position={[0, 0, 0.3]} scale={[3, 3.4, 1]}>
                <spriteMaterial map={softTexture()} color="#bcd0ff" transparent opacity={0.45 * ghost} depthWrite={false} toneMapped={false} />
              </sprite>
            )}
          </group>
        );
      }),
    )}
    {/* verandah */}
    <Box p={[0, 3.15, 5.0]} s={[24.4, 0.16, 2.2]} r={[0.12, 0, 0]} c="#3a4a3e" />
    {new Array(11).fill(0).map((_, i) => (
      <Box key={i} p={[-12 + i * 2.4, 1.5, 6.0]} s={[0.18, 3.0, 0.18]} c="#e8e4d8" />
    ))}
    <Box p={[0, 0.9, 6.0]} s={[24, 0.1, 0.1]} c="#e8e4d8" />
    {/* corner tower */}
    <group position={[13.6, 0, 1]}>
      <Box p={[0, 5, 0]} s={[3.4, 10, 3.4]} />
      <Box p={[0, 7.5, 1.71]} s={[1.0, 1.4, 0.04]} c="#1a1a22" e="#ffc070" ei={0.7 * lit} />
      <mesh position={[0, 12.2, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.7, 4.4, 4]} />
        <meshStandardMaterial color={ROOF} roughness={0.8} />
      </mesh>
      <mesh position={[0, 14.8, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 1.0, 6]} />
        <meshStandardMaterial color="#222" />
      </mesh>
    </group>
    {[-8, 3, 9].map((x) => (
      <Box key={x} p={[x, 10.2, -1.5]} s={[0.9, 2.6, 0.9]} c="#6a5a50" />
    ))}
  </group>
);

const GasLamp: React.FC<{ p: V3; f: number }> = ({ p, f }) => {
  const k = 0.85 + 0.15 * Math.sin(f / 3 + p[0]) * Math.sin(f / 1.7);
  return (
    <group position={p}>
      <Box p={[0, 1.4, 0]} s={[0.1, 2.8, 0.1]} c="#1a1a1c" />
      <mesh position={[0, 3.0, 0]}>
        <boxGeometry args={[0.32, 0.42, 0.32]} />
        <meshBasicMaterial color="#ffd08a" toneMapped={false} />
      </mesh>
      <sprite position={[0, 3.0, 0]} scale={[2.2 * k, 2.2 * k, 1]}>
        <spriteMaterial map={softTexture()} color="#ffb060" transparent opacity={0.5} depthWrite={false} toneMapped={false} />
      </sprite>
      <pointLight position={[0, 2.9, 0.3]} color="#ffb060" intensity={10 * k} distance={12} decay={1.5} />
    </group>
  );
};

const TREES: { x: number; z: number; s: number }[] = (() => {
  const out: { x: number; z: number; s: number }[] = [];
  for (let i = 0; i < 70; i++) {
    const x = (rand(i, 5) - 0.5) * 90;
    const z = -40 + rand(i + 1, 5) * 70;
    if (Math.abs(x) < 17 && z > -8 && z < 22) continue;
    out.push({ x, z, s: 1.4 + rand(i + 2, 5) * 1.2 });
  }
  return out;
})();

const Exterior: React.FC<{ f: number; ghost?: number; fog?: number }> = ({ f, ghost = 0, fog = 1 }) => (
  <>
    <fog attach="fog" args={["#1e2632", 12, 110 / fog]} />
    <SkyDome top="#05070e" horizon="#2a3444" />
    <Stars count={600} opacity={0.6} />
    <Moon position={[-40, 55, -120]} size={36} />
    <NightLights moon={[-40, 55, -120]} strength={0.6} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[300, 300]} />
      <meshStandardMaterial color="#1a2216" roughness={1} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 11]} receiveShadow>
      <planeGeometry args={[30, 8]} />
      <meshStandardMaterial color="#3a342c" roughness={1} />
    </mesh>
    {/* the Himalaya beyond */}
    {[
      [-60, -150, 55, 70],
      [10, -170, 75, 85],
      [80, -160, 60, 70],
    ].map(([x, z, h, r], i) => (
      <group key={i}>
        <mesh position={[x, h / 2 - 8, z]}>
          <coneGeometry args={[r, h, 7]} />
          <meshStandardMaterial color="#1a2030" flatShading />
        </mesh>
        <mesh position={[x, h - 8 - h * 0.12, z]}>
          <coneGeometry args={[r * 0.25, h * 0.25, 7]} />
          <meshStandardMaterial color="#9aa8c4" flatShading />
        </mesh>
      </group>
    ))}
    <Hotel f={f} ghost={ghost} />
    {TREES.map((q, i) => (
      <Deodar key={i} position={[q.x, 0, q.z]} s={q.s} c={i % 2 ? "#1f3a2c" : "#24402e"} />
    ))}
    <GasLamp p={[-6, 0, 8.4]} f={f} />
    <GasLamp p={[6, 0, 8.4]} f={f + 20} />
    {new Array(18).fill(0).map((_, i) => (
      <sprite key={i} position={[(rand(i, 81) - 0.5) * 60 + Math.sin(f / 70 + i) * 2, 0.6 + rand(i + 1, 81) * 1.5, (rand(i + 2, 81) - 0.5) * 50]} scale={[12, 3, 1]}>
        <spriteMaterial map={softTexture()} color="#8a98b0" transparent opacity={0.14 * fog} depthWrite={false} />
      </sprite>
    ))}
  </>
);

/* ---------------- hotel corridor ---------------- */
const Sconce: React.FC<{ p: V3; side: number; f: number; k: number }> = ({ p, side, f, k }) => {
  const fl = Math.max(0.15, k * (0.85 + 0.15 * Math.sin(f / 2.7 + p[2])));
  return (
    <group position={p}>
      <Box p={[0, 0, 0]} s={[0.06, 0.3, 0.12]} c="#b08a40" />
      <mesh position={[side * -0.16, 0.12, 0]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshBasicMaterial color="#ffd08a" toneMapped={false} transparent opacity={0.3 + 0.7 * fl} />
      </mesh>
      <sprite position={[side * -0.2, 0.12, 0]} scale={[1.2 * fl, 1.2 * fl, 1]}>
        <spriteMaterial map={softTexture()} color="#ffb060" transparent opacity={0.6 * fl} depthWrite={false} toneMapped={false} />
      </sprite>
      <pointLight position={[side * -0.5, 0.1, 0]} color="#ffb060" intensity={4.5 * fl} distance={5} decay={1.6} />
    </group>
  );
};

const Corridor: React.FC<{ f: number; ghostZ?: number; ghostOp?: number; spooky?: number }> = ({ f, ghostZ, ghostOp = 0, spooky = 0 }) => {
  const L = 32;
  const zc = 4 - L / 2;
  return (
    <>
      <color attach="background" args={["#050407"]} />
      <fog attach="fog" args={["#0a0808", 4, 26]} />
      <ambientLight intensity={0.25} />
      <hemisphereLight args={["#6a5a5a", "#1a100a", 0.5]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, zc]} receiveShadow>
        <planeGeometry args={[3.6, L]} />
        <meshStandardMaterial color="#3a2418" roughness={0.6} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, zc]} receiveShadow>
        <planeGeometry args={[1.8, L]} />
        <meshStandardMaterial color="#6a1414" roughness={0.9} />
      </mesh>
      {[-0.92, 0.92].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.007, zc]}>
          <planeGeometry args={[0.06, L]} />
          <meshStandardMaterial color="#b08a40" />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.6, zc]}>
        <planeGeometry args={[3.6, L]} />
        <meshStandardMaterial color="#1a1414" />
      </mesh>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh position={[sd * 1.8, 1.8, zc]} rotation={[0, -sd * Math.PI / 2, 0]}>
            <planeGeometry args={[L, 3.6]} />
            <meshStandardMaterial color="#4a2a2e" roughness={0.95} />
          </mesh>
          <mesh position={[sd * 1.79, 0.55, zc]} rotation={[0, -sd * Math.PI / 2, 0]}>
            <planeGeometry args={[L, 1.1]} />
            <meshStandardMaterial color="#2e1c12" roughness={0.7} />
          </mesh>
          {new Array(8).fill(0).map((_, i) => {
            const z = 1.5 - i * 4 + (sd > 0 ? 2 : 0);
            return (
              <group key={i}>
                <group position={[sd * 1.77, 0, z]}>
                  <Box p={[0, 1.15, 0]} s={[0.06, 2.3, 1.0]} c="#3a2214" />
                  <Box p={[-sd * 0.04, 1.1, 0.35]} s={[0.04, 0.08, 0.08]} c="#c09a40" />
                  <Box p={[-sd * 0.04, 1.95, 0]} s={[0.03, 0.14, 0.28]} c="#c09a40" />
                </group>
                <Sconce p={[sd * 1.76, 2.2, z - 2]} side={sd} f={f + i * 13} k={spooky > 0 && rand(Math.floor(f / 3) + i, 41) < 0.3 * spooky ? 0.2 : 1} />
              </group>
            );
          })}
        </group>
      ))}
      <group position={[0, 1.9, 4 - L + 0.05]}>
        <mesh>
          <planeGeometry args={[1.2, 1.9]} />
          <meshBasicMaterial color="#6a80c0" toneMapped={false} />
        </mesh>
        <Box p={[0, 0, 0.02]} s={[0.06, 1.9, 0.03]} c="#0a0a10" />
      </group>
      {ghostZ !== undefined && ghostOp > 0 && (
        <>
          <GreyLady position={[0, 0, ghostZ]} op={ghostOp} eyes={0} />
          <group position={[0.32, 1.45, ghostZ + 0.35]}>
            <sprite scale={[0.6, 0.6, 1]}>
              <spriteMaterial map={softTexture()} color="#ffd08a" transparent opacity={0.9 * ghostOp} depthWrite={false} toneMapped={false} />
            </sprite>
            <pointLight color="#ffc070" intensity={4 * ghostOp} distance={5} decay={1.6} />
          </group>
        </>
      )}
    </>
  );
};

/* ---------------- 1911 hotel room ---------------- */
const FourPoster: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 0.35, 0]} s={[2.1, 0.3, 3.4]} c="#3a2214" />
    <Box p={[0, 0.6, 0]} s={[1.95, 0.25, 3.3]} c="#efe8dc" />
    <Box p={[0, 0.82, -1.35]} s={[1.3, 0.2, 0.45]} c="#ffffff" />
    {[-1, 1].map((sx) =>
      [-1, 1].map((sz) => <Box key={`${sx}${sz}`} p={[sx * 1.0, 1.25, sz * 1.65]} s={[0.1, 2.5, 0.1]} c="#3a2214" />),
    )}
    <Box p={[0, 1.15, -1.68]} s={[2.0, 1.1, 0.08]} c="#3a2214" />
  </group>
);

const Bottle: React.FC<{ p: V3; glow?: number; s?: number }> = ({ p, glow = 0, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.16, 0]}>
      <cylinderGeometry args={[0.075, 0.08, 0.32, 14]} />
      <meshStandardMaterial color="#1e3a8a" roughness={0.15} metalness={0.2} transparent opacity={0.88} emissive="#40ff70" emissiveIntensity={glow * 0.6} />
    </mesh>
    <mesh position={[0, 0.36, 0]}>
      <cylinderGeometry args={[0.03, 0.06, 0.1, 10]} />
      <meshStandardMaterial color="#1e3a8a" roughness={0.15} />
    </mesh>
    <mesh position={[0, 0.43, 0]}>
      <cylinderGeometry args={[0.032, 0.03, 0.06, 8]} />
      <meshStandardMaterial color="#9a7a4a" />
    </mesh>
    <mesh position={[0, 0.16, 0.081]}>
      <planeGeometry args={[0.13, 0.08]} />
      <meshBasicMaterial map={POISON_TEX()} />
    </mesh>
    {glow > 0 && (
      <sprite position={[0, 0.2, 0]} scale={[0.9 * glow, 0.9 * glow, 1]}>
        <spriteMaterial map={softTexture()} color="#40ff70" transparent opacity={0.55 * glow} depthWrite={false} toneMapped={false} />
      </sprite>
    )}
  </group>
);

const OrmeRoom: React.FC<{ f: number; eva?: boolean; glow?: number; lens?: number }> = ({ f, eva = false, glow = 0, lens = 0 }) => (
  <>
    <color attach="background" args={["#060608"]} />
    <ambientLight intensity={0.3} />
    <hemisphereLight args={["#7a86b0", "#2a1a10", 0.55]} />
    <directionalLight position={[6, 5, 1]} color="#9ab0ff" intensity={0.8} castShadow />
    <Room wall="#5a4a3e" floor="#3a281a" w={8} d={7} h={4.2} windowGlow={1} />
    <FourPoster p={[-1.2, 0, -1.6]} />
    {/* Lady Orme, lying still */}
    <group position={[-1.2, 1.05, -1.25]} rotation={[-Math.PI / 2, 0, 0]}>
      <Bean position={[0, 0, 0]} pose={{ ...BP.idle, la: [0.1, 0.05], ra: [0.1, -0.05] }} look={LADY} blink />
    </group>
    {/* bedside table */}
    <group position={[0.35, 0, -2.6]}>
      <Box p={[0, 0.4, 0]} s={[0.7, 0.8, 0.6]} c="#4a2a16" />
      <Bottle p={[-0.12, 0.8, 0.05]} glow={glow} />
      <mesh position={[0.18, 0.88, 0.05]}>
        <cylinderGeometry args={[0.06, 0.05, 0.16, 12]} />
        <meshStandardMaterial color="#dfe8ee" transparent opacity={0.5} roughness={0.1} />
      </mesh>
      <Candle position={[0.2, 0.8, -0.18]} h={0.3} light={0.7} />
    </group>
    {lens > 0 && (
      <group position={[0.15, 1.05 + Math.sin(f / 9) * 0.02, -2.1]} rotation={[0.2, -0.3, 0]} scale={lens}>
        <mesh>
          <torusGeometry args={[0.16, 0.02, 8, 24]} />
          <meshStandardMaterial color="#c09a40" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh>
          <circleGeometry args={[0.15, 20]} />
          <meshStandardMaterial color="#cfe8ff" transparent opacity={0.25} />
        </mesh>
        <mesh position={[0.14, -0.2, 0]} rotation={[0, 0, 0.6]}>
          <cylinderGeometry args={[0.02, 0.025, 0.25, 8]} />
          <meshStandardMaterial color="#3a2214" />
        </mesh>
      </group>
    )}
    {eva && <Bean position={[1.3, 0, -0.3]} rotY={-2.06} pose={BP.cover} look={{ ...EVA, eyes: "wide" }} />}
  </>
);

/* ---------------- court, 1912 ---------------- */
const Court: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const bari = p.ramp(p.x.bariAt, 8);
  const gavel = p.after(p.x.bariAt) ? Math.max(0, 1 - (f - p.wf(p.x.bariAt as string)) / 6) : 0;
  return (
    <>
      <color attach="background" args={["#0c0806"]} />
      <ambientLight intensity={0.45} />
      <hemisphereLight args={["#ffe2b8", "#2a1a10", 0.7]} />
      <directionalLight position={[3, 7, 5]} color="#ffd8a0" intensity={1.4} castShadow />
      <Room wall="#4a3020" floor="#2a1c12" w={12} d={8} h={5.5} />
      <Box p={[0, 0.7, -2.4]} s={[4.2, 1.4, 1.2]} c="#3a2214" />
      <Box p={[0, 1.42, -2.4]} s={[4.4, 0.08, 1.3]} c="#5a3a22" />
      <Bean position={[0, 0.85, -3.2]} scale={1.05} pose={{ ...BP.sit, ra: [1.2 + gavel * 0.8, -0.2] }} look={JUDGE} blink={f % 70 < 4} />
      <group position={[0.75, 1.5, -2.2]} rotation={[0, 0, -0.6 + gavel * 0.9]}>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.025, 0.025, 0.35, 6]} />
          <meshStandardMaterial color="#5a3418" />
        </mesh>
        <mesh position={[0, 0.33, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.06, 0.2, 10]} />
          <meshStandardMaterial color="#5a3418" />
        </mesh>
      </group>
      {/* the dock */}
      <group position={[-1.5, 0, 0.6]}>
        <Box p={[0, 0.5, 0.75]} s={[1.6, 1.0, 0.08]} c="#3a2214" />
        {[-0.8, 0.8].map((x) => (
          <Box key={x} p={[x, 0.5, 0]} s={[0.08, 1.0, 1.5]} c="#3a2214" />
        ))}
        <Bean position={[0, 0, 0]} rotY={0.5} pose={bari > 0.5 ? { ...BP.cheer, head: [0, -0.2] } : { ...BP.idle, head: [0, 0.2] }} look={{ ...EVA, eyes: bari > 0.5 ? "wide" : "normal" }} blink={f % 60 < 4} />
      </group>
      {[1.2, 2.0].map((x, i) => (
        <Bean key={x} position={[x, 0, 1.2 + i * 0.2]} rotY={-0.4 - i * 0.2} pose={i === 0 ? { ...BP.point, ra: [1.3, -0.2] } : BP.idle} look={LAWYER} blink={(f + i * 20) % 70 < 4} />
      ))}
      {/* punkah fan */}
      <group position={[0, 4.6, -0.2]} rotation={[Math.sin(f / 14) * 0.25, 0, 0]}>
        <Box p={[0, -0.6, 0]} s={[3.2, 0.7, 0.05]} c="#e8dcc0" />
        <Box p={[0, -0.25, 0]} s={[3.3, 0.06, 0.08]} c="#5a3418" />
      </group>
    </>
  );
};

/* ---------------- the doctor's study ---------------- */
const Study: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const slump = p.ramp(p.x.slumpAt, 14);
  const outAt = typeof p.x.slumpAt === "string" ? p.wf(p.x.slumpAt) + 10 : 99999;
  return (
    <>
      <color attach="background" args={["#050406"]} />
      <ambientLight intensity={0.22} />
      <hemisphereLight args={["#6a7090", "#1a100a", 0.45]} />
      <Room wall="#3a3030" floor="#2a1e16" w={7} d={6} h={4} windowGlow={0.7} />
      <Box p={[0, 0.85, -0.6]} s={[2.4, 0.1, 1.2]} c="#4a2a16" />
      {[-1.1, 1.1].map((x) => (
        <Box key={x} p={[x, 0.42, -0.6]} s={[0.1, 0.85, 1.1]} c="#3a2214" />
      ))}
      <Candle position={[0.85, 0.9, -0.9]} h={0.35} outAt={outAt} light={1.2} />
      <Bottle p={[-0.7, 0.9, -0.75]} glow={slump * 0.8} s={0.9} />
      <mesh position={[-0.35, 0.95 - slump * 0.05, -0.45]} rotation={[0, 0, slump * 1.5]}>
        <cylinderGeometry args={[0.06, 0.05, 0.16, 12]} />
        <meshStandardMaterial color="#dfe8ee" transparent opacity={0.55} roughness={0.1} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.1 + i * 0.05, 0.91 + i * 0.002, -0.5 + i * 0.03]} rotation={[-Math.PI / 2, 0, 0.1 * i]}>
          <planeGeometry args={[0.5, 0.65]} />
          <meshStandardMaterial color="#efe6cf" />
        </mesh>
      ))}
      <Box p={[0, 0.45, -1.55]} s={[0.7, 0.08, 0.6]} c="#3a2214" />
      <Bean position={[0, 0.05, -1.55]} pose={{ ...BP.sit, lean: 0.1 + slump * 0.45, head: [0, 0.2 + slump * 0.35], la: [0.9 - slump * 0.3, 0.3], ra: [1.1 - slump * 0.4, -0.3] }} look={{ ...DOC, eyes: slump > 0.5 ? "closed" : "normal" }} blink={f % 70 < 4} />
    </>
  );
};

/* ---------------- the writer ---------------- */
const Writer: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const book = p.ramp(p.x.bookAt, 10);
  const typing = Math.sin(f * 1.3) > 0;
  return (
    <>
      <color attach="background" args={["#0c0806"]} />
      <ambientLight intensity={0.4} />
      <hemisphereLight args={["#ffe2b8", "#2a1a10", 0.6]} />
      <Room wall="#5a4a3a" floor="#3a281a" w={7} d={6} h={4} windowGlow={0.5} />
      <Box p={[0, 0.85, -0.6]} s={[2.4, 0.1, 1.2]} c="#4a2a16" />
      {[-1.1, 1.1].map((x) => (
        <Box key={x} p={[x, 0.42, -0.6]} s={[0.1, 0.85, 1.1]} c="#3a2214" />
      ))}
      {/* typewriter */}
      <group position={[0, 0.9, -0.65]} rotation={[0, Math.PI, 0]}>
        <Box p={[0, 0.1, 0]} s={[0.7, 0.2, 0.5]} c="#16161a" />
        <Box p={[0, 0.25, -0.18]} s={[0.8, 0.12, 0.14]} c="#202024" />
        {[0, 1, 2].map((r) =>
          new Array(8).fill(0).map((_, k) => (
            <mesh key={`${r}${k}`} position={[-0.25 + k * 0.07 + r * 0.02, 0.22 - r * 0.02 - (typing && (k + r) % 5 === Math.floor(f / 2) % 5 ? 0.01 : 0), 0.12 + r * 0.06]}>
              <cylinderGeometry args={[0.022, 0.022, 0.02, 8]} />
              <meshStandardMaterial color="#e8e4d8" />
            </mesh>
          )),
        )}
        <mesh position={[0, 0.45, -0.2]} rotation={[-0.2, 0, 0]}>
          <planeGeometry args={[0.42, 0.5]} />
          <meshStandardMaterial color="#f4efe4" side={THREE.DoubleSide} />
        </mesh>
      </group>
      <Box p={[0.85, 0.95, -0.5]} s={[0.4, 0.1 + 0.02 * Math.floor(f / 20) % 6, 0.5]} c="#f4efe4" />
      <Bottle p={[-0.95, 0.9, -0.8]} s={0.8} glow={0.3} />
      <Candle position={[-0.75, 0.9, -1.0]} h={0.3} light={0.8} />
      <Box p={[0, 0.45, -1.55]} s={[0.7, 0.08, 0.6]} c="#3a2214" />
      <Bean position={[0, 0.05, -1.55]} pose={{ ...BP.sit, la: [1.25, 0.25], ra: [1.25, -0.25], lean: 0.12, head: [0, 0.25] }} look={WRITER} blink={f % 70 < 4} />
      {book > 0 && (
        <group position={[0.55, 1.75 + (1 - book) * 0.6, -0.5]} rotation={[0, Math.sin(f / 25) * 0.25, 0]} scale={book}>
          <Box p={[0, 0, 0]} s={[0.6, 0.85, 0.1]} c="#1c3a2a" />
          <mesh position={[0, 0, 0.052]}>
            <planeGeometry args={[0.56, 0.8]} />
            <meshBasicMaterial map={BOOK_TEX()} toneMapped={false} />
          </mesh>
          <sprite position={[0, 0, -0.1]} scale={[2, 2, 1]}>
            <spriteMaterial map={softTexture()} color="#ffd070" transparent opacity={0.35} depthWrite={false} toneMapped={false} />
          </sprite>
        </group>
      )}
    </>
  );
};

/* ---------------- world dispatcher ---------------- */
const World: React.FC<WP> = (p) => {
  const { f, t, x, ramp } = p;
  switch (x.set) {
    case "corridor": {
      const op = x.ghostAt !== undefined ? ramp(x.ghostAt, 18) : 1;
      return <Corridor f={f} ghostZ={lerp(x.gz0 as number, x.gz1 as number, t)} ghostOp={op * (0.75 + 0.25 * Math.sin(f / 3.3))} spooky={1} />;
    }
    case "room":
      return <OrmeRoom f={f} eva={x.eva === true} glow={ramp(x.glowAt, 10)} lens={x.lens === true ? 1 : 0} />;
    case "court":
      return <Court f={f} p={p} />;
    case "study":
      return <Study f={f} p={p} />;
    case "writer":
      return <Writer f={f} p={p} />;
    default:
      return <Exterior f={f} ghost={x.ghostAt !== undefined ? ramp(x.ghostAt, 12) : x.ghost === true ? 1 : 0} fog={(x.fog as number) ?? 1} />;
  }
};

const TL = timelineJson as Timeline;
const at = (id: string, sec: number) => {
  const s = TL.scenes.find((v) => v.id === id);
  return s ? Math.round((s.start + sec) * FPS) : -100;
};
const PURPLE = "#3a2a5a";
const SLATE = "#22324a";

export const SCENES = makeScenes(World, {
  hook: sh([4, 3.2, 30], [3.2, 3.6, 24], [1.2, 5, 0], [1.6, 5.2, 0], {
    entry: false,
    exp: 1.3,
    shake: 0.015,
    x: { ghost: true },
    cut: { at: "lady", p: [[0.25, 1.55, 3.6], [0.2, 1.6, 2.6]], l: [[0, 1.6, -8], [0, 1.6, -8]], x: { set: "corridor", gz0: -9, gz1: -6 }, exp: 1.45 },
    ov: [chip("MUSSOORIE KA HOTEL", "mussoorie", { bg: SLATE, until: "kehte" }), chip("KEHTE HAIN...", "kehte", { bg: PURPLE, until: "lady" }), stamp("QAATIL KO DHOONDHTI HAI!", "qaatil", { size: 70 })],
  }),
  hotel: sh([-14, 4, 26], [-11, 3.6, 21], [0, 4.5, 0], [0, 4.8, 0], {
    exp: 1.3,
    x: {},
    ov: [tag("SAVOY HOTEL, MUSSOORIE", "savoy", { size: 50, until: "1902" }), date("1902", "SAN", "1902", { until: "angrezon" }), chip("ANGREZON KA PASANDEEDA", "angrezon", { bg: "#5a3a1a" })],
  }),
  lady: sh([2.4, 2.6, 3.2], [2.0, 2.4, 2.6], [-1.2, 1.0, -1.8], [-1.2, 1.0, -1.8], {
    exp: 1.45,
    x: { set: "room", eva: false },
    ov: [date("1911", "SAN", "1911", { until: "lady" }), tag("LADY GARNET ORME", "lady", { size: 56, until: "apni" }), chip("SAHELI: EVA", "eva", { bg: SLATE })],
  }),
  dead: sh([3.4, 2.3, 3.0], [3.0, 2.2, 2.5], [-0.6, 1.1, -1.2], [-0.7, 1.1, -1.3], {
    exp: 1.45,
    x: { set: "room", eva: true },
    ov: [stamp("MARI MILI!", "mari", { size: 120 })],
  }),
  poison: sh([0.9, 1.35, -0.9], [0.7, 1.25, -1.35], [0.2, 0.95, -2.55], [0.2, 0.95, -2.55], {
    exp: 1.5,
    x: { set: "room", lens: true, glowAt: "zehar" },
    flash: "zehar",
    ov: [chip("JAANCH", "jaanch", { bg: SLATE, until: "zehar" }), stamp("ZEHAR!", "zehar", { size: 140, color: "#20b040" })],
  }),
  trial: sh([0.2, 2.9, 7.6], [0.1, 2.7, 6.6], [-0.4, 1.4, -1.0], [-0.4, 1.4, -1.0], {
    exp: 1.35,
    x: { set: "court", bariAt: "bari" },
    ov: [chip("SHAK: EVA PAR", "shak", { bg: "#7a1a1a", until: "mukadma" }), tag("MUKADMA, 1912", "mukadma", { size: 54, until: "bari" }), stamp("BARI!", "bari", { size: 140, color: "#1a8a3a" })],
  }),
  doctor: sh([1.5, 2.1, 2.4], [1.2, 2.0, 1.9], [0, 1.1, -1.0], [0, 1.05, -1.0], {
    exp: 1.45,
    x: { set: "study", slumpAt: "zehar" },
    ov: [chip("KISSA HAI...", "kissa", { bg: PURPLE, until: "doctor" }), tag("JAANCH KARNE WALA DOCTOR", "doctor", { size: 46, until: "zehar" }), stamp("WO BHI ZEHAR SE?", "zehar", { size: 84, color: "#20b040" })],
  }),
  unsolved: sh([9, 2.2, 24], [7, 2.6, 18], [0, 5, 0], [0, 5.5, 0], {
    exp: 1.3,
    x: { fog: 1.8, ghost: true },
    ov: [stamp("QAATIL KAUN?", "qaatil", { size: 110, until: "aaj" }), chip("AAJ TAK KOI NAHI JAANTA", "aaj", { bg: SLATE })],
  }),
  ghost: sh([0.3, 1.45, 4.0], [0.2, 1.5, 2.6], [0, 1.7, -6], [0, 1.7, -4], {
    exp: 1.45,
    shake: 0.012,
    x: { set: "corridor", gz0: -11, gz1: -3, ghostAt: "aatma" },
    ov: [chip("KEHTE HAIN...", "kehte", { bg: PURPLE, until: "aatma" }), stamp("AATMA!", "aatma", { size: 130, until: "galiyaron" }), chip("HOTEL KE GALIYARON MEIN", "galiyaron", { bg: SLATE })],
  }),
  twist: sh([1.4, 1.9, 2.4], [1.1, 1.85, 1.9], [0.1, 1.3, -0.9], [0.2, 1.45, -0.9], {
    exp: 1.4,
    x: { set: "writer", bookAt: "novel" },
    ov: [chip("KAHA JATA HAI...", "kaha", { bg: PURPLE, until: "agatha" }), tag("AGATHA CHRISTIE", "agatha", { size: 60, until: "novel" }), stamp("PEHLA NOVEL!", "novel", { size: 110 })],
  }),
  cta: sh([-6, 2.6, 26], [-4.5, 2.8, 21], [1, 5, 0], [1.2, 5.2, 0], { exp: 1.3, x: { ghost: true }, ov: [cta("HAAN!", "KABHI NAHI")] }),
});

const short = makeShort({
  timeline: TL,
  scenes: SCENES,
  audio: "savoy-mussoorie/mix.m4a",
  line1: "SAVOY HOTEL",
  line2: "ZEHAR KA RAAZ",
  nudge: "hotel",
  fx: <HauntFX flashes={[at("hook", 4.4), at("poison", 1.55), at("ghost", 1.45)]} tint="#120a10" strength={0.9} />,
});
export const SavoyMussoorie = short.Ep;
export const savoyMussoorieFrames = short.total;
