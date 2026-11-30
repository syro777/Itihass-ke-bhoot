import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { BP, Bean, BeanLook, walk } from "../../components/three/Bean";
import { HauntFX } from "../../components/three/Haunt";
import { Room } from "../../components/three/Mystery3D";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { Clouds, Mist, rand, SkyDome, softTexture, Stars, textTexture } from "../../components/three/World";
import { FPS, lerp, Timeline } from "../../lib/util";
import timelineJson from "../../data/poveglia.timeline.json";
import { DayLights, Fire, Moon, NightLights, Sea, Wisp } from "../bhootiya-5/Worlds";

const BRICK = "#8a5a44";
const BRICK_D = "#5a3a2c";
const PLAGUE_DOC: BeanLook = { body: "#141214", legs: "#141214", hat: "ranger", hatColor: "#0e0c0e", coat: true, skin: "#e8e0d0", eyes: "wide" };

const Box: React.FC<{ p: V3; s: V3; c?: string; r?: V3 }> = ({ p, s, c = BRICK, r = [0, 0, 0] }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={1} flatShading />
  </mesh>
);

const PlagueDoctor: React.FC<{ position: V3; rotY?: number; walking?: boolean }> = ({ position, rotY = 0, walking }) => {
  const f = useCurrentFrame();
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <Bean position={[0, 0, 0]} scale={1.1} pose={walking ? walk(f * 0.12, 0.35) : { ...BP.lantern, head: [0, 0.1] }} look={{ ...PLAGUE_DOC, held: walking ? "none" : "lantern" }} />
      <mesh position={[0, 1.95, 0.55]} rotation={[Math.PI / 2 - 0.25, 0, 0]}>
        <coneGeometry args={[0.14, 0.75, 10]} />
        <meshStandardMaterial color="#e8dcc0" roughness={0.8} />
      </mesh>
      {[-0.13, 0.13].map((x) => (
        <mesh key={x} position={[x, 2.12, 0.34]}>
          <sphereGeometry args={[0.07, 10, 8]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.8} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
};

const BellTower: React.FC<{ position: V3; swing: number; shadow: number }> = ({ position, swing, shadow }) => {
  const f = useCurrentFrame();
  return (
    <group position={position}>
      <Box p={[0, 8, 0]} s={[3, 16, 3]} />
      <Box p={[0, 16.3, 0]} s={[3.4, 0.4, 3.4]} c={BRICK_D} />
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[Math.sin((i * Math.PI) / 2) * 1.51, 17.5, Math.cos((i * Math.PI) / 2) * 1.51]} rotation={[0, (i * Math.PI) / 2, 0]}>
          <planeGeometry args={[1.4, 2.0]} />
          <meshBasicMaterial color="#050304" />
        </mesh>
      ))}
      {[
        [-1.35, -1.35],
        [1.35, -1.35],
        [-1.35, 1.35],
        [1.35, 1.35],
      ].map(([x, z], i) => (
        <Box key={i} p={[x, 17.5, z]} s={[0.4, 2.4, 0.4]} />
      ))}
      <mesh position={[0, 19.8, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.4, 2.8, 4]} />
        <meshStandardMaterial color="#5a4a3e" roughness={1} flatShading />
      </mesh>
      <group position={[0, 18.2, 0]} rotation={[0, 0, Math.sin(f / 7) * 0.5 * swing]}>
        <mesh position={[0, -0.5, 0]}>
          <cylinderGeometry args={[0.25, 0.55, 0.8, 14, 1, true]} />
          <meshStandardMaterial color="#6a5a2a" metalness={0.8} roughness={0.35} side={2} />
        </mesh>
      </group>
      {shadow > 0 && (
        <group position={[0, 16.5, 1.55]}>
          <mesh position={[0, 1.0, 0]} scale={[0.5, 1, 0.3]}>
            <capsuleGeometry args={[0.35, 0.9, 6, 10]} />
            <meshBasicMaterial color="#000" transparent opacity={shadow} />
          </mesh>
          {[-0.08, 0.08].map((x) => (
            <mesh key={x} position={[x, 1.75, 0.12]}>
              <sphereGeometry args={[0.035, 6, 6]} />
              <meshBasicMaterial color="#ff2020" transparent opacity={shadow} toneMapped={false} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

const Hospital: React.FC<{ position: V3; rotY?: number; flicker?: boolean }> = ({ position, rotY = 0, flicker }) => {
  const f = useCurrentFrame();
  const win = useMemo(() => new Array(20).fill(0).map((_, i) => ({ broken: rand(i, 7) > 0.55, lit: i === 7 })), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <Box p={[0, 3.2, 0]} s={[16, 6.4, 5]} c="#b8a48a" />
      <Box p={[0, 6.6, 0]} s={[16.4, 0.4, 5.4]} c="#6a5a4a" />
      {win.map((w, i) => {
        const col = i % 10;
        const row = Math.floor(i / 10);
        const on = w.lit && flicker && f % 37 > 4 && f % 11 !== 0;
        return (
          <mesh key={i} position={[-6.75 + col * 1.5, 1.8 + row * 2.8, 2.51]}>
            <planeGeometry args={[0.8, 1.4]} />
            <meshBasicMaterial color={on ? "#c8e8a0" : w.broken ? "#020202" : "#1a1e22"} toneMapped={false} />
          </mesh>
        );
      })}
      {[0, 1, 2, 3, 4].map((i) => (
        <Box key={`v${i}`} p={[-7 + i * 3.4, 3.4 - (i % 2), 2.56]} s={[0.4, 3 + (i % 2), 0.05]} c="#1e3a22" />
      ))}
    </group>
  );
};

const Island: React.FC<{ x: WP["x"]; f: number; t: number; day: boolean; ramp: WP["ramp"]; after: WP["after"] }> = ({ x, f, t, day, ramp, after }) => {
  const trees = useMemo(() => new Array(18).fill(0).map((_, i) => ({ x: -18 + rand(i, 3) * 36, z: -14 + rand(i + 1, 3) * 22, s: 0.8 + rand(i + 2, 3) * 0.7 })), []);
  const sign = useMemo(() => textTexture([{ text: "VIETATO", size: 100, color: "#b0101a" }, { text: "L'ACCESSO", size: 90, color: "#b0101a" }], 768, 400, "#f0eadc"), []);
  const park = useMemo(() => textTexture([{ text: "PARCO", size: 100, color: "#1b5e20" }, { text: "PUBBLICO", size: 90, color: "#1b5e20" }], 768, 400, "#f0eadc"), []);
  const shadow = Math.max(0, ramp(x.shadowAt, 6) - ramp(x.goneAt, 4));
  return (
    <>
      {day ? (
        <>
          <fog attach="fog" args={["#cfe0e8", 60, 320]} />
          <SkyDome top="#4a90d8" horizon="#e0eef4" />
          <DayLights warm sun={[50, 60, 30]} />
        </>
      ) : (
        <>
          <fog attach="fog" args={["#0e141a", 22, 150]} />
          <SkyDome top="#020306" horizon="#1a2430" />
          <Stars opacity={0.5} />
          <Moon position={[-40, 36, -140]} size={22} />
          <NightLights moon={[-40, 36, -140]} strength={0.9} />
          <ambientLight intensity={0.3} color="#6a8aa8" />
          <directionalLight position={[20, 30, 40]} intensity={0.9} color="#9ab8d8" />
          <Clouds y={34} count={10} spread={160} opacity={0.6} color="#1a2028" />
        </>
      )}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}>
        <planeGeometry args={[1500, 1500]} />
        <meshStandardMaterial color={day ? "#3a8aa8" : "#0c1a24"} roughness={0.35} metalness={0.3} />
      </mesh>
      <Sea color={day ? "#4a9ab8" : "#0e1e2a"} />
      {/* island mound */}
      <mesh position={[0, -0.6, -2]} scale={[1, 0.08, 0.75]} receiveShadow>
        <sphereGeometry args={[26, 24, 12]} />
        <meshStandardMaterial color={day ? "#5a8a3a" : "#1e2a1a"} roughness={1} />
      </mesh>
      <BellTower position={[-6, 0.6, -6]} swing={x.bell === true || after(x.bellAt) ? 1 : 0} shadow={shadow} />
      <Hospital position={[6, 0.6, -6]} rotY={-0.2} flicker={!day} />
      <mesh position={[-14, 1.6, 6]}>
        <cylinderGeometry args={[3, 3.4, 3, 8]} />
        <meshStandardMaterial color={day ? "#a89070" : "#5a4a3a"} roughness={1} flatShading />
      </mesh>
      {trees.map((tr, i) => (
        <group key={i} position={[tr.x, 0.6, tr.z]} scale={tr.s}>
          <mesh position={[0, 2, 0]}>
            <cylinderGeometry args={[0.15, 0.3, 4, 6]} />
            <meshStandardMaterial color="#2a2018" />
          </mesh>
          <mesh position={[0, 4.6, 0]}>
            <icosahedronGeometry args={[1.8, 0]} />
            <meshStandardMaterial color={day ? "#3a7a2a" : "#141e16"} roughness={1} flatShading />
          </mesh>
        </group>
      ))}
      {/* jetty + gate + sign */}
      <group position={[2, 0, 13]}>
        <Box p={[0, 0.25, 3]} s={[3, 0.3, 8]} c="#4a3a2a" />
        {[-1.6, 1.6].map((px) => (
          <Box key={px} p={[px, 1.4, -0.5]} s={[0.3, 2.8, 0.3]} c="#3a2a1e" />
        ))}
        {!day && (
          <>
            {new Array(6).fill(0).map((_, i) => (
              <mesh key={i} position={[-1.2 + i * 0.48, 1.4, -0.5]}>
                <cylinderGeometry args={[0.03, 0.03, 2.4, 5]} />
                <meshStandardMaterial color="#3a3430" metalness={0.6} />
              </mesh>
            ))}
            <mesh position={[0, 1.3, -0.35]} rotation={[0, 0, 0.5]}>
              <torusGeometry args={[0.9, 0.04, 6, 24, Math.PI]} />
              <meshStandardMaterial color="#6a6a6a" metalness={0.8} />
            </mesh>
          </>
        )}
        <mesh position={[2.6, 1.6, 0]} rotation={[0, -0.3, 0.05]}>
          <planeGeometry args={[1.6, 0.85]} />
          <meshStandardMaterial map={day ? park : sign} />
        </mesh>
      </group>
      {!day && <Mist count={18} y={0.4} spread={34} opacity={0.3} color="#9aa8b0" />}
      {!day && x.ghosts === true && (
        <>
          <Wisp position={[3, 2, -2.5]} seed={1} s={0.9} op={1.4} />
          <Wisp position={[-2, 2.2, 0]} seed={4} s={0.8} op={1.2} />
          <Wisp position={[9, 2, -2]} seed={6} s={0.7} op={1.2} />
        </>
      )}
      {x.boat === true && (
        <group position={[lerp(-20, 6, t), 0.1 + Math.sin(f / 14) * 0.12, 20]} rotation={[0, 0.2, Math.sin(f / 17) * 0.05]}>
          <Box p={[0, 0.3, 0]} s={[5, 0.6, 1.6]} c="#2a1e14" />
          <Bean position={[1.6, 0.4, 0]} rotY={-1.4} scale={0.8} pose={BP.lantern} look={{ body: "#2a2a3a", legs: "#1a1a20", hat: "cap", hatColor: "#1a1a20", skin: "#e2b48c", held: "lantern" }} />
        </group>
      )}
      {day && x.locals === true &&
        [0, 1, 2, 3].map((i) => (
          <Bean key={i} position={[-3 + i * 2.2, 0.6, 6 - t * 3 + (i % 2)]} rotY={Math.PI + (i - 1.5) * 0.2} scale={1} pose={walk(f * 0.14 + i, 0.45)} look={{ body: ["#e07a1a", "#2a6ac0", "#c0392b", "#3a8a4a"][i], legs: "#2f3440", hat: i % 2 ? "cap" : "hair", hatColor: ["#5a3a1e", "#f0f0f0", "#3a2a1a", "#1a1a1a"][i], skin: "#e2b48c" }} />
        ))}
    </>
  );
};

/** 1793: boats bring the sick, a plague doctor, pyres and smoke. */
const Plague: React.FC<{ x: WP["x"]; f: number; t: number }> = ({ x, f, t }) => {
  const tex = softTexture();
  return (
    <>
      <fog attach="fog" args={["#1a120c", 16, 90]} />
      <SkyDome top="#0a0604" horizon="#3a2014" />
      <ambientLight intensity={0.4} color="#ffb070" />
      <directionalLight position={[10, 20, 20]} intensity={0.4} color="#ffd8a0" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}>
        <planeGeometry args={[800, 800]} />
        <meshStandardMaterial color="#14100c" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0, -6]} receiveShadow>
        <boxGeometry args={[60, 0.8, 16]} />
        <meshStandardMaterial color="#2a2418" roughness={1} />
      </mesh>
      {x.pyres === true &&
        [-6, 0, 6].map((px, i) => (
          <group key={i}>
            <Fire position={[px, 0.4, -6 - (i % 2) * 2]} s={1.4} light={1.2} />
            {[0, 1, 2, 3].map((k) => {
              const q = ((f * 0.008 + k * 0.25 + i * 0.1) % 1);
              return (
                <sprite key={k} position={[px + q * 4, 2 + q * 10, -6]} scale={[2 + q * 6, 2 + q * 6, 1]}>
                  <spriteMaterial map={tex} color="#2a2420" transparent opacity={0.6 * (1 - q)} depthWrite={false} />
                </sprite>
              );
            })}
          </group>
        ))}
      {x.pyres === true &&
        new Array(20).fill(0).map((_, i) => (
          <sprite key={`a${i}`} position={[(rand(i, 3) - 0.5) * 20, ((rand(i + 1, 3) * 10 + f * 0.03) % 10), -4 + (rand(i + 2, 3) - 0.5) * 8]} scale={[0.08, 0.08, 1]}>
            <spriteMaterial map={tex} color="#ff9a40" transparent opacity={0.8} depthWrite={false} toneMapped={false} />
          </sprite>
        ))}
      {x.pyres === true && (
        <>
          <Wisp position={[-3, 2.4, -3]} seed={2} s={0.9} op={1.5} />
          <Wisp position={[3.5, 2.6, -3.5]} seed={5} s={0.8} op={1.3} />
        </>
      )}
      <group position={[lerp(-14, -5, Math.min(1, t * 1.4)), 0, 3]}>
        <Box p={[0, 0.3, 0]} s={[6, 0.6, 2]} c="#3a2a1a" />
        {[0, 1, 2].map((i) => (
          <Bean key={i} position={[-1.8 + i * 1.5, 0.55, 0]} rotY={0} scale={0.75} pose={{ ...BP.sit, crouch: 1, lean: -0.6, head: [0, -0.4] }} look={{ body: "#8a7a6a", legs: "#6a5a4a", hat: "hood", hatColor: "#6a5a4a", skin: "#c8b8a0", eyes: "closed" }} />
        ))}
      </group>
      <PlagueDoctor position={[1.6, 0.4, 1.6]} rotY={-0.9} />
      <pointLight position={[1.0, 1.8, 2.4]} color="#ffa040" intensity={18} distance={10} />
      <Fire position={[-0.8, 0.4, -1.4]} s={0.7} light={1} />
      <pointLight position={[-3, 3, 5]} color="#ffc080" intensity={16} distance={14} />
    </>
  );
};

const Ward: React.FC<{ f: number }> = ({ f }) => {
  const on = f % 41 > 5 && f % 13 !== 0;
  return (
    <>
      <color attach="background" args={["#030303"]} />
      <ambientLight intensity={0.16} color="#8aa8c8" />
      <directionalLight position={[-4, 4, 2]} intensity={0.5} color="#9ab8e0" />
      {on && <pointLight position={[0, 3.6, 0]} color="#d8f0c0" intensity={14} distance={10} />}
      <mesh position={[0, 3.7, 0]}>
        <sphereGeometry args={[0.1, 8, 6]} />
        <meshBasicMaterial color={on ? "#e8ffd0" : "#202020"} toneMapped={false} />
      </mesh>
      <Room wall="#6a6e60" floor="#3a3a34" w={10} d={8} h={4.4} windowGlow={0.5} />
      {[-1, 1].map((sd) =>
        [0, 1, 2].map((i) => (
          <group key={`${sd}${i}`} position={[sd * 2.8, 0, 1.5 - i * 2.4]} rotation={[0, (sd * Math.PI) / 2, 0]}>
            <Box p={[0, 0.55, 0]} s={[1.0, 0.08, 2.0]} c="#4a3a30" />
            <Box p={[0, 0.62, 0.1]} s={[0.9, 0.12, 1.7]} c="#8a8270" />
            {[-0.45, 0.45].map((x) =>
              [-0.95, 0.95].map((z) => <Box key={`${x}${z}`} p={[x, 0.3, z]} s={[0.05, 0.6, 0.05]} c="#3a3430" />),
            )}
            <Box p={[0, 0.9, -1.0]} s={[1.0, 0.7, 0.05]} c="#3a3430" />
          </group>
        )),
      )}
      <group position={[0.4, 0, 2.6]} rotation={[0, 0.6 + Math.sin(f / 40) * 0.05, 0]}>
        <Box p={[0, 0.55, 0]} s={[0.6, 0.06, 0.6]} c="#3a3a3a" />
        <Box p={[0, 0.9, -0.28]} s={[0.6, 0.7, 0.05]} c="#3a3a3a" />
        {[-0.34, 0.34].map((x) => (
          <mesh key={x} position={[x, 0.4, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.38, 0.03, 6, 20]} />
            <meshStandardMaterial color="#5a5a5a" metalness={0.7} />
          </mesh>
        ))}
      </group>
      <Wisp position={[-1.2, 1.4, -2.5]} seed={3} s={0.7} op={1.3} />
    </>
  );
};

const World: React.FC<WP> = ({ f, t, x, ramp, after }) => {
  if (x.set === "plague") return <Plague x={x} f={f} t={t} />;
  if (x.set === "ward") return <Ward f={f} />;
  return <Island x={x} f={f} t={t} day={x.day === true} ramp={ramp} after={after} />;
};

export const SCENES = makeScenes(World, {
  hook: sh([10, 3, 34], [6, 2.6, 26], [0, 5, -4], [0, 6, -4], { entry: false, exp: 1.7, shake: 0.04, x: { ghosts: true, bell: true }, ov: [chip("ITALY KA EK TAAPU", "italy", { bg: "#1a1a2a", until: "mana" }), stamp("JAANA MANA!", "mana", { size: 96, until: "hazaaron" }), stamp("HAZAARON LAASHEIN?", "hazaaron", { size: 76 })] }),
  place: sh([40, 20, 50], [30, 14, 40], [0, 3, -4], [0, 3, -4], { exp: 1.7, x: { ghosts: true }, ov: [tag("POVEGLIA, VENICE (ITALY)", "poveglia", { size: 44 })] }),
  plague: sh([-1.5, 3, 16], [-1.5, 2.6, 14], [-1.5, 1, 2], [-1.5, 1.1, 2], { sepia: true, exp: 1.8, fov: 55, x: { set: "plague" }, ov: [date("1793", "SAN", "1793"), stamp("PLAGUE!", "plague", { size: 110, until: "alag" }), tag("BEEMAARON KO YAHAN BHEJA", "alag", { size: 42 })] }),
  legend: sh([0, 3, 14], [0, 4.6, 10], [0, 2, -5], [0, 4, -6], { sepia: true, exp: 1.6, shake: 0.03, x: { set: "plague", pyres: true }, ov: [chip("LOKKATHA", "lokkatha", { bg: "#4a1a1a", until: "anginat" }), stamp("ANGINAT LAASHEIN?", "anginat", { size: 80 })] }),
  hospital: sh([3.2, 1.9, 5.4], [2.0, 1.7, 3.2], [-0.6, 1.0, -2], [-1.0, 1.0, -2.6], { exp: 1.6, shake: 0.02, x: { set: "ward" }, ov: [tag("20VI SADI: ASPATAAL", "aspataal", { size: 46, until: "1968" }), date("1968", "BAND", "1968")] }),
  doctor: sh([4, 4, 14], [2, 7, 10], [-6, 15, -6], [-6, 17, -6], { exp: 1.8, shake: 0.04, x: { bellAt: "ghantaghar", shadowAt: "doctor", goneAt: "girkar" }, flash: "girkar", ov: [chip("KAHANI HAI...", "kahani", { bg: "#3a1a1a", until: "zulm" }), stamp("GHANTAGHAR!", "ghantaghar", { size: 90 })] }),
  truth: sh([1, 8, 13], [0, 9, 10], [-6, 15, -6], [-6, 15.5, -6], { exp: 1.7, x: {}, ov: [stamp("SABOOT: NAHI", "saboot", { size: 96, color: "#1b8a3a" })] }),
  closed: sh([3.5, 1.4, 22], [2.8, 1.6, 18.5], [2, 1.4, 12], [2, 1.6, 10], { exp: 1.8, shake: 0.03, x: { boat: true, ghosts: true }, ov: [chip("DASHAKON TAK VEERAAN", "dashakon", { bg: "#1a1a1a", until: "ijaazat" }), stamp("BINA IJAAZAT MANA!", "ijaazat", { size: 76 })] }),
  today: sh([8, 6, 30], [5, 4, 22], [0, 2, 0], [0, 2, 2], { exp: 1.3, x: { day: true, locals: true }, ov: [date("2025", "SAN", "2025"), stamp("LOGON NE JEET LIYA!", "jeet", { size: 70, color: "#1b8a3a", until: "park" }), chip("PUBLIC PARK BANEGA", "park", { bg: "#1b5e20" })] }),
  cta: sh([10, 3, 34], [6, 3.2, 27], [0, 5, -4], [0, 6, -4], { exp: 1.7, x: { ghosts: true, bell: true }, ov: [cta("BHOOTIYA", "AFWAAH")] }),
});

const TL = timelineJson as Timeline;
const at = (id: string, sec: number) => {
  const s = TL.scenes.find((x) => x.id === id);
  return s ? Math.round((s.start + sec) * FPS) : -100;
};
const short = makeShort({
  timeline: TL,
  scenes: SCENES,
  audio: "poveglia/mix.m4a",
  line1: "DUNIYA KA SABSE",
  line2: "BHOOTIYA TAAPU?",
  nudge: "place",
  fx: <HauntFX flashes={[at("hook", 4.4), at("doctor", 2.2), at("closed", 1.6)]} tint="#0a1418" />,
});
export const Poveglia = short.Ep;
export const povegliaFrames = short.total;
