/* Tower of London: Anne Boleyn and the legend of her ghost (haunting style, HauntFX).
 * Original low-poly builds; the ghost stories are framed as legends ("kehte hain", "kissa hai"). */
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { BP, Bean, BeanLook, BeanPose } from "../../components/three/Bean";
import { HauntFX } from "../../components/three/Haunt";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { Clouds, Mist, rand, SkyDome, softTexture, Stars } from "../../components/three/World";
import { FPS, lerp, Timeline } from "../../lib/util";
import timelineJson from "../../data/tower-of-london.timeline.json";
import { Moon, NightLights } from "../bhootiya-5/Worlds";
import { Bird } from "../jatinga/Scenes3D";

const STONE = "#c4bca8";
const STONE_D = "#a49c8a";
const LEAD = "#4a4c56";
const WALL = "#7a7266";
const OAK = "#3a2414";
const GOLD = "#e0b040";

const ANNE: BeanLook = { body: "#1c1424", legs: "#1c1424", hat: "none", coat: true, skin: "#f0d6c0" };
const HENRY: BeanLook = { body: "#9a1c1c", legs: "#efe4cc", hat: "none", coat: true, beard: "#6a3a1a", skin: "#e8c0a0" };
const JANE: BeanLook = { body: "#efe6d4", legs: "#efe6d4", hat: "none", coat: true, skin: "#f4dccc" };
const LIZ: BeanLook = { body: "#f2ecdc", legs: "#f2ecdc", hat: "hair", hatColor: "#c0502a", coat: true, skin: "#f8e6dc" };
const SENTRY: BeanLook = { body: "#b01818", legs: "#16182a", hat: "officer", hatColor: "#16182a", skin: "#e2b48c" };
const OFFICER: BeanLook = { body: "#8a1414", legs: "#16182a", hat: "officer", hatColor: "#16182a", skin: "#e2b48c", beard: "#5a3a20", coat: true };
const SWORDSMAN: BeanLook = { body: "#121214", legs: "#121214", hat: "hood", hatColor: "#121214", skin: "#c89a7a" };
const COURTIER: BeanLook = { body: "#141418", legs: "#141418", hat: "cap", hatColor: "#141418", skin: "#e2b48c", coat: true, beard: "#3a2a1a" };
const CROWD_COLS = ["#3a2a20", "#2a2a34", "#4a3a2a", "#5a2a20", "#2a3a2a", "#6a5a40"];

const Box: React.FC<{ p: V3; s: V3; c?: string; r?: V3; e?: string; ei?: number }> = ({ p, s, c = STONE, r = [0, 0, 0], e, ei = 0 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.9} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);

/* ---------------- people with Tudor extras ---------------- */
type Extra = { crown?: boolean; chain?: boolean; ruff?: boolean; frenchHood?: string; flatCap?: boolean; pendant?: boolean };
const Royal: React.FC<{ position: V3; rotY?: number; scale?: number; pose?: BeanPose; look: BeanLook; ex?: Extra; blink?: boolean }> = ({ position, rotY = 0, scale = 1, pose = BP.idle, look, ex = {}, blink }) => {
  const hip = 0.78 - pose.crouch * 0.35 + pose.bob;
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale}>
      <Bean position={[0, 0, 0]} pose={pose} look={look} blink={blink} />
      <group position={[0, hip, 0]} rotation={[pose.lean, 0, 0]}>
        {ex.ruff && (
          <mesh position={[0, 0.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.27, 0.1, 10, 24]} />
            <meshStandardMaterial color="#f8f6f0" roughness={0.8} />
          </mesh>
        )}
        {ex.chain && (
          <mesh position={[0, 0.62, 0.12]} rotation={[Math.PI / 2 + 0.5, 0, 0]}>
            <torusGeometry args={[0.3, 0.035, 8, 24]} />
            <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.3} />
          </mesh>
        )}
        {ex.pendant && (
          <mesh position={[0, 0.5, 0.37]}>
            <sphereGeometry args={[0.055, 10, 8]} />
            <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.25} emissive="#6a4a10" emissiveIntensity={0.4} />
          </mesh>
        )}
        <group position={[0, 1.08, 0]} rotation={[pose.head[1], pose.head[0], 0]}>
          {ex.crown && (
            <group position={[0, 0.36, 0]}>
              <mesh>
                <cylinderGeometry args={[0.24, 0.27, 0.16, 16, 1, true]} />
                <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.25} side={THREE.DoubleSide} />
              </mesh>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <mesh key={i} position={[Math.cos((i / 6) * Math.PI * 2) * 0.25, 0.13, Math.sin((i / 6) * Math.PI * 2) * 0.25]}>
                  <coneGeometry args={[0.045, 0.12, 6]} />
                  <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.25} />
                </mesh>
              ))}
              <mesh position={[0, 0.02, 0.26]}>
                <sphereGeometry args={[0.04, 8, 6]} />
                <meshStandardMaterial color="#c01020" emissive="#600010" emissiveIntensity={0.6} />
              </mesh>
            </group>
          )}
          {ex.frenchHood && (
            <group>
              <mesh rotation={[-0.55, 0, 0]} scale={[1.08, 1.08, 1.08]}>
                <sphereGeometry args={[0.35, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
                <meshStandardMaterial color={ex.frenchHood} roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.02, 0.06]} rotation={[-0.35, 0, 0]}>
                <torusGeometry args={[0.36, 0.035, 8, 24, Math.PI]} />
                <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.3} />
              </mesh>
              <mesh position={[0, -0.3, -0.26]} rotation={[0.15, 0, 0]}>
                <boxGeometry args={[0.56, 0.7, 0.06]} />
                <meshStandardMaterial color={ex.frenchHood} roughness={0.8} />
              </mesh>
            </group>
          )}
          {ex.flatCap && (
            <group position={[0, 0.28, 0]} rotation={[0, 0, 0.18]}>
              <mesh>
                <cylinderGeometry args={[0.44, 0.44, 0.06, 20]} />
                <meshStandardMaterial color="#141414" roughness={0.8} />
              </mesh>
              <mesh position={[0, 0.07, 0]}>
                <cylinderGeometry args={[0.3, 0.33, 0.1, 18]} />
                <meshStandardMaterial color="#141414" roughness={0.8} />
              </mesh>
              <mesh position={[0.3, 0.12, 0]} rotation={[0, 0, -0.9]}>
                <capsuleGeometry args={[0.04, 0.4, 4, 8]} />
                <meshStandardMaterial color="#f4f0e8" />
              </mesh>
            </group>
          )}
        </group>
      </group>
    </group>
  );
};

