import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { BP, Bean, BeanLook } from "../../components/three/Bean";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { rand, SkyDome, softTexture, Stars, textTexture } from "../../components/three/World";
import { lerp, Timeline } from "../../lib/util";
import timelineJson from "../../data/titanic.timeline.json";
import { Moon, Sea } from "../bhootiya-5/Worlds";

const HULL = "#141418";
const WHITE = "#f2f0ea";
const BUFF = "#d8a040";
const RICH: BeanLook = { body: "#14141a", legs: "#14141a", hat: "hair", hatColor: "#3a2a1a", skin: "#f0d0b8" };
const LADY: BeanLook = { body: "#8a1a3a", legs: "#8a1a3a", hat: "hair", hatColor: "#6a3a1a", coat: true, skin: "#f0d0b8" };
const POOR: BeanLook = { body: "#6a5a4a", legs: "#4a3a2a", hat: "cap", hatColor: "#3a3028", skin: "#e0b890" };

const Box: React.FC<{ p: V3; s: V3; c?: string; e?: string; ei?: number; r?: V3 }> = ({ p, s, c = WHITE, e, ei = 0, r = [0, 0, 0] }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.7} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);

/** Ocean liner, bow at +x, length ~26. `cut` removes the near hull side and shows three decks. */
const Liner: React.FC<{ cut?: boolean; lights?: boolean; flood?: number; boats?: number }> = ({ cut, lights = true, flood = 0, boats = 16 }) => {
  const ports = useMemo(() => new Array(40).fill(0).map((_, i) => i), []);
  return (
    <group>
      {!cut && <Box p={[0, 1.3, 0]} s={[24, 2.6, 2.8]} c={HULL} />}
      {cut && (
        <>
          <Box p={[0, 0.1, 0]} s={[24, 0.2, 2.8]} c={HULL} />
          <Box p={[0, 1.3, -1.35]} s={[24, 2.6, 0.1]} c={HULL} />
          <Box p={[0, 1.3, -1.28]} s={[23.6, 2.5, 0.02]} c="#9a8a72" />
          {[0.9, 1.8].map((y) => (
            <Box key={y} p={[0, y, 0]} s={[24, 0.08, 2.7]} c="#6a5a4a" />
          ))}
          {/* first class (top): warm lounge */}
          <Box p={[-4, 2.55, -1.2]} s={[10, 0.6, 0.05]} c="#8a5a2a" e="#ffb060" ei={0.3} />
          {[-7, -4, -1].map((x) => (
            <mesh key={x} position={[x, 2.45, 0]}>
              <sphereGeometry args={[0.12, 10, 8]} />
              <meshBasicMaterial color="#fff0b0" toneMapped={false} />
            </mesh>
          ))}
          <pointLight position={[-4, 2.4, 1.2]} color="#ffc070" intensity={22} distance={10} />
          {/* third class (bottom): bunks + gate */}
          {[3, 5, 7, 9].map((x) => (
            <group key={x}>
              <Box p={[x, 0.45, -0.9]} s={[1.4, 0.06, 0.7]} c="#7a6a5a" />
              <Box p={[x, 0.8, -0.9]} s={[1.4, 0.06, 0.7]} c="#7a6a5a" />
            </group>
          ))}
          {new Array(8).fill(0).map((_, i) => (
            <mesh key={i} position={[1.2, 0.5, -1.2 + i * 0.34]}>
              <cylinderGeometry args={[0.02, 0.02, 0.8, 5]} />
              <meshStandardMaterial color="#2a2a2a" metalness={0.8} />
            </mesh>
          ))}
          <pointLight position={[5, 0.7, 1.4]} color="#c8d8a0" intensity={30} distance={10} />
          <pointLight position={[8, 0.7, 1.4]} color="#c8d8a0" intensity={20} distance={8} />
          {flood > 0 && (
            <mesh position={[4, 0.2 + flood * 0.35, 0]}>
              <boxGeometry args={[14, flood * 0.7, 2.6]} />
              <meshStandardMaterial color="#2a5a8a" transparent opacity={0.7} />
            </mesh>
          )}
        </>
      )}
      <Box p={[0, 2.75, 0]} s={[24.2, 0.3, 2.9]} c={WHITE} />
      <mesh position={[12.6, 1.4, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.02, 1.45, 1.6, 3]} />
        <meshStandardMaterial color={HULL} />
      </mesh>
      <Box p={[-1, 3.4, 0]} s={[17, 1.0, 2.4]} c={WHITE} />
      <Box p={[-1, 4.2, 0]} s={[13, 0.6, 2.0]} c={WHITE} />
      <Box p={[6.6, 4.4, 0]} s={[1.4, 0.8, 1.8]} c={WHITE} />
      {[4.4, 1.6, -1.2, -4.0].map((x) => (
        <group key={x} position={[x, 5.6, 0]} rotation={[0, 0, 0.12]}>
          <mesh>
            <cylinderGeometry args={[0.42, 0.42, 2.4, 16]} />
            <meshStandardMaterial color={BUFF} />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <cylinderGeometry args={[0.43, 0.43, 0.35, 16]} />
            <meshStandardMaterial color="#111" />
          </mesh>
        </group>
      ))}
      {[10, -9].map((x) => (
        <mesh key={x} position={[x, 6, 0]}>
          <cylinderGeometry args={[0.05, 0.06, 7, 6]} />
          <meshStandardMaterial color="#3a2a1a" />
        </mesh>
      ))}
      {!cut &&
        ports.map((i) => (
          <mesh key={i} position={[-11 + (i % 20) * 1.15, 1.2 + Math.floor(i / 20) * 0.7, 1.41]}>
            <circleGeometry args={[0.07, 8]} />
            <meshBasicMaterial color={lights ? "#ffe0a0" : "#1a1a1a"} toneMapped={false} />
          </mesh>
        ))}
      {new Array(boats).fill(0).map((_, i) => (
        <mesh key={`b${i}`} position={[-7 + (i % 8) * 1.5, 4.05, i < 8 ? 1.05 : -1.05]}>
          <boxGeometry args={[1.1, 0.3, 0.4]} />
          <meshStandardMaterial color={WHITE} />
        </mesh>
      ))}
      {lights && <pointLight position={[0, 5, 3]} color="#ffd8a0" intensity={16} distance={20} />}
    </group>
  );
};

