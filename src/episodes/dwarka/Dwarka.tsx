import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { BP, Bean, BeanLook, BeanPose } from "../../components/three/Bean";
import { Temple } from "../../components/three/Desert3D";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { rand, SkyDome, softTexture, textTexture } from "../../components/three/World";
import { lerp, Timeline } from "../../lib/util";
import timelineJson from "../../data/dwarka.timeline.json";
import { DayLights, Sea } from "../bhootiya-5/Worlds";

const GOLD = "#e0b030";
const DIVER: BeanLook = { body: "#14161e", legs: "#14161e", hat: "beanie", hatColor: "#14161e", skin: "#c98e6a", glasses: true };

const Box: React.FC<{ p: V3; s: V3; c?: string; r?: V3; e?: string; ei?: number }> = ({ p, s, c = "#8a8a7a", r = [0, 0, 0], e, ei = 0 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={1} flatShading emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);

/** Diver swimming horizontally (head towards +x) with a yellow tank and kicking legs. */
const Diver: React.FC<{ position: V3; rotY?: number; seed?: number; torch?: boolean }> = ({ position, rotY = 0, seed = 0, torch = true }) => {
  const f = useCurrentFrame() + seed * 9;
  const k = Math.sin(f / 5);
  const pose: BeanPose = { ...BP.idle, la: [2.9, 0.25], ra: [torch ? 2.2 : 2.9, -0.25], ll: 0.35 * k, rl: -0.35 * k, head: [0, -0.5] };
  const tex = softTexture();
  return (
    <group position={[position[0], position[1] + Math.sin(f / 20) * 0.15, position[2]]} rotation={[0, rotY, 0]}>
      <group rotation={[0, 0, -Math.PI / 2 + 0.15]}>
        <Bean position={[0, -1.1, 0]} scale={0.9} pose={pose} look={DIVER} />
        <mesh position={[0, -0.05, -0.42]}>
          <capsuleGeometry args={[0.16, 0.6, 6, 10]} />
          <meshStandardMaterial color="#f0c020" metalness={0.4} roughness={0.4} />
        </mesh>
        {[-0.14, 0.14].map((x) => (
          <mesh key={x} position={[x, -1.85, 0.05 + k * 0.08 * (x > 0 ? 1 : -1)]} rotation={[0.2, 0, 0]}>
            <boxGeometry args={[0.18, 0.5, 0.04]} />
            <meshStandardMaterial color="#1a6ac0" />
          </mesh>
        ))}
      </group>
      {torch && (
        <>
          <mesh position={[1.4, 0.2, 0.3]}>
            <sphereGeometry args={[0.06, 8, 6]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
          <spotLight position={[1.4, 0.2, 0.3]} angle={0.5} penumbra={0.6} intensity={40} distance={14} color="#e8f4ff" target-position={[4, -2, 0]} />
        </>
      )}
      {[0, 1, 2].map((i) => {
        const q = ((f * 0.02 + i * 0.33) % 1);
        return (
          <sprite key={i} position={[0.7 + Math.sin(i + f / 7) * 0.1, 0.4 + q * 4, 0.1]} scale={[0.12 + q * 0.1, 0.12 + q * 0.1, 1]}>
            <spriteMaterial map={tex} color="#e8f8ff" transparent opacity={0.8 * (1 - q)} depthWrite={false} />
          </sprite>
        );
      })}
    </group>
  );
};

const Anchor: React.FC<{ position: V3; r?: number; s?: number }> = ({ position, r = 0, s = 1 }) => (
  <group position={position} rotation={[0.1, r, 0.08]} scale={s}>
    <mesh position={[0, 0.9, 0]} castShadow>
      <cylinderGeometry args={[0.55, 0.85, 1.9, 3]} />
      <meshStandardMaterial color="#7a7a6a" roughness={1} flatShading />
    </mesh>
    <mesh position={[0, 1.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.16, 0.06, 6, 14]} />
      <meshStandardMaterial color="#2a2a24" />
    </mesh>
  </group>
);

const Pot: React.FC<{ position: V3; r?: number; tilt?: number }> = ({ position, r = 0, tilt = 0.9 }) => (
  <group position={position} rotation={[tilt, r, 0]}>
    <mesh>
      <sphereGeometry args={[0.32, 14, 10]} />
      <meshStandardMaterial color="#9a5a32" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.36, 0]}>
      <cylinderGeometry args={[0.12, 0.16, 0.22, 12]} />
      <meshStandardMaterial color="#8a4a2a" roughness={0.9} />
    </mesh>
  </group>
);