/** The translucent queen. head: "on" (veiled), "held" (carried at the waist), "none". */
const GhostQueen: React.FC<{ position: V3; op: number; head?: string; s?: number; rotY?: number }> = ({ position, op, head = "held", s = 1, rotY = 0 }) => {
  const f = useCurrentFrame();
  const tex = softTexture();
  if (op <= 0.01) return null;
  const c = "#d8e4ff";
  const m = (o: number) => <meshBasicMaterial color={c} transparent opacity={o * op} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} side={THREE.DoubleSide} />;
  const held = head === "held";
  const Head = (p: V3) => (
    <group position={p}>
      <mesh>
        <sphereGeometry args={[0.2, 16, 12]} />
        {m(0.5)}
      </mesh>
      <mesh position={[0, 0.04, -0.05]} rotation={[-0.5, 0, 0]} scale={1.15}>
        <sphereGeometry args={[0.21, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        {m(0.3)}
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 0.07, 0.02, 0.18]}>
          <sphereGeometry args={[0.028, 8, 6]} />
          <meshBasicMaterial color="#000" transparent opacity={0.9 * op} />
        </mesh>
      ))}
    </group>
  );
  return (
    <group position={[position[0], position[1] + 0.12 + Math.sin(f / 18) * 0.07, position[2]]} rotation={[0, rotY, 0]} scale={s}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.55 + i * 0.3, 0]}>
          <cylinderGeometry args={[0.3 - i * 0.04, 0.66 - i * 0.13, 1.1 - i * 0.2, 18, 1, true]} />
          {m(0.1 + i * 0.08)}
        </mesh>
      ))}
      <mesh position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.19, 0.29, 0.55, 14]} />
        {m(0.32)}
      </mesh>
      <mesh position={[0, 1.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.15, 0.05, 8, 18]} />
        {m(0.45)}
      </mesh>
      {head === "on" && Head([0, 2.02, 0])}
      {held && Head([0, 1.22, 0.36])}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 0.24, held ? 1.36 : 1.4, held ? 0.2 : 0.06]} rotation={[held ? 1.0 : 0.25, 0, sd * (held ? -0.35 : 0.15)]}>
          <cylinderGeometry args={[0.05, 0.065, 0.62, 8]} />
          {m(0.3)}
        </mesh>
      ))}
      <sprite position={[0, 1.3, 0]} scale={[2.6, 3.8, 1]}>
        <spriteMaterial map={tex} color="#b8c8f0" transparent opacity={0.32 * op} depthWrite={false} toneMapped={false} />
      </sprite>
      <pointLight position={[0, 1.4, 0.5]} color="#c8d8ff" intensity={7 * op} distance={7} />
    </group>
  );
};

const Torch: React.FC<{ position: V3; seed?: number; s?: number }> = ({ position, seed = 0, s = 1 }) => {
  const f = useCurrentFrame();
  const tex = softTexture();
  const fl = 0.8 + 0.2 * Math.sin(f / 2.3 + seed) * Math.sin(f / 5.1 + seed * 2);
  return (
    <group position={position} scale={s}>
      <mesh position={[0, -0.3, 0]}>
        <cylinderGeometry args={[0.05, 0.07, 0.6, 6]} />
        <meshStandardMaterial color="#2a1a10" />
      </mesh>
      <sprite position={[0, 0.1, 0]} scale={[0.5 * fl, 0.75 * fl, 1]}>
        <spriteMaterial map={tex} color="#ffa040" transparent opacity={0.95} depthWrite={false} toneMapped={false} />
      </sprite>
      <pointLight position={[0, 0.2, 0.3]} color="#ff9a40" intensity={9 * fl} distance={9} />
    </group>
  );
};

const LampPost: React.FC<{ position: V3; seed?: number }> = ({ position, seed = 0 }) => {
  const f = useCurrentFrame();
  const tex = softTexture();
  const fl = 0.85 + 0.15 * Math.sin(f / 3 + seed) * Math.sin(f / 7.7 + seed);
  return (
    <group position={position}>
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.06, 0.09, 3.2, 8]} />
        <meshStandardMaterial color="#141418" metalness={0.5} />
      </mesh>
      <mesh position={[0, 3.35, 0]}>
        <boxGeometry args={[0.32, 0.4, 0.32]} />
        <meshBasicMaterial color="#ffd890" toneMapped={false} />
      </mesh>
      <sprite position={[0, 3.35, 0]} scale={[1.6 * fl, 1.6 * fl, 1]}>
        <spriteMaterial map={tex} color="#ffb860" transparent opacity={0.6} depthWrite={false} toneMapped={false} />
      </sprite>
      <pointLight position={[0, 3.2, 0]} color="#ffb060" intensity={14 * fl} distance={12} />
    </group>
  );
};

/* ---------------- the Tower ---------------- */
const Turret: React.FC<{ position: V3; h?: number; round?: boolean }> = ({ position, h = 17, round }) => (
  <group position={position}>
    {round ? (
      <mesh position={[0, h / 2, 0]} castShadow>
        <cylinderGeometry args={[1.5, 1.6, h, 14]} />
        <meshStandardMaterial color={STONE} roughness={0.9} />
      </mesh>
    ) : (
      <Box p={[0, h / 2, 0]} s={[2.8, h, 2.8]} />
    )}
    <mesh position={[0, h + 0.6, 0]} scale={[1, 1.3, 1]} castShadow>
      <sphereGeometry args={[1.45, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color={LEAD} roughness={0.5} metalness={0.3} />
    </mesh>
    <Box p={[0, h + 0.3, 0]} s={[2.4, 0.6, 2.4]} c={LEAD} />
    <mesh position={[0, h + 2.9, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 1.4, 4]} />
      <meshStandardMaterial color="#c9a24a" metalness={0.7} />
    </mesh>
  </group>
);

const LIT = new Set([1, 6, 9]);
const WhiteTower: React.FC<{ z?: number }> = ({ z = -16 }) => (
  <group position={[0, 0, z]}>
    <Box p={[0, 7, 0]} s={[14, 14, 12]} />
    {[0, 1, 2].map((r) =>
      [-4.5, -1.5, 1.5, 4.5].map((x, k) => {
        const lit = LIT.has(r * 4 + k);
        return (
          <group key={`${r}${x}`} position={[x, 3.5 + r * 3.6, 6.01]}>
            <mesh>
              <planeGeometry args={[0.8, 1.4]} />
              <meshBasicMaterial color={lit ? "#ffb860" : "#101016"} toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.7, 0.001]}>
              <circleGeometry args={[0.4, 10, 0, Math.PI]} />
              <meshBasicMaterial color={lit ? "#ffb860" : "#101016"} toneMapped={false} />
            </mesh>
          </group>
        );
      }),
    )}
    {new Array(9).fill(0).map((_, i) => (
      <Box key={i} p={[-6 + i * 1.5, 14.4, 6]} s={[0.8, 0.8, 0.4]} />
    ))}
    {/* entrance stair */}
    <Box p={[-3, 1.6, 7.2]} s={[2.2, 3.2, 2.4]} c={STONE_D} />
    <Box p={[-3, 0.5, 9]} s={[1.6, 1.0, 1.6]} r={[0.5, 0, 0]} c="#5a4a3a" />
    <Turret position={[-7, 0, 6]} />
    <Turret position={[7, 0, 6]} round h={18} />
    <Turret position={[-7, 0, -6]} />
    <Turret position={[7, 0, -6]} />
  </group>
);