const Iceberg: React.FC<{ position: V3; s?: number }> = ({ position, s = 1 }) => {
  const chunks = useMemo(() => new Array(9).fill(0).map((_, i) => ({ x: (rand(i, 3) - 0.5) * 4, y: rand(i + 1, 3) * 5, z: (rand(i + 2, 3) - 0.5) * 4, r: 1.6 + rand(i + 3, 3) * 2 })), []);
  return (
    <group position={position} scale={s}>
      {chunks.map((c, i) => (
        <mesh key={i} position={[c.x, c.y, c.z]} rotation={[c.x, c.y, c.z]} castShadow>
          <dodecahedronGeometry args={[c.r, 0]} />
          <meshStandardMaterial color={i % 2 ? "#e8f4ff" : "#c8e4f4"} roughness={0.3} flatShading emissive="#4a7aa0" emissiveIntensity={0.15} />
        </mesh>
      ))}
    </group>
  );
};

const Ticket: React.FC<{ position: V3; kind: "first" | "third"; rot?: number }> = ({ position, kind, rot = 0 }) => {
  const f = useCurrentFrame();
  const tex = useMemo(
    () =>
      textTexture(
        kind === "first"
          ? [{ text: "1ST CLASS", size: 96, color: "#3a2a08" }, { text: "~62% BACHE", size: 70, color: "#1b5e20" }]
          : [{ text: "3RD CLASS", size: 96, color: "#2a2a2a" }, { text: "~25% BACHE", size: 70, color: "#b0101a" }],
        768,
        400,
        kind === "first" ? "#f0d890" : "#d8d4cc",
      ),
    [kind],
  );
  return (
    <group position={[position[0], position[1] + Math.sin(f / 18 + rot) * 0.15, position[2]]} rotation={[0, rot + Math.sin(f / 30) * 0.15, Math.sin(f / 25) * 0.05]}>
      <mesh>
        <boxGeometry args={[3.0, 1.6, 0.04]} />
        <meshStandardMaterial color={kind === "first" ? "#e8c860" : "#b8b4ac"} metalness={kind === "first" ? 0.4 : 0} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.025]}>
        <planeGeometry args={[2.9, 1.5]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
};

const Night: React.FC<{ calm?: boolean }> = () => (
  <>
    <fog attach="fog" args={["#0a1428", 40, 260]} />
    <SkyDome top="#02040c" horizon="#16244a" />
    <Stars />
    <Moon position={[-60, 40, -160]} size={18} />
    <ambientLight intensity={0.55} color="#8aa0d0" />
    <hemisphereLight args={["#8aa8ff", "#0a1020", 0.6]} />
    <directionalLight position={[-10, 15, -40]} intensity={1.1} color="#a8c0ff" />
    <directionalLight position={[20, 30, 30]} intensity={1.2} color="#d8e4ff" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}>
      <planeGeometry args={[1500, 1500]} />
      <meshStandardMaterial color="#08142a" roughness={0.25} metalness={0.4} />
    </mesh>
    <Sea color="#0c1c36" />
  </>
);