/** Golden city of legend: palaces, domes, a tall shikhara. */
const GoldenCity: React.FC<{ glow?: number; op?: number }> = ({ glow = 0.4, op = 1 }) => {
  const blocks = useMemo(
    () =>
      new Array(22).fill(0).map((_, i) => ({ x: (rand(i, 3) - 0.5) * 50, z: -(rand(i + 1, 3) * 30), w: 3 + rand(i + 2, 3) * 4, h: 3 + rand(i + 3, 3) * 7, dome: i % 3 !== 0 })),
    [],
  );
  const mat = <meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.35} emissive="#a06a10" emissiveIntensity={glow} transparent={op < 1} opacity={op} />;
  return (
    <group>
      {blocks.map((b, i) => (
        <group key={i} position={[b.x, 0, b.z]}>
          <mesh position={[0, b.h / 2, 0]} castShadow>
            <boxGeometry args={[b.w, b.h, b.w]} />
            {mat}
          </mesh>
          {b.dome ? (
            <mesh position={[0, b.h, 0]}>
              <sphereGeometry args={[b.w * 0.42, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              {mat}
            </mesh>
          ) : (
            <mesh position={[0, b.h + b.w * 0.6, 0]}>
              <coneGeometry args={[b.w * 0.5, b.w * 1.2, 4]} />
              {mat}
            </mesh>
          )}
        </group>
      ))}
      <mesh position={[0, 9, -14]}>
        <coneGeometry args={[4, 18, 8]} />
        {mat}
      </mesh>
    </group>
  );
};

const Underwater: React.FC<{ x: WP["x"]; f: number; t: number }> = ({ x, f, t }) => {
  const tex = softTexture();
  const bed = useMemo(() => {
    const g = new THREE.PlaneGeometry(140, 140, 70, 70);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i);
      const Z = p.getZ(i);
      p.setY(i, Math.sin(X * 0.1) * 0.8 + Math.cos(Z * 0.12) * 0.7 + Math.sin((X - Z) * 0.3) * 0.25);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const walls = useMemo(
    () =>
      new Array(26).fill(0).map((_, i) => {
        const row = i % 3;
        return { x: -12 + Math.floor(i / 3) * 3 + rand(i, 5) * 0.6, z: -4 - row * 3.2 + rand(i + 1, 5), h: 0.6 + rand(i + 2, 5) * 1.6, r: (rand(i + 3, 5) - 0.5) * 0.3 };
      }),
    [],
  );
  const fish = useMemo(() => new Array(24).fill(0).map((_, i) => ({ a: rand(i, 8) * Math.PI * 2, r: 7 + rand(i + 1, 8) * 4, y: 2.5 + rand(i + 2, 8) * 3, s: rand(i + 3, 8) })), []);
  return (
    <>
      <color attach="background" args={["#04324a"]} />
      <fog attach="fog" args={["#06506a", 8, 62]} />
      <ambientLight intensity={0.9} color="#6ac8d8" />
      <hemisphereLight args={["#9ae8ff", "#0a2a2a", 0.9]} />
      <directionalLight position={[4, 30, 6]} intensity={0.8} color="#c8f0ff" />
      <mesh geometry={bed} position={[0, -0.5, 0]} receiveShadow>
        <meshStandardMaterial color="#b8a878" roughness={1} flatShading />
      </mesh>
      {/* god rays */}
      {new Array(7).fill(0).map((_, i) => (
        <mesh key={i} position={[-12 + i * 4 + Math.sin(f / 60 + i) * 0.8, 9, -6 + (i % 3) * 3]} rotation={[0, 0, 0.25 + Math.sin(f / 80 + i) * 0.04]}>
          <coneGeometry args={[1.6, 22, 12, 1, true]} />
          <meshBasicMaterial color="#c8f4ff" transparent opacity={0.07} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {x.ruins !== false &&
        walls.map((w, i) => (
          <Box key={i} p={[w.x, w.h / 2 - 0.4, w.z]} s={[2.6, w.h, 0.9]} r={[0, w.r, 0]} c={i % 2 ? "#7a7a68" : "#6a6e5e"} />
        ))}
      {x.anchors === true && (
        <>
          <Anchor position={[-3, -0.3, 1]} r={0.4} />
          <Anchor position={[2.6, -0.3, 0.2]} r={-0.6} s={0.85} />
          <Anchor position={[5.4, -0.3, -1.6]} r={1.2} s={0.95} />
        </>
      )}
      {x.pots === true && (
        <>
          <Pot position={[0.2, 0, 2.2]} r={0.5} />
          <Pot position={[1.1, 0, 2.6]} r={2} tilt={1.4} />
          <Pot position={[-1.4, 0, 2.9]} r={1} tilt={0.3} />
        </>
      )}
      {x.gold === true && (
        <group position={[0, -1.5, -26]} scale={0.7}>
          <GoldenCity glow={1.4} op={0.7 + 0.1 * Math.sin(f / 20)} />
        </group>
      )}
      {x.divers === true && (
        <>
          <Diver position={[lerp(-1, 5, t), 2.6, -2]} rotY={-0.2} seed={0} />
          <Diver position={[lerp(-3, 3, t), 3.8, -4]} rotY={-0.1} seed={2} />
        </>
      )}
      {fish.map((fi, i) => {
        const a = fi.a + f * 0.01 * (0.6 + fi.s);
        return (
          <mesh key={`f${i}`} position={[Math.cos(a) * fi.r, fi.y, Math.sin(a) * fi.r - 12]} rotation={[0, -a, 0]} scale={[0.2, 0.08, 0.05]}>
            <sphereGeometry args={[1, 8, 6]} />
            <meshStandardMaterial color={i % 3 ? "#d8e0e8" : "#f0c040"} metalness={0.6} roughness={0.3} />
          </mesh>
        );
      })}
      {new Array(30).fill(0).map((_, i) => (
        <sprite key={`p${i}`} position={[(rand(i, 4) - 0.5) * 30, ((rand(i + 1, 4) * 12 + f * 0.01) % 12), (rand(i + 2, 4) - 0.5) * 20]} scale={[0.1, 0.1, 1]}>
          <spriteMaterial map={tex} color="#e8f8ff" transparent opacity={0.5} depthWrite={false} />
        </sprite>
      ))}
    </>
  );
};

const Coast: React.FC<{ x: WP["x"]; f: number; t: number; ramp: WP["ramp"] }> = ({ x, f, t, ramp }) => {
  const sunset = x.sunset === true || x.city === true;
  const flood = ramp(x.floodAt, 40);
  const label = x.boat === "nio" ? "NIO" : "ASI";
  const asi = useMemo(() => textTexture([{ text: label, size: 140, color: "#ffffff" }], 512, 200, label === "NIO" ? "#1a6a4a" : "#1a4a8a"), [label]);
  return (
    <>
      <fog attach="fog" args={[sunset ? "#e0a070" : "#bfe0f0", 60, 380]} />
      <SkyDome top={sunset ? "#3a2a6a" : "#3d8fd8"} horizon={sunset ? "#ffa060" : "#dff0f8"} />
      <DayLights warm={sunset} sun={sunset ? [-80, 20, -100] : [50, 60, 30]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}>
        <planeGeometry args={[1500, 1500]} />
        <meshStandardMaterial color={sunset ? "#2a4a7a" : "#1a7aa8"} roughness={0.4} metalness={0.2} />
      </mesh>
      <Sea color={sunset ? "#3a5a8a" : "#2a8ab8"} />
      <mesh position={[0, 0, 30]} receiveShadow>
        <boxGeometry args={[300, 0.8, 60]} />
        <meshStandardMaterial color="#e0cc9a" roughness={1} />
      </mesh>
      {x.city === true ? (
        <group position={[0, lerp(0.4, -14, flood), 8]}>
          <GoldenCity glow={0.5} />
        </group>
      ) : (
        <Temple position={[0, 0.4, 14]} scale={1.1} stone="#d8c8a0" trim="#a8885a" glow={0.15} />
      )}
      {x.city === true && flood > 0 && (
        <mesh position={[0, lerp(-2, 14, flood), -6 + flood * 10]} rotation={[0, 0, 0]}>
          <boxGeometry args={[120, 20, 8]} />
          <meshStandardMaterial color="#2a6a9a" transparent opacity={0.85} roughness={0.2} metalness={0.3} />
        </mesh>
      )}
      {(x.boat === true || x.boat === "nio") && (
        <group position={[lerp(-14, -4, t), 0.2 + Math.sin(f / 15) * 0.15, -6]} rotation={[0, 0.2, Math.sin(f / 18) * 0.04]}>
          <mesh castShadow>
            <boxGeometry args={[8, 1.4, 3]} />
            <meshStandardMaterial color="#f2f2f2" />
          </mesh>
          <mesh position={[-1, 1.4, 0]}>
            <boxGeometry args={[3, 1.4, 2.4]} />
            <meshStandardMaterial color="#e8e8e8" />
          </mesh>
          <mesh position={[-1, 1.4, 1.22]}>
            <planeGeometry args={[2.2, 0.85]} />
            <meshBasicMaterial map={asi} />
          </mesh>
          <Bean position={[2.4, 0.7, 0.4]} rotY={-1.4} scale={0.85} pose={BP.point} look={DIVER} />
          <Bean position={[3.2, 0.7, -0.5]} rotY={-1.8} scale={0.85} pose={BP.hold} look={DIVER} />
        </group>
      )}
    </>
  );
};

/** Bet Dwarka excavation trench with grid strings and finds. */
const Dig: React.FC<{ f: number }> = ({ f }) => (
  <>
    <fog attach="fog" args={["#e8dcc0", 60, 260]} />
    <SkyDome top="#3d8fd8" horizon="#f0e6d0" />
    <DayLights warm sun={[40, 50, 30]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[300, 300]} />
      <meshStandardMaterial color="#c8a878" roughness={1} />
    </mesh>
    <mesh position={[0, -0.6, 0]} receiveShadow>
      <boxGeometry args={[8, 1.2, 6]} />
      <meshStandardMaterial color="#8a6a48" roughness={1} />
    </mesh>
    {[-2, 0, 2].map((x) => (
      <mesh key={`a${x}`} position={[x, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.03, 6]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    ))}
    {[-1.5, 0, 1.5].map((z) => (
      <mesh key={`b${z}`} position={[0, 0.06, z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 0.03]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    ))}
    {[
      [-2.6, -1],
      [1.2, 0.6],
      [2.8, -1.8],
    ].map(([x, z], i) => (
      <Pot key={i} position={[x, -0.05, z]} r={i} tilt={1.2} />
    ))}
    {new Array(6).fill(0).map((_, i) => (
      <mesh key={`c${i}`} position={[-1 + i * 0.4, 0.02, 1.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.1, 12]} />
        <meshStandardMaterial color="#b88a3a" metalness={0.7} roughness={0.3} emissive="#5a3a08" emissiveIntensity={0.3 + 0.2 * Math.sin(f / 6 + i)} />
      </mesh>
    ))}
    <Bean position={[-2.2, 0, 2.4]} rotY={1.0} scale={1} pose={BP.kneel} look={{ body: "#e8dcc0", legs: "#5a4a3a", hat: "ranger", hatColor: "#d8c890", skin: "#a8744e" }} />
    <Bean position={[2.4, 0, -0.6]} rotY={-1.2} scale={1} pose={BP.point} look={{ body: "#2a5a8a", legs: "#3a3a3a", hat: "cap", hatColor: "#f0f0f0", skin: "#b88462", held: "map" }} />
    <Temple position={[30, 0, -60]} scale={0.8} stone="#d8c8a0" trim="#a8885a" glow={0} />
  </>
);

const World: React.FC<WP> = ({ f, t, x, ramp }) => {
  if (x.set === "under") return <Underwater x={x} f={f} t={t} />;
  if (x.set === "dig") return <Dig f={f} />;
  return <Coast x={x} f={f} t={t} ramp={ramp} />;
};

export const SCENES = makeScenes(World, {
  hook: sh([6, 3.4, 12], [3.5, 2.6, 7.5], [0, 1.6, -8], [0, 2.4, -14], { entry: false, exp: 1.3, x: { set: "under", divers: true, gold: true, anchors: true }, ov: [chip("SAMANDAR KE NEECHE...", "samandar", { bg: "#0a3a5a", until: "dwarka" }), stamp("KRISHNA KI DWARKA?", "dwarka", { size: 80 })] }),
  legend: sh([0, 6, 50], [0, 4, 40], [0, 6, 0], [0, 4, 0], { x: { city: true, floodAt: "samandar" }, ov: [chip("MAHABHARAT KE ANUSAAR", "mahabharat", { bg: "#5a3a1a", until: "nigal" }), stamp("SAMANDAR NE NIGAL LI!", "nigal", { size: 70 })] }),
  rao: sh([-20, 6, 18], [-10, 3, 10], [-8, 1, -6], [-4, 0.5, -6], { x: { boat: "nio" }, ov: [date("1980s", "DASHAK", "1980"), tag("DR. S.R. RAO KI TEAM", "rao", { size: 46 })] }),
  found: sh([4, 2.4, 9], [1.6, 1.4, 5.5], [0, 0.4, 0], [0, 0.6, -1], { exp: 1.3, x: { set: "under", anchors: true, pots: true }, ov: [stamp("DEEWAREIN!", "deewarein", { size: 90, until: "langar" }), stamp("LANGAR!", "langar", { size: 100, until: "bartan" }), stamp("BARTAN!", "bartan", { size: 100 })] }),
  claim: sh([0, 4, 10], [0, 3, 4], [0, 2, -10], [0, 2, -22], { exp: 1.3, x: { set: "under", gold: true }, ov: [tag("S.R. RAO KA DAAVA", "rao", { size: 48, until: "dwarka" }), stamp("MAHABHARAT WALI?", "dwarka", { size: 80 })] }),
  debate: sh([-5, 2.2, 7], [-3.5, 1.8, 5], [0, 0.6, -2], [0, 0.6, -2], { exp: 1.3, x: { set: "under", anchors: true }, ov: [chip("KAI VAIGYANIK...", "vaigyanikon", { bg: "#3a3a3a", until: "umra" }), stamp("UMRA PAR SAWAAL", "umra", { size: 76, until: "pakke" }), chip("SABOOT PAKKE NAHI", "pakke", { bg: "#5a1010" })] }),
  asi: sh([-4, 4, 20], [-2, 2.4, 12], [-6, 1, -6], [-4, 1, -6], { x: { boat: true }, ov: [date("2025", "SAN", "2025"), chip("20 SAAL BAAD", "bees", { bg: "#1a4a8a", until: "asi" }), stamp("ASI GOTAKHOR!", "asi", { size: 86 })] }),
  now: sh([6, 5, 9], [4, 3.6, 7], [0, 0, 0], [0, 0, 0], { x: { set: "dig" }, ov: [tag("BET DWARKA KHUDAI", "bet", { size: 48, until: "do" }), stamp("~2000 SAAL PURANE NISHAAN", "do", { size: 58 })] }),
  truth: sh([2, 4.5, 11], [0.5, 3.6, 7], [0, 1.6, -6], [0, 2, -16], { exp: 1.3, x: { set: "under", divers: true, gold: true }, ov: [chip("PAKKA SABOOT?", "pakka", { bg: "#3a3a3a", until: "nahi" }), stamp("ABHI NAHI", "nahi", { size: 100, until: "2030" }), date("2030", "TAK", "2030")] }),
  cta: sh([0, 5, 12], [0, 3.5, 6], [0, 2, -20], [0, 3, -30], { exp: 1.3, x: { set: "under", gold: true }, ov: [cta("HAAN", "NAHI")] }),
});

const short = makeShort({ timeline: timelineJson as Timeline, scenes: SCENES, audio: "dwarka/mix.m4a", line1: "SAMANDAR KE NEECHE", line2: "KRISHNA KI DWARKA?", nudge: "rao" });
export const Dwarka = short.Ep;
export const dwarkaFrames = short.total;