const CurtainWalls: React.FC = () => (
  <group>
    {[
      [0, -44, 80, 0],
      [-38, -8, 72, Math.PI / 2],
      [38, -8, 72, Math.PI / 2],
    ].map(([x, z, len, r], i) => (
      <mesh key={i} position={[x, 3.5, z]} rotation={[0, r, 0]} castShadow receiveShadow>
        <boxGeometry args={[len, 7, 2.5]} />
        <meshStandardMaterial color={WALL} roughness={1} />
      </mesh>
    ))}
    {[
      [-38, -44],
      [38, -44],
      [-38, 28],
      [38, 28],
    ].map(([x, z], i) => (
      <mesh key={`t${i}`} position={[x, 5, z]} castShadow>
        <cylinderGeometry args={[3, 3.2, 10, 10]} />
        <meshStandardMaterial color={WALL} roughness={1} />
      </mesh>
    ))}
  </group>
);

/** Chapel Royal of St Peter ad Vincula (simplified). */
const Chapel: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <Box p={[0, 2.2, 0]} s={[9, 4.4, 4.4]} c={STONE_D} />
    <mesh position={[0, 4.4 + 1.0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 1]}>
      <cylinderGeometry args={[1.6, 1.6, 9.1, 3]} />
      <meshStandardMaterial color={LEAD} roughness={0.7} />
    </mesh>
    <Box p={[-5.2, 3.6, 0]} s={[2.6, 7.2, 2.6]} c={STONE_D} />
    {[-1, 0, 1].map((k) => (
      <Box key={k} p={[-5.2 + k * 0.9, 7.5, 1.1]} s={[0.5, 0.6, 0.4]} c={STONE_D} />
    ))}
    {[-2.5, 0, 2.5].map((x) => (
      <mesh key={x} position={[x, 2.4, 2.21]}>
        <planeGeometry args={[0.9, 1.8]} />
        <meshBasicMaterial color="#c08a40" toneMapped={false} />
      </mesh>
    ))}
  </group>
);

const NightSky: React.FC<{ fog?: [number, number] }> = ({ fog = [18, 110] }) => (
  <>
    <fog attach="fog" args={["#0e1420", fog[0], fog[1]]} />
    <SkyDome top="#020308" horizon="#1c2436" />
    <Stars opacity={0.6} />
    <Moon position={[24, 40, -120]} size={18} />
    <NightLights moon={[24, 40, -120]} strength={0.55} />
    <Clouds y={36} count={10} spread={150} opacity={0.5} color="#1a2030" />
  </>
);

const RAVENS = [
  [-3.4, 3.2, 0.6],
  [3.8, 2.2, -1.8],
  [-5.2, -1.6, 2.4],
];

/** Moonlit Tower Green with the White Tower and the chapel. */
const Exterior: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <>
    <NightSky />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[300, 300]} />
      <meshStandardMaterial color="#1a2418" roughness={1} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 2]} receiveShadow>
      <planeGeometry args={[2.6, 30]} />
      <meshStandardMaterial color="#6a6458" roughness={1} />
    </mesh>
    <WhiteTower />
    <CurtainWalls />
    <Chapel position={[-15, 0, -4]} rotY={0.5} />
    <LampPost position={[-2.2, 0, 4]} seed={1} />
    <LampPost position={[2.4, 0, -3]} seed={2} />
    {RAVENS.map(([x, z, r], i) => {
      const hop = Math.abs(Math.sin(f / 7 + i * 1.7)) * 0.14;
      return <Bird key={i} position={[x, 0.32 + hop, z]} rotation={[0, r + Math.sin(f / 30 + i) * 0.4, 0]} flap={hop > 0.12 ? 0.6 : 0.1} color="#121216" belly="#22222a" s={1.6} />;
    })}
    <Mist count={16} y={0.5} spread={30} opacity={0.2} color="#a8b8d0" />
    {children}
  </>
);

/* ---------------- Tudor hall (court / trial / throne / wedding) ---------------- */
const Banner: React.FC<{ p: V3; c?: string }> = ({ p, c = "#8a1414" }) => (
  <group position={p}>
    <mesh>
      <planeGeometry args={[1.4, 3.2]} />
      <meshStandardMaterial color={c} roughness={0.9} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 0.4, 0.01]}>
      <circleGeometry args={[0.45, 20]} />
      <meshStandardMaterial color="#f0e8e0" />
    </mesh>
    <mesh position={[0, 0.4, 0.02]}>
      <circleGeometry args={[0.28, 20]} />
      <meshStandardMaterial color="#c01818" />
    </mesh>
    <mesh position={[0, 0.4, 0.03]}>
      <circleGeometry args={[0.1, 12]} />
      <meshStandardMaterial color={GOLD} />
    </mesh>
    <Box p={[0, -1.6, 0.01]} s={[1.4, 0.12, 0.02]} c={GOLD} />
  </group>
);

const Throne: React.FC<{ p: V3; c?: string }> = ({ p, c = "#8a1414" }) => (
  <group position={p}>
    <Box p={[0, 0.2, 0]} s={[3.4, 0.4, 2.4]} c={OAK} />
    <Box p={[0, 0.65, -0.2]} s={[1.3, 0.5, 1.1]} c={c} />
    <Box p={[0, 1.6, -0.72]} s={[1.3, 2.4, 0.2]} c={c} />
    <Box p={[0, 2.85, -0.72]} s={[1.5, 0.2, 0.26]} c={GOLD} />
    {[-0.7, 0.7].map((x) => (
      <Box key={x} p={[x, 1.0, -0.2]} s={[0.16, 0.6, 1.1]} c={GOLD} />
    ))}
  </group>
);