const World: React.FC<WP> = ({ f, t, x, ramp, after }) => {
  const tex = softTexture();
  if (x.set === "tickets") {
    return (
      <>
        <Night />
        <Ticket position={[0, 3.0, 0]} kind="first" rot={0.2} />
        <Ticket position={[0, 0.9, 0.4]} kind="third" rot={-0.2} />
      </>
    );
  }
  if (x.set === "water") {
    const shiver = Math.sin(f * 1.7) * 0.02;
    return (
      <>
        <Night />
        <group position={[shiver, -0.9, 0]}>
          <Bean position={[0, 0, 0]} rotY={0.2} scale={1.1} pose={{ ...BP.idle, la: [1.3, 0.9], ra: [1.3, -0.9], head: [0, -0.15] }} look={{ ...POOR, eyes: after(x.weakAt) ? "closed" : "wide" }} />
          <mesh position={[0, 1.55, 0]}>
            <boxGeometry args={[1.0, 0.7, 0.7]} />
            <meshStandardMaterial color="#f0ead8" />
          </mesh>
        </group>
        {[0, 1, 2].map((i) => {
          const q = ((f * 0.03 + i / 3) % 1);
          return (
            <sprite key={i} position={[0.2 + q * 0.5, 1.6 + q * 1.2, 0.6]} scale={[0.4 + q, 0.4 + q, 1]}>
              <spriteMaterial map={tex} color="#e8f0ff" transparent opacity={0.5 * (1 - q)} depthWrite={false} />
            </sprite>
          );
        })}
        <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.7, 0.95 + 0.05 * Math.sin(f / 5), 32]} />
          <meshBasicMaterial color="#c8e0ff" transparent opacity={0.35} />
        </mesh>
        {/* thermometer */}
        <group position={[1.9, 1.4, 0]}>
          <mesh>
            <cylinderGeometry args={[0.1, 0.1, 2.2, 12]} />
            <meshStandardMaterial color="#e8f0f8" transparent opacity={0.6} />
          </mesh>
          <mesh position={[0, -1.15 + (1 - ramp(x.coldAt, 60)) * 0.6, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.3 + (1 - ramp(x.coldAt, 60)) * 1.2, 10]} />
            <meshBasicMaterial color="#2a8aff" toneMapped={false} />
          </mesh>
          <mesh position={[0, -1.2, 0]}>
            <sphereGeometry args={[0.16, 12, 10]} />
            <meshBasicMaterial color="#2a8aff" toneMapped={false} />
          </mesh>
        </group>
      </>
    );
  }
  if (x.set === "toll") {
    return (
      <>
        <Night />
        {new Array(22).fill(0).map((_, i) => (
          <mesh key={i} position={[(rand(i, 4) - 0.5) * 30, 0.05 + Math.sin(f / 15 + i) * 0.05, (rand(i + 1, 4) - 0.5) * 30]} rotation={[0, rand(i + 2, 4) * 3, 0]}>
            <boxGeometry args={[i % 3 ? 0.8 : 0.5, 0.12, i % 3 ? 0.3 : 0.5]} />
            <meshStandardMaterial color={i % 3 ? "#8a6a4a" : "#f0ead8"} />
          </mesh>
        ))}
        {[-8, 6].map((xx, i) => (
          <group key={i} position={[xx, 0.1, -10 - i * 4]}>
            <mesh>
              <boxGeometry args={[2.4, 0.5, 1]} />
              <meshStandardMaterial color={WHITE} />
            </mesh>
            <pointLight position={[0, 1, 0]} color="#ffb060" intensity={6} distance={8} />
            <sprite position={[0, 0.9, 0]} scale={[0.5, 0.5, 1]}>
              <spriteMaterial map={tex} color="#ffb060" transparent opacity={0.9} depthWrite={false} toneMapped={false} />
            </sprite>
          </group>
        ))}
      </>
    );
  }
  // ship sets
  const sinkK = x.sink === true ? Math.min(1, t * 0.8) : 0;
  const hit = ramp(x.hitAt, 10);
  const speed = x.moving === true ? t : 0;
  const lower = x.lower === true ? Math.min(1, t * 1.2) : 0;
  return (
    <>
      <Night />
      {x.iceberg === true && <Iceberg position={[22 - speed * 4, 0, 4.5]} s={1.1} />}
      {sinkK === 0 ? (
        <group position={[x.moving === true ? lerp(-6, 0, speed) : 0, 0, 0]} rotation={[hit * 0.03, 0, 0]}>
          <Liner cut={x.cut === true} flood={x.flood === true ? Math.min(1, t * 1.3) : 0} boats={x.lower === true ? 15 : 16} />
          {x.cut === true && x.firstPeople === true &&
            [-7, -5.5, -3, -1.5].map((bx, i) => <Bean key={i} position={[bx, 1.86, 0.4]} rotY={0.4} scale={0.5} pose={i % 2 ? BP.cheer : BP.idle} look={i % 2 ? LADY : RICH} />)}
          {x.cut === true && x.thirdPeople === true &&
            new Array(10).fill(0).map((_, i) => <Bean key={`p${i}`} position={[2 + (i % 5) * 1.6, 0.2, 0.3 - Math.floor(i / 5) * 0.6]} rotY={0.3} scale={0.42} pose={x.flood === true ? BP.shock : BP.idle} look={POOR} />)}
          {lower > 0 && (
            <group position={[1.5, lerp(4.05, 0.1, lower), 1.9]} scale={1.6}>
              <mesh>
                <boxGeometry args={[1.6, 0.4, 0.6]} />
                <meshStandardMaterial color={WHITE} />
              </mesh>
              {[-0.4, 0.4].map((bx) => (
                <Bean key={bx} position={[bx, 0.2, 0]} scale={0.32} pose={BP.sit} look={RICH} />
              ))}
              {[-0.7, 0.7].map((rx) => (
                <mesh key={`r${rx}`} position={[rx, (4.05 - lerp(4.05, 0.1, lower)) / 2 + 0.2, 0]}>
                  <cylinderGeometry args={[0.01, 0.01, 4.05 - lerp(4.05, 0.1, lower), 4]} />
                  <meshStandardMaterial color="#d8c8a0" />
                </mesh>
              ))}
            </group>
          )}
          {hit > 0 && hit < 1 &&
            new Array(10).fill(0).map((_, i) => (
              <mesh key={`h${i}`} position={[10 + rand(i, 2) * 2, 1 + hit * 3 * rand(i + 1, 2), 1.6 + rand(i + 2, 2)]}>
                <dodecahedronGeometry args={[0.15, 0]} />
                <meshStandardMaterial color="#e8f4ff" />
              </mesh>
            ))}
        </group>
      ) : (
        <group>
          {/* bow section sinking */}
          <group position={[6, -sinkK * 5, 0]} rotation={[0, 0, -0.25 - sinkK * 0.6]}>
            <group position={[-6, 0, 0]}>
              <mesh position={[6, 1.3, 0]}>
                <boxGeometry args={[12, 2.6, 2.8]} />
                <meshStandardMaterial color={HULL} />
              </mesh>
              <mesh position={[5.5, 3.4, 0]}>
                <boxGeometry args={[9, 1, 2.4]} />
                <meshStandardMaterial color={WHITE} />
              </mesh>
            </group>
          </group>
          {/* stern rising, then going down */}
          <group position={[-4, 3 - sinkK * 6, 0]} rotation={[0, 0, Math.min(1.4, 0.4 + sinkK * 1.8)]}>
            <pointLight position={[-4, 4, 4]} color="#c8d8ff" intensity={20} distance={20} />
            <mesh position={[-5, 1.3, 0]}>
              <boxGeometry args={[10, 2.6, 2.8]} />
              <meshStandardMaterial color={HULL} />
            </mesh>
            <mesh position={[-4.5, 3.2, 0]}>
              <boxGeometry args={[8, 1, 2.4]} />
              <meshStandardMaterial color={WHITE} />
            </mesh>
            {[-3, -6].map((fx) => (
              <mesh key={fx} position={[fx, 4.8, 0]}>
                <cylinderGeometry args={[0.42, 0.42, 2.2, 14]} />
                <meshStandardMaterial color={BUFF} />
              </mesh>
            ))}
          </group>
          {new Array(16).fill(0).map((_, i) => {
            const q = ((f * 0.03 + i / 16) % 1);
            return (
              <sprite key={i} position={[(rand(i, 3) - 0.5) * 10, q * 6, (rand(i + 1, 3) - 0.5) * 4]} scale={[2 + q * 3, 2 + q * 3, 1]}>
                <spriteMaterial map={tex} color="#c8d8e8" transparent opacity={0.4 * (1 - q)} depthWrite={false} />
              </sprite>
            );
          })}
        </group>
      )}
    </>
  );
};