const STAINED = ["#c02020", "#2050c0", "#e0b020", "#20a050", "#9030b0"];
const Hall: React.FC<{ mood?: "warm" | "red" | "gold" | "chapel"; children?: React.ReactNode; throne?: boolean }> = ({ mood = "warm", children, throne = true }) => {
  const red = mood === "red";
  const gold = mood === "gold";
  const chapel = mood === "chapel";
  return (
    <>
      <color attach="background" args={[red ? "#0a0202" : "#070504"]} />
      <fog attach="fog" args={[red ? "#1a0404" : "#120c08", 10, 30]} />
      <ambientLight intensity={red ? 0.25 : gold ? 0.6 : 0.4} color={red ? "#ff8070" : "#ffd8b0"} />
      <directionalLight position={[3, 8, 6]} intensity={red ? 0.4 : 0.8} color={red ? "#ff6050" : gold ? "#ffe0a0" : "#ffe8d0"} castShadow />
      <pointLight position={[0, 4.5, 3]} color={red ? "#ff3020" : gold ? "#ffd070" : "#ffc890"} intensity={red ? 30 : gold ? 50 : 30} distance={16} />
      {/* floor, walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial color={chapel ? "#5a5248" : "#2a2018"} roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 1.5]} receiveShadow>
        <planeGeometry args={[1.8, 11]} />
        <meshStandardMaterial color={gold ? "#9a1a2a" : "#6a1212"} roughness={1} />
      </mesh>
      <Box p={[0, 4, -5.2]} s={[16, 8, 0.4]} c={chapel ? "#8a8070" : "#4a3a2c"} />
      <Box p={[-7.2, 4, 0]} s={[0.4, 8, 16]} c={chapel ? "#7a7064" : "#40322a"} />
      <Box p={[7.2, 4, 0]} s={[0.4, 8, 16]} c={chapel ? "#7a7064" : "#40322a"} />
      {!chapel &&
        new Array(8).fill(0).map((_, i) => (
          <Box key={i} p={[-6.1 + i * 1.75, 1.2, -4.96]} s={[1.5, 2.2, 0.08]} c={OAK} />
        ))}
      {!chapel && (
        <>
          <Banner p={[-3.4, 4.6, -4.94]} c={gold ? "#5a1a6a" : "#8a1414"} />
          <Banner p={[3.4, 4.6, -4.94]} c={gold ? "#5a1a6a" : "#8a1414"} />
          {[-5.8, 5.8].map((x) => (
            <mesh key={x} position={[x, 4.4, -4.95]}>
              <planeGeometry args={[1.0, 3.0]} />
              <meshBasicMaterial color={red ? "#401010" : "#3a5070"} toneMapped={false} />
            </mesh>
          ))}
        </>
      )}
      {chapel && (
        <>
          {/* stained-glass window and altar */}
          <Box p={[0, 5.0, -4.98]} s={[2.5, 3.0, 0.04]} c="#2a2420" />
          {new Array(12).fill(0).map((_, i) => (
            <mesh key={i} position={[-0.8 + (i % 3) * 0.8, 3.9 + Math.floor(i / 3) * 0.72, -4.94]}>
              <planeGeometry args={[0.72, 0.64]} />
              <meshStandardMaterial color={STAINED[(i * 3) % 5]} emissive={STAINED[(i * 3) % 5]} emissiveIntensity={0.45} />
            </mesh>
          ))}
          <mesh position={[0, 6.5, -4.94]}>
            <circleGeometry args={[1.2, 24, 0, Math.PI]} />
            <meshStandardMaterial color="#e0b020" emissive="#a07010" emissiveIntensity={0.5} />
          </mesh>
          <Box p={[0, 0.55, -3.6]} s={[2.6, 1.1, 1.0]} c="#e8e0d0" />
          <Box p={[0, 1.12, -3.6]} s={[2.7, 0.06, 1.1]} c={GOLD} />
          {[-0.9, 0.9].map((x) => (
            <group key={x} position={[x, 1.4, -3.6]}>
              <Torch position={[0, 0, 0]} s={0.6} seed={x} />
            </group>
          ))}
          <pointLight position={[0, 4, -3]} color="#ffe8c0" intensity={25} distance={12} />
        </>
      )}
      {throne && !chapel && <Throne p={[0, 0, -3.8]} c={gold ? "#5a1a6a" : "#8a1414"} />}
      <Torch position={[-6.9, 3.2, -2]} seed={1} />
      <Torch position={[6.9, 3.2, -2]} seed={2} />
      <Torch position={[-6.9, 3.2, 3]} seed={3} />
      <Torch position={[6.9, 3.2, 3]} seed={4} />
      {children}
    </>
  );
};

/* ---------------- props ---------------- */
const Sword: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <mesh position={[0, 0.75, 0]}>
      <boxGeometry args={[0.08, 1.3, 0.02]} />
      <meshStandardMaterial color="#e8eef4" metalness={0.9} roughness={0.15} emissive="#8090a0" emissiveIntensity={0.25} />
    </mesh>
    <Box p={[0, 0.08, 0]} s={[0.36, 0.05, 0.06]} c="#8a7a4a" />
    <mesh position={[0, -0.1, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.3, 6]} />
      <meshStandardMaterial color="#2a1a10" />
    </mesh>
  </group>
);

/** musket with fixed bayonet, pointing along +Z */
const Rifle: React.FC<{ p: V3; r?: V3 }> = ({ p, r = [0, 0, 0] }) => (
  <group position={p} rotation={r}>
    <Box p={[0, -0.05, -0.2]} s={[0.08, 0.14, 0.7]} c="#4a2a14" />
    <mesh position={[0, 0, 0.55]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.025, 0.025, 1.2, 6]} />
      <meshStandardMaterial color="#2a2a30" metalness={0.7} />
    </mesh>
    <mesh position={[0, 0, 1.4]} rotation={[Math.PI / 2, 0, 0]}>
      <coneGeometry args={[0.02, 0.55, 4]} />
      <meshStandardMaterial color="#e0e6ee" metalness={0.9} roughness={0.15} emissive="#8090a0" emissiveIntensity={0.3} />
    </mesh>
  </group>
);

const Cradle: React.FC<{ p: V3; f: number }> = ({ p, f }) => (
  <group position={p} rotation={[0, 0, Math.sin(f / 12) * 0.08]}>
    <Box p={[0, 0.45, 0]} s={[1.2, 0.5, 0.7]} c={OAK} />
    <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.5, 0.05, 6, 16, Math.PI]} />
      <meshStandardMaterial color={OAK} />
    </mesh>
    <mesh position={[0.05, 0.78, 0]} rotation={[0, 0, Math.PI / 2]}>
      <capsuleGeometry args={[0.16, 0.45, 6, 10]} />
      <meshStandardMaterial color="#f4ece0" roughness={0.8} />
    </mesh>
    <mesh position={[-0.42, 0.82, 0]}>
      <sphereGeometry args={[0.15, 14, 10]} />
      <meshStandardMaterial color="#f4d8c4" />
    </mesh>
    <mesh position={[-0.47, 0.88, 0]} scale={[1, 0.8, 1]}>
      <sphereGeometry args={[0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#f8f0e8" />
    </mesh>
  </group>
);

const Petals: React.FC<{ f: number }> = ({ f }) => {
  const P = useMemo(() => new Array(40).fill(0).map((_, i) => ({ x: (rand(i, 21) - 0.5) * 6, z: (rand(i, 22) - 0.5) * 3 + 0.6, sp: 0.012 + rand(i, 23) * 0.012, o: rand(i, 24) })), []);
  return (
    <>
      {P.map((p, i) => {
        const y = 5 - (((f * p.sp + p.o) % 1) * 5);
        return (
          <mesh key={i} position={[p.x + Math.sin(f / 20 + i) * 0.3, y, p.z]} rotation={[f / 10 + i, f / 13 + i, 0]}>
            <planeGeometry args={[0.1, 0.07]} />
            <meshStandardMaterial color={i % 3 ? "#f0a0b8" : "#ffffff"} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </>
  );
};

/* ---------------- execution (19 May 1536, morning) ---------------- */
const CROWD = new Array(46).fill(0).map((_, i) => {
  const a = -1.2 + (i / 46) * 2.4 + (rand(i, 5) - 0.5) * 0.1;
  const r = 4.6 + rand(i, 6) * 4.5;
  return { x: Math.sin(a) * r, z: Math.cos(a) * r, c: CROWD_COLS[i % CROWD_COLS.length], s: 0.85 + rand(i, 7) * 0.2 };
});
const Scaffold: React.FC<{ raise: boolean }> = ({ raise }) => (
  <group>
    <Box p={[0, 0.7, 0]} s={[5, 1.4, 5]} c="#5a3a22" />
    <Box p={[0, 0.55, 0]} s={[5.08, 1.1, 5.08]} c="#141414" />
    <Box p={[0, 1.42, 0]} s={[4.6, 0.06, 4.6]} c="#c8a860" />
    {[0, 1, 2, 3].map((k) => (
      <Box key={k} p={[0, 0.17 + k * 0.33, 2.7 + (3 - k) * 0.36]} s={[1.6, 0.34, 0.36]} c="#5a3a22" />
    ))}
    <Royal position={[0, 1.4, 0.4]} pose={{ ...BP.kneel, la: [0.6, 0.3], ra: [0.6, -0.3], head: [0, 0.35] }} look={{ ...ANNE, eyes: "closed" }} ex={{ frenchHood: "#141018", pendant: true }} />
    <Bean
      position={[0.9, 1.4, -0.9]}
      rotY={-0.4}
      scale={1.1}
      pose={raise ? { ...BP.cheer, la: [2.9, 0.15], ra: [2.9, -0.15] } : { ...BP.idle, ra: [0.15, -0.2] }}
      look={SWORDSMAN}
    />
    {raise ? <Sword p={[0.9, 1.4 + 2.55 * 1.1, -0.9 + 0.2]} r={[0.1, 0, 0]} s={1.3} /> : <Sword p={[1.32, 1.4 + 0.55, -0.85]} r={[Math.PI, 0, 0.1]} s={1.1} />}
  </group>
);

const Execution: React.FC<{ f: number; raise: boolean }> = ({ f, raise }) => (
  <>
    <fog attach="fog" args={[raise ? "#3a0808" : "#8a9098", 18, 110]} />
    <SkyDome top={raise ? "#2a0404" : "#4a5460"} horizon={raise ? "#c0301a" : "#aab0b6"} />
    <ambientLight intensity={raise ? 0.2 : 0.55} color={raise ? "#ff8060" : "#c8d0dc"} />
    <directionalLight position={[-10, 20, 10]} intensity={raise ? 0.3 : 1.1} color="#dce4ee" castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} />
    <hemisphereLight args={["#b8c0cc", "#2a3020", 0.4]} />
    <Clouds y={30} count={12} spread={140} opacity={0.7} color={raise ? "#3a0a0a" : "#8a9098"} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[300, 300]} />
      <meshStandardMaterial color="#3a4a30" roughness={1} />
    </mesh>
    <WhiteTower z={-26} />
    <CurtainWalls />
    <Scaffold raise={raise} />
    {CROWD.map((c, i) => (
      <group key={i} position={[c.x, 0, c.z]} scale={c.s}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <capsuleGeometry args={[0.2, 0.5, 4, 8]} />
          <meshStandardMaterial color={c.c} roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.1 + Math.sin(f / 25 + i) * 0.01, 0]}>
          <sphereGeometry args={[0.17, 10, 8]} />
          <meshStandardMaterial color="#d8b090" roughness={0.8} />
        </mesh>
      </group>
    ))}
  </>
);

/* ---------------- 1864 sentry ---------------- */
const QueensHouse: React.FC = () => (
  <group position={[0, 0, -6]}>
    <Box p={[0, 3, 0]} s={[13, 6, 4]} c="#8c8678" />
    {new Array(14).fill(0).map((_, i) => (
      <Box key={i} p={[-6.3 + i * 0.97, 3, 2.02]} s={[0.16, 6, 0.06]} c="#2a1a10" />
    ))}
    {[0.15, 3, 5.9].map((y) => (
      <Box key={y} p={[0, y, 2.03]} s={[13, 0.2, 0.06]} c="#2a1a10" />
    ))}
    {[-4.4, -1.5, 1.5, 4.4].map((x, i) => (
      <group key={x}>
        <mesh position={[x, 4.4, 2.06]}>
          <planeGeometry args={[1.1, 1.2]} />
          <meshBasicMaterial color={i === 1 ? "#ffc070" : "#14141a"} toneMapped={false} />
        </mesh>
        <mesh position={[x, 1.6, 2.06]}>
          <planeGeometry args={[1.1, 1.2]} />
          <meshBasicMaterial color={i === 2 ? "#d89a50" : "#14141a"} toneMapped={false} />
        </mesh>
      </group>
    ))}
    {[-4, 0, 4].map((x) => (
      <mesh key={x} position={[x, 7.0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <cylinderGeometry args={[2.3, 2.3, 4.2, 3]} />
        <meshStandardMaterial color="#3a2e28" roughness={0.9} />
      </mesh>
    ))}
    <Box p={[0, 1.2, 2.1]} s={[1.3, 2.4, 0.1]} c="#2a1a10" />
  </group>
);

const SentryBox: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box p={[0, 1.4, -0.6]} s={[1.4, 2.8, 0.1]} c="#2a2a30" />
    <Box p={[-0.7, 1.4, 0]} s={[0.1, 2.8, 1.3]} c="#2a2a30" />
    <Box p={[0.7, 1.4, 0]} s={[0.1, 2.8, 1.3]} c="#2a2a30" />
    <mesh position={[0, 3.0, 0]} rotation={[0, Math.PI / 4, 0]}>
      <coneGeometry args={[1.1, 0.6, 4]} />
      <meshStandardMaterial color="#1a1a20" />
    </mesh>
  </group>
);

const SentrySet: React.FC<{ f: number; x: WP["x"]; wf: WP["wf"]; after: WP["after"]; ramp: WP["ramp"] }> = ({ f, x, wf, after, ramp }) => {
  const faint = x.faint === true;
  let gx = -5.5;
  let gop = 0;
  if (!faint) {
    const a = wf("safed");
    const b = wf("aarpaar");
    gop = ramp("safed", 14) * 0.9;
    gx = after("aarpaar") ? lerp(-0.4, 3.2, ramp("aarpaar", 45)) : lerp(-3.8, -0.4, Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a))));
    if (after("aarpaar")) gop *= 1 - ramp("aarpaar", 45, 10) * 0.6;
  } else {
    gop = 0.35 * (1 - Math.min(1, f / 40));
    gx = 3.8 + f * 0.02;
  }
  const lunge = !faint ? ramp("chalayi", 8) : 0;
  const passFlash = !faint && after("aarpaar") && !after("aarpaar", 6);
  return (
    <>
      <NightSky fog={[12, 70]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#26262a" roughness={1} />
      </mesh>
      <QueensHouse />
      <SentryBox p={[3.4, 0, -3.2]} />
      <LampPost position={[-3.6, 0, -2.6]} seed={3} />
      <pointLight position={[0, 2.6, -3.6]} color="#ffb060" intensity={6} distance={8} />
      {!faint && <Mist count={12} y={0.5} spread={14} opacity={0.3} color="#a8b8d0" />}
      {!faint ? (
        <group position={[1.6 - lunge * 0.5, 0, -2.2]} rotation={[0, -Math.PI / 2, 0]}>
          <Bean position={[0, 0, 0]} pose={{ ...BP.hold, lean: 0.05 + lunge * 0.25, ll: lunge * 0.5, rl: -lunge * 0.3 }} look={{ ...SENTRY, eyes: after("aakriti") ? "wide" : "normal" }} />
          <Rifle p={[0.05, 1.12 - lunge * 0.05, 0.55 + lunge * 0.2]} r={[-0.05, 0, 0]} />
        </group>
      ) : (
        <>
          <group position={[1.6, 0.34, -1.4]} rotation={[-Math.PI / 2, 0, 0.3]}>
            <Bean position={[0, 0, 0]} pose={{ ...BP.idle, la: [0.2, 0.9], ra: [0.2, -0.9], ll: 0.1, rl: -0.15 }} look={{ ...SENTRY, eyes: "closed" }} />
          </group>
          <Rifle p={[0.6, 0.05, -0.6]} r={[0, 1.2, Math.PI / 2]} />
        </>
      )}
      <GhostQueen position={[gx, 0, faint ? -3.4 : -2.2]} rotY={Math.PI / 2} op={gop * (0.85 + 0.15 * Math.sin(f / 3))} head="on" s={1.05} />
      {passFlash && <pointLight position={[0, 1.6, -1.6]} color="#e0ecff" intensity={80} distance={10} />}
    </>
  );
};