export const SCENES = makeScenes(World, {
  hook: sh([30, 4, 22], [24, 3.2, 16], [2, 3, 0], [4, 3, 0], { entry: false, exp: 1.3, x: { moving: true, iceberg: true }, cut: { at: "ticket", p: [[0, 2, 9.5], [0, 2, 8.6]], l: [[0, 1.9, 0], [0, 1.9, 0]], x: { set: "tickets" } }, ov: [date("1912", "SAN", "1912"), stamp("TICKET = ZINDAGI?", "ticket", { size: 74 })] }),
  iceberg: sh([34, 8, 26], [29, 6, 20], [10, 2, 0], [14, 2, 2], { exp: 1.3, x: { moving: true, iceberg: true, hitAt: "takraaya" }, flash: "takraaya", ov: [chip("14 APRIL, RAAT 11:40", "chaudah", { bg: "#1a2a4a", until: "himkhand" }), stamp("TAKKAR!", "takraaya", { size: 120 })] }),
  boats: sh([-5, 9, 15], [-3, 8, 12.5], [-1, 3.5, 0], [-1, 3.5, 0], { exp: 1.3, x: {}, ov: [stamp("2224 LOG", "2224", { size: 96, until: "1178" }), stamp("BOATS: SIRF 1178!", "1178", { size: 80 })] }),
  first: sh([-4, 1.9, 7.4], [-4, 1.9, 5.8], [-4, 1.7, 0], [-4, 1.7, 0], { exp: 1.35, x: { cut: true, firstPeople: true, thirdPeople: true }, ov: [tag("1ST CLASS", "first", { size: 60, until: "62" }), stamp("~62% BACHE", "62", { size: 96, color: "#1b8a3a" })] }),
  third: sh([4.5, 0.65, 6.0], [4.8, 0.6, 4.6], [5.2, 0.45, 0], [5.4, 0.45, 0], { exp: 1.35, x: { cut: true, thirdPeople: true, flood: true }, ov: [tag("3RD CLASS", "third", { size: 60, until: "25" }), stamp("~25% BACHE", "25", { size: 96, until: "pahunch" }), chip("UPAR TAK PAHUNCH HI NAHI PAAYE", "pahunch", { bg: "#3a1a1a" })] }),
  half: sh([6, 3, 7], [4.5, 2.4, 5.5], [1.5, 2, 1.9], [1.5, 1, 1.9], { exp: 1.3, x: { lower: true }, ov: [stamp("AADHI KHAALI!", "aadhi", { size: 96 })] }),
  sink: sh([0, 4, 34], [0, 3, 28], [0, 3, 0], [0, 0, 0], { exp: 1.3, shake: 0.08, x: { sink: true }, ov: [chip("RAAT 2:20", "bees", { bg: "#1a2a4a", until: "tukdon" }), stamp("DO TUKDE!", "tukdon", { size: 110 })] }),
  water: sh([0.9, 1.6, 5.8], [0.6, 1.5, 4.8], [0.6, 1.0, 0], [0.6, 1.0, 0], { exp: 1.4, shake: 0.02, x: { set: "water", coldAt: "minus", weakAt: "jawaab" }, ov: [stamp("-2°C PAANI", "minus", { size: 96, until: "jhatka" }), chip("COLD SHOCK", "jhatka", { bg: "#0a3a6a", until: "jawaab" }), stamp("SHAREER JAWAB DE DETA", "jawaab", { size: 60 })] }),
  toll: sh([0, 6, 18], [0, 4, 14], [0, 0, -4], [0, 0, -6], { exp: 1.4, x: { set: "toll" }, ov: [stamp("1500+ ZINDAGIYAN", "dedh", { size: 80 })] }),
  cta: sh([0, 2, 9.5], [0, 2, 8.6], [0, 1.9, 0], [0, 1.9, 0], { exp: 1.3, x: { set: "tickets" }, ov: [cta("1ST CLASS", "3RD CLASS")] }),
});

const short = makeShort({ timeline: timelineJson as Timeline, scenes: SCENES, audio: "titanic/mix.m4a", line1: "AGAR AAP TITANIC", line2: "PAR HOTE...", nudge: "boats" });
export const Titanic = short.Ep;
export const titanicFrames = short.total;