/** court martial: officers behind a table, the sentry, two witnesses. */
const Martial: React.FC<{ f: number; after: WP["after"]; x: WP["x"] }> = ({ f, after, x }) => (
  <>
    <color attach="background" args={["#060504"]} />
    <ambientLight intensity={0.45} color="#ffe0c0" />
    <directionalLight position={[4, 8, 6]} intensity={0.8} color="#ffe8d0" castShadow />
    <pointLight position={[0, 3.6, 1]} color="#ffc070" intensity={30} distance={12} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[20, 20]} />
      <meshStandardMaterial color="#3a2a1e" />
    </mesh>
    <Box p={[0, 3, -3.4]} s={[12, 6, 0.3]} c="#5a4a3a" />
    <Box p={[-5.2, 3, 0]} s={[0.3, 6, 10]} c="#4a3a2c" />
    <mesh position={[0, 3.6, -3.22]}>
      <planeGeometry args={[2.2, 1.4]} />
      <meshStandardMaterial color="#8a1414" />
    </mesh>
    {[-0.6, 0, 0.6].map((dx) => (
      <Box key={dx} p={[dx, 3.6, -3.2]} s={[0.08, 1.4, 0.02]} c="#f0e8e0" />
    ))}
    {[-1.4, 0, 1.4].map((ox, i) => (
      <Bean key={i} position={[ox, 0, -2.3]} scale={1.0} pose={{ ...BP.idle, head: [Math.sin(f / 30 + i) * 0.15, 0.05] }} look={OFFICER} blink={(f + i * 20) % 80 < 4} />
    ))}
    <Box p={[0, 0.5, -1.4]} s={[4.6, 1.0, 1.2]} c={OAK} />
    <Box p={[0, 1.02, -1.4]} s={[4.7, 0.06, 1.3]} c="#1e4a2a" />
    {[-1.2, 1.4].map((px) => (
      <Box key={px} p={[px, 1.1, -1.3]} s={[0.5, 0.04, 0.35]} c="#efe6d0" />
    ))}
    <Bean position={[0.2, 0, 1.0]} rotY={Math.PI} pose={{ ...BP.idle, head: [0, 0.2] }} look={{ ...SENTRY, hat: "none", hatColor: undefined }} />
    {[
      [-2.6, 0.6, 1.0],
      [-3.4, -0.4, 0.9],
    ].map(([px, pz, ry], i) => (
      <Bean key={i} position={[px, 0, pz]} rotY={ry} pose={after(x.pointAt, i * 4) ? { ...BP.point, ra: [1.6, -0.1] } : BP.idle} look={SENTRY} blink={(f + i * 30) % 90 < 4} />
    ))}
  </>
);

/* ---------------- world switch ---------------- */
const World: React.FC<WP> = ({ f, t, x, wf, after, ramp }) => {
  const head = (x.head as string) ?? "held";
  if (x.set === "hall") {
    const scene = x.scene as string;
    if (scene === "queen") {
      return (
        <Hall>
          <Royal position={[-0.95, 0, 1.2]} rotY={0.15} pose={{ ...BP.idle, head: [0.15, 0] }} look={ANNE} ex={{ frenchHood: "#141018", pendant: true }} blink={f % 70 < 4} />
          <Royal position={[1.0, 0, 0.9]} rotY={-0.2} scale={1.22} pose={{ ...BP.idle, la: [0.3, 0.5], ra: [0.3, -0.5] }} look={HENRY} ex={{ chain: true, flatCap: true }} blink={(f + 30) % 80 < 4} />
        </Hall>
      );
    }
    if (scene === "daughter") {
      const sad = after(x.betiAt);
      return (
        <Hall>
          <Cradle p={[0, 0, 1.4]} f={f} />
          <Royal position={[-1.3, 0, 1.2]} rotY={0.7} pose={BP.kneel} look={ANNE} ex={{ frenchHood: "#141018", pendant: true }} />
          <Royal
            position={[1.4, 0, 0.8]}
            rotY={sad ? -0.6 + ramp(x.betiAt, 12) * 2.4 : -0.7}
            scale={1.22}
            pose={sad ? BP.facepalm : { ...BP.idle, head: [0, 0.4], la: [0.3, 0.5], ra: [0.3, -0.5] }}
            look={HENRY}
            ex={{ chain: true, flatCap: true }}
          />
        </Hall>
      );
    }
    if (scene === "charge") {
      return (
        <Hall mood="red">
          <Royal position={[0, 0, 0.8]} pose={after(x.jhootheAt) ? { ...BP.idle, head: [0, -0.1] } : BP.shock} look={{ ...ANNE, eyes: "wide" }} ex={{ frenchHood: "#141018", pendant: true }} />
          {[-1, 1].map((sd, i) => (
            <Bean key={sd} position={[sd * 1.8, 0, 1.6]} rotY={-sd * 1.0} pose={after(x.gaddariAt, i * 3) ? { ...BP.point, ra: [1.6, -0.1] } : BP.idle} look={COURTIER} />
          ))}
          <Royal position={[0, 0.48, -3.95]} scale={1.2} pose={{ ...BP.sit, head: [0, 0.1] }} look={HENRY} ex={{ chain: true, flatCap: true }} />
        </Hall>
      );
    }
    if (scene === "wedding") {
      return (
        <Hall mood="chapel" throne={false}>
          <Royal position={[0.75, 0, -1.6]} rotY={-1.2} scale={1.22} pose={{ ...BP.idle, la: [0.4, 0.4], ra: [0.9, -0.3] }} look={HENRY} ex={{ chain: true, flatCap: true }} />
          <Royal position={[-0.75, 0, -1.5]} rotY={1.2} pose={{ ...BP.idle, la: [0.9, 0.3] }} look={JANE} ex={{ frenchHood: "#d8c89a" }} blink={f % 70 < 4} />
          {after(x.shaadiAt) && <Petals f={f} />}
          {[-1, 1].map((sd) => (
            <group key={sd} position={[sd * 2.6, 6.4, -4.4]} rotation={[0, 0, Math.sin(f / 6 + sd) * (after(x.shaadiAt) ? 0.35 : 0.05)]}>
              <mesh position={[0, -0.5, 0]}>
                <coneGeometry args={[0.45, 0.8, 16, 1, true]} />
                <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.3} side={THREE.DoubleSide} />
              </mesh>
            </group>
          ))}
        </Hall>
      );
    }
    // twist: Elizabeth I on the throne
    return (
      <Hall mood="gold">
        <Royal position={[0, 0.5, -3.95]} scale={1.15} pose={{ ...BP.sit, la: [0.9, 0.3], ra: [0.9, -0.3], head: [0, -0.05] }} look={LIZ} ex={{ crown: true, ruff: true }} blink={f % 70 < 4} />
        {[-1, 1].map((sd) =>
          [0, 1].map((k) => (
            <Bean key={`${sd}${k}`} position={[sd * (1.9 + k * 1.1), 0, -1.6 + k * 1.6]} rotY={-sd * 1.2} pose={{ ...BP.kneel, head: [0, 0.3] }} look={k ? COURTIER : { ...COURTIER, body: "#3a2a5a", legs: "#3a2a5a" }} />
          )),
        )}
        <sprite position={[0, 3, -4.6]} scale={[7, 7, 1]}>
          <spriteMaterial map={softTexture()} color="#ffd070" transparent opacity={0.35 + 0.15 * ramp(x.saalAt, 20)} depthWrite={false} toneMapped={false} />
        </sprite>
      </Hall>
    );
  }
  if (x.set === "execution") return <Execution f={f} raise={x.raise === true} />;
  if (x.set === "sentry") return <SentrySet f={f} x={x} wf={wf} after={after} ramp={ramp} />;
  if (x.set === "martial") return <Martial f={f} after={after} x={x} />;
  // exterior (default): moonlit Tower Green with the ghost
  let op = 0.9;
  if (x.ghostAt !== undefined) op = ramp(x.ghostAt, 18) * 0.9;
  if (x.far === true) op *= 0.75;
  const gz = x.glide === true ? lerp(-4, 1.2, t) : x.far === true ? lerp(-1.5, 0.8, t) : 0;
  return (
    <Exterior f={f}>
      <GhostQueen position={[x.far === true ? -1.2 : 0, 0, gz]} op={op * (0.82 + 0.18 * Math.sin(f / 3.3))} head={head} s={1.05} />
    </Exterior>
  );
};

const TL = timelineJson as Timeline;
const at = (id: string, sec: number) => {
  const s = TL.scenes.find((v) => v.id === id);
  return s ? Math.round((s.start + sec) * FPS) : -100;
};
const PURPLE = "#3a2a5a";

export const SCENES = makeScenes(World, {
  hook: sh([0.5, 1.2, 7.8], [0.3, 1.3, 6.0], [0, 1.9, 0], [0, 1.8, 0.6], {
    entry: false,
    exp: 1.2,
    shake: 0.02,
    x: { glide: true, head: "held" },
    ov: [chip("LONDON KA QILA", "london", { bg: "#1a2a4a", until: "kehte" }), chip("KEHTE HAIN...", "kehte", { bg: PURPLE, until: "bina" }), stamp("BINA SIR KE!", "bina", { size: 110 })],
  }),
  queen: sh([-0.7, 1.95, 5.0], [-0.8, 1.9, 4.6], [-0.95, 1.75, 1.2], [-0.95, 1.75, 1.2], {
    exp: 1.5,
    x: { set: "hall", scene: "queen" },
    cut: { at: "henry", p: [[1.0, 2.4, 5.6], [0.1, 2.3, 7.4]], l: [[1.0, 2.2, 0.9], [0, 1.8, 1.0]] },
    ov: [tag("ANNE BOLEYN", "anne", { size: 54, until: "henry" }), tag("KING HENRY VIII", "henry", { size: 54, until: "doosri" }), chip("DOOSRI PATNI", "doosri", { bg: "#7a1a2a" })],
  }),
  daughter: sh([0.2, 3.4, 7.8], [0.1, 3.1, 6.8], [0, 1.2, 1.0], [0, 1.2, 1.0], {
    exp: 1.5,
    x: { set: "hall", scene: "daughter", betiAt: "beti" },
    ov: [chip("CHAHIYE THA: BETA", "beta", { bg: "#1a3a6a", until: "beti" }), stamp("HUI BETI!", "beti", { size: 104, color: "#d0407a" })],
  }),
  charge: sh([0, 2.2, 7.8], [0, 2.0, 6.4], [0, 1.5, 0.8], [0, 1.5, 0.8], {
    exp: 1.6,
    shake: 0.015,
    x: { set: "hall", scene: "charge", gaddariAt: "gaddari", jhootheAt: "jhoothe" },
    ov: [stamp("GADDARI KA ILZAAM!", "gaddari", { size: 70, until: "jhoothe" }), chip("SHAYAD JHOOTHE", "jhoothe", { bg: "#1a5a2a" })],
  }),
  execution: sh([3.0, 2.2, 10], [2.2, 2.3, 8.2], [0, 2.0, 0], [0, 2.2, 0], {
    exp: 1.4,
    x: { set: "execution" },
    flash: "sir",
    cut: { at: "sir", p: [[3.8, 0.9, 5.6], [3.4, 0.8, 5.1]], l: [[0.8, 3.3, -0.9], [0.8, 3.7, -0.9]], x: { raise: true }, exp: 1.5 },
    ov: [date("1536", "SAN", "1536", { until: "sir" }), tag("TOWER OF LONDON", "tower", { size: 52, until: "sir" }), stamp("SIR KALAM!", "kaat", { size: 110 })],
  }),
  eleven: sh([0, 2.0, 6.4], [0, 2.0, 5.0], [0, 1.8, -1.6], [0, 1.9, -1.6], {
    exp: 1.5,
    x: { set: "hall", scene: "wedding", shaadiAt: "shaadi" },
    ov: [stamp("SIRF 11 DIN BAAD!", "gyarah", { size: 78, until: "shaadi" }), tag("JANE SEYMOUR SE SHAADI", "shaadi", { size: 44 })],
  }),
  ghost: sh([-1.7, 1.0, 5.6], [-1.2, 1.1, 4.5], [0, 1.6, 0], [0, 1.6, 0], {
    exp: 1.2,
    x: { ghostAt: "aatma", head: "on" },
    cut: { at: "sir", p: [[0.9, 1.6, 5.0], [0.7, 1.5, 4.2]], l: [[0, 1.35, 0], [0, 1.35, 0.1]], x: { head: "held" } },
    ov: [chip("KEHTE HAIN...", "kehte", { bg: PURPLE, until: "aatma" }), stamp("AATMA!", "aatma", { size: 120, until: "kabhi" }), stamp("SIR HAATH MEIN!", "sir", { size: 84 })],
  }),
  sentry: sh([-0.6, 2.0, 10.6], [-0.7, 1.9, 9.4], [-0.9, 1.5, -2.2], [-0.9, 1.5, -2.2], {
    exp: 1.3,
    x: { set: "sentry" },
    flash: "aarpaar",
    cut: { at: "sangeen", p: [[0.2, 1.7, 6.4], [0.1, 1.6, 5.5]], l: [[0.1, 1.3, -2.2], [0.1, 1.3, -2.2]] },
    ov: [chip("KISSA HAI...", "kissa", { bg: PURPLE, until: "pehredaar" }), date("1864", "SAN", "1864", { until: "aarpaar" }), tag("PEHREDAAR", "pehredaar", { size: 54, until: "sangeen" }), stamp("AARPAAR!", "aarpaar", { size: 120 })],
  }),
  faint: sh([-0.7, 2.7, 0.6], [-0.4, 2.4, -0.1], [1.3, 0.35, -2.45], [1.3, 0.35, -2.45], {
    exp: 1.3,
    x: { set: "sentry", faint: true },
    cut: { at: "court", p: [[2.9, 2.5, 6.8], [2.5, 2.4, 6.0]], l: [[-0.9, 1.3, -0.4], [-0.9, 1.3, -0.4]], x: { set: "martial", pointAt: "dekhi" }, exp: 1.5 },
    ov: [stamp("BEHOSH!", "behosh", { size: 120, until: "court" }), chip("COURT MARSHAL", "court", { bg: "#1a2a4a", until: "dekhi" }), stamp("DOOSRON NE BHI DEKHI!", "dekhi", { size: 62 })],
  }),
  twist: sh([0, 2.4, 5.6], [0, 2.3, 4.4], [0, 2.0, -3.8], [0, 2.1, -3.8], {
    exp: 1.5,
    x: { set: "hall", scene: "twist", saalAt: "saal" },
    ov: [chip("AUR TWIST?", "twist", { bg: "#5a1a6a", until: "elizabeth" }), tag("QUEEN ELIZABETH I", "elizabeth", { size: 54, until: "44" }), stamp("44 SAAL RAAJ!", "44", { size: 96 }), chip("1558 SE 1603", "raaj", { y: 800, bg: "#7a5a10" })],
  }),
  cta: sh([2.6, 1.5, 10], [2.0, 1.6, 8.6], [0, 2.6, -2], [0, 2.6, -2], { exp: 1.2, x: { far: true, head: "held" }, ov: [cta("HAAN!", "KABHI NAHI")] }),
});

const short = makeShort({
  timeline: TL,
  scenes: SCENES,
  audio: "tower-of-london/mix.m4a",
  line1: "TOWER OF LONDON",
  line2: "BINA SIR KI RANI",
  nudge: "queen",
  nudgeY: 1200,
  fx: <HauntFX flashes={[at("hook", 2.5), at("ghost", 1.45), at("faint", 4.7)]} tint="#0a1020" strength={0.9} />,
});
export const TowerOfLondon = short.Ep;
export const towerOfLondonFrames = short.total;
