import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { BP, Bean, BeanLook, walk } from "../../components/three/Bean";
import { HauntFX } from "../../components/three/Haunt";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, WP } from "../../components/three/ShortShots";
import { Mist, rand, SkyDome, softTexture, Stars, textTexture } from "../../components/three/World";
import { FPS, Timeline } from "../../lib/util";
import timelineJson from "../../data/agrasen-baoli.timeline.json";
import { DayLights, Moon, NightLights, Wisp } from "../bhootiya-5/Worlds";
import { Bird } from "../jatinga/Scenes3D";

const STONE = "#a8907a";
const STONE_D = "#7a6452";
const N = 108;
const TOP_Z = 30;
const LEN = 60;
const DEPTH = 14;
/** height of the stair at z (top at z = 30, bottom at z = -30) */
const hAt = (z: number) => -DEPTH * Math.min(1, Math.max(0, (TOP_Z - z) / LEN));

const Arches: React.FC<{ side: number }> = ({ side }) => {
  const items = useMemo(() => {
    const out: { z: number; y: number }[] = [];
    for (let z = 26; z > -30; z -= 3.2) {
      for (let lvl = 0; lvl < 3; lvl++) {
        const y = -DEPTH + 1.6 + lvl * 4.2;
        if (y > hAt(z) + 0.8 && y < -1.2) out.push({ z, y });
      }
    }
    return out;
  }, []);
  return (
    <group>
      {items.map((a, i) => (
        <group key={i} position={[side * 7.49, a.y, a.z]} rotation={[0, -side * (Math.PI / 2), 0]}>
          <mesh>
            <planeGeometry args={[1.8, 2.4]} />
            <meshStandardMaterial color="#0c0806" />
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <circleGeometry args={[0.9, 16, 0, Math.PI]} />
            <meshStandardMaterial color="#0c0806" />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const Bats: React.FC<{ n?: number }> = ({ n = 10 }) => {
  const f = useCurrentFrame();
  return (
    <group>
      {new Array(n).fill(0).map((_, i) => {
        const a = f * (0.02 + rand(i, 3) * 0.02) + i;
        const r = 3 + rand(i + 1, 3) * 4;
        const flap = Math.sin(f * 0.9 + i) * 0.7;
        return (
          <group key={i} position={[Math.cos(a) * r, -6 + rand(i + 2, 3) * 6 + Math.sin(a * 2) * 0.5, -10 + Math.sin(a) * r * 2]} rotation={[0, -a, 0]}>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * 0.18, 0, 0]} rotation={[0, 0, s * flap]}>
                <coneGeometry args={[0.18, 0.4, 3]} />
                <meshBasicMaterial color="#050405" side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

const Baoli: React.FC<{ night: boolean; water: number; swirl: boolean; dry: boolean }> = ({ night, water, swirl, dry }) => {
  const f = useCurrentFrame();
  const swirlTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#020203";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(120,140,160,0.35)";
    g.lineWidth = 3;
    for (let a = 0; a < 40; a += 0.08) {
      const r = a * 3;
      g.beginPath();
      g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 1.2, 0, Math.PI * 2);
      g.stroke();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const city = useMemo(() => new Array(16).fill(0).map((_, i) => ({ x: (i % 2 ? 1 : -1) * (16 + rand(i, 2) * 30), z: -40 + i * 6, h: 10 + rand(i + 1, 2) * 26 })), []);
  return (
    <group>
      {/* ground plaza with a long cut */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 58, -8, 0]} receiveShadow>
          <boxGeometry args={[100, 16.4, 200]} />
          <meshStandardMaterial color={night ? "#4a4238" : "#b8a888"} roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, -8, 82]} receiveShadow>
        <boxGeometry args={[16, 16.4, 104]} />
        <meshStandardMaterial color={night ? "#4a4238" : "#b8a888"} roughness={1} />
      </mesh>
      <mesh position={[0, -8, -93]} receiveShadow>
        <boxGeometry args={[16, 16.4, 100]} />
        <meshStandardMaterial color={night ? "#4a4238" : "#b8a888"} roughness={1} />
      </mesh>
      {/* side walls (inner faces) */}
      {[-1, 1].map((sd) => (
        <mesh key={`w${sd}`} position={[sd * 8, -7.6, -6.5]} receiveShadow>
          <boxGeometry args={[1, 15.6, 73]} />
          <meshStandardMaterial color={STONE} roughness={1} />
        </mesh>
      ))}
      <Arches side={-1} />
      <Arches side={1} />
      {/* the steps */}
      {new Array(N).fill(0).map((_, i) => {
        const z = TOP_Z - (i + 0.5) * (LEN / N);
        return (
          <mesh key={i} position={[0, hAt(z) - 0.065, z]} receiveShadow>
            <boxGeometry args={[15, 0.13 + 0.02, LEN / N + 0.01]} />
            <meshStandardMaterial color={i % 2 ? STONE : "#9a8470"} roughness={1} />
          </mesh>
        );
      })}
      {/* bottom: round well */}
      <mesh position={[0, -DEPTH - 0.1, -36]} receiveShadow>
        <boxGeometry args={[15, 0.2, 14]} />
        <meshStandardMaterial color={dry ? "#b8a07a" : STONE_D} roughness={1} />
      </mesh>
      <mesh position={[0, -DEPTH + 3, -38.5]}>
        <cylinderGeometry args={[4, 4, 8, 24, 1, true, Math.PI, Math.PI]} />
        <meshStandardMaterial color={STONE_D} side={THREE.DoubleSide} roughness={1} />
      </mesh>
      {water > 0 && (
        <mesh position={[0, -DEPTH + 0.05, -33]} rotation={[-Math.PI / 2, 0, swirl ? f * 0.01 : 0]}>
          <circleGeometry args={[6.5 * water, 40]} />
          <meshStandardMaterial map={swirlTex} color="#ffffff" roughness={0.1} metalness={0.6} emissive="#0a1418" emissiveIntensity={0.4} />
        </mesh>
      )}
      {/* city skyline beyond */}
      {city.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2, b.z]}>
          <mesh>
            <boxGeometry args={[7, b.h, 7]} />
            <meshStandardMaterial color={night ? "#1e2230" : "#c8ccd4"} />
          </mesh>
          {night &&
            new Array(6).fill(0).map((_, k) => (
              <mesh key={k} position={[b.x > 0 ? -3.51 : 3.51, -b.h / 2 + 3 + k * 3.5, (k % 2) * 1.5 - 0.7]} rotation={[0, b.x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
                <planeGeometry args={[1.2, 1.2]} />
                <meshBasicMaterial color={(i + k) % 3 ? "#ffd890" : "#1a1a22"} toneMapped={false} />
              </mesh>
            ))}
        </group>
      ))}
    </group>
  );
};

const KING: BeanLook = { body: "#9a1030", legs: "#e8dcc0", hat: "turban", hatColor: "#e8b23a", coat: true, beard: "#2a2a2a", skin: "#c98e6a" };

const World: React.FC<WP> = ({ f, t, x, ramp, after }) => {
  const day = x.day === true;
  const tex = softTexture();
  const asi = useMemo(() => textTexture([{ text: "PROTECTED MONUMENT", size: 56, color: "#ffffff" }, { text: "ARCHAEOLOGICAL SURVEY", size: 44, color: "#ffffff" }, { text: "OF INDIA", size: 44, color: "#ffffff" }], 768, 400, "#2a4a7a"), []);
  const clap = useMemo(() => textTexture([{ text: "SCENE 1", size: 70, color: "#ffffff" }, { text: "TAKE 3", size: 70, color: "#ffffff" }], 512, 300, "#141414"), []);
  return (
    <>
      {day ? (
        <>
          <fog attach="fog" args={["#e8dcc8", 60, 260]} />
          <SkyDome top="#5a9ad8" horizon="#f0e6d4" />
          <DayLights warm sun={[30, 60, 20]} />
        </>
      ) : x.sepia === true ? (
        <>
          <fog attach="fog" args={["#c8a070", 50, 220]} />
          <SkyDome top="#6a4a2a" horizon="#e8b878" />
          <DayLights warm sun={[-40, 30, 30]} />
        </>
      ) : (
        <>
          <fog attach="fog" args={["#0c0e14", 26, 140]} />
          <SkyDome top="#020306" horizon="#1a1a28" />
          <Stars opacity={0.4} />
          <Moon position={[40, 60, -120]} size={20} />
          <NightLights moon={[40, 60, -120]} strength={0.9} />
          <ambientLight intensity={0.32} color="#7a8aa8" />
          <directionalLight position={[10, 40, 30]} intensity={0.9} color="#9ab0d0" />
          <pointLight position={[0, -6, 0]} color="#ff9a40" intensity={10} distance={18} />
        </>
      )}
      <Baoli night={!day && x.sepia !== true} water={x.dry === true ? 0 : x.water === true ? 1 : 0.6} swirl={x.swirl === true} dry={x.dry === true} />
      {!day && x.sepia !== true && <Mist count={14} y={-12} spread={10} opacity={0.35} color="#9aa8b8" />}
      {!day && x.sepia !== true && <Bats n={x.bats === true ? 16 : 8} />}
      {x.swirl === true && (
        <>
          <Wisp position={[-1.5, -12.5, -32]} seed={2} s={0.9} op={1.6} />
          <Wisp position={[1.8, -12.5, -33]} seed={5} s={0.8} op={1.4} />
          <Bean position={[0, hAt(-24), -24]} rotY={Math.PI} scale={1} pose={{ ...BP.idle, head: [0, 0.5], la: [0.6, 0.2], ra: [0.6, -0.2] }} look={{ body: "#3a4a6a", legs: "#2a2a34", hat: "hair", hatColor: "#1a1a1a", skin: "#c98e6a", eyes: "wide" }} />
          <pointLight position={[0, -12, -32]} color="#5a8aa0" intensity={12 * (0.6 + 0.4 * Math.sin(f / 8))} distance={14} />
        </>
      )}
      {x.king === true && (
        <group position={[0, 0, TOP_Z + 3]}>
          <Bean position={[0, 0, 0]} rotY={Math.PI} scale={1.25} pose={after(x.pointAt) ? BP.point : BP.idle} look={KING} />
          {[-1.6, 1.6].map((ax) => (
            <Bean key={ax} position={[ax, 0, 0.8]} rotY={Math.PI} scale={1} pose={BP.idle} look={{ body: "#e8dcc0", legs: "#e8dcc0", hat: "turban", hatColor: "#c0392b", skin: "#c98e6a", held: "stick" }} />
          ))}
        </group>
      )}
      {x.masons === true &&
        [-3, 3].map((mx, i) => (
          <Bean key={mx} position={[mx, hAt(6), 6]} rotY={i ? -0.8 : 0.8} scale={1} pose={{ ...BP.kneel, ra: [1.2 + Math.sin(f / 3 + i) * 0.6, -0.2] }} look={{ body: "#e8dcc0", legs: "#e8dcc0", hat: "turban", hatColor: "#f0f0f0", skin: "#a8744e", held: "stick" }} />
        ))}
      {x.walker === true && <Bean position={[0.8, hAt(18 - t * 14), 18 - t * 14]} rotY={Math.PI} scale={1} pose={walk(f * 0.15, 0.4)} look={{ body: "#3a4a6a", legs: "#2a2a34", hat: "hair", hatColor: "#1a1a1a", skin: "#c98e6a" }} />}
      {day && x.pigeons === true &&
        new Array(7).fill(0).map((_, i) => (
          <Bird key={i} position={[(rand(i, 3) - 0.5) * 10, hAt(-20 + i * 1.6) + 0.15, -20 + i * 1.6]} rotation={[0, rand(i + 1, 3) * 6, 0]} flap={Math.sin(f / 3 + i) * 0.2} color="#8a8a94" belly="#c8c8d0" s={1} />
        ))}
      {day && x.tourists === true &&
        [0, 1, 2].map((i) => (
          <Bean key={`t${i}`} position={[[-5, 5, -4][i], hAt(-10 - i * 4), -10 - i * 4]} rotY={i === 1 ? 0 : Math.PI + (i - 1) * 0.4} scale={1} pose={i === 1 ? { ...BP.lantern, ra: [2.4, -0.2] } : BP.idle} look={{ body: ["#e07a1a", "#2a6ac0", "#c0392b"][i], legs: "#2f3440", hat: i === 2 ? "cap" : "hair", hatColor: "#1a1a1a", skin: "#c98e6a" }} />
        ))}
      {day && x.crew === true && (
        <group position={[2, hAt(10), 10]}>
          <group position={[0, 0, 0]}>
            {[-1, 0, 1].map((k) => (
              <mesh key={k} position={[k * 0.25, 0.75, k === 0 ? 0.3 : -0.1]} rotation={[k === 0 ? -0.25 : 0.1, 0, k * 0.25]}>
                <cylinderGeometry args={[0.02, 0.02, 1.5, 6]} />
                <meshStandardMaterial color="#1a1a1a" />
              </mesh>
            ))}
            <mesh position={[0, 1.6, 0]}>
              <boxGeometry args={[0.6, 0.5, 0.9]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
          </group>
          <Bean position={[-1.2, 0, 0.6]} rotY={-2.6} scale={1} pose={{ ...BP.point, ra: [1.4, -0.4] }} look={{ body: "#1a1a1a", legs: "#3a3a3a", hat: "cap", hatColor: "#c0392b", skin: "#c98e6a" }} />
          <group position={[-1.0, 1.4, -0.6]} rotation={[0, -2.6, 0]}>
            <mesh>
              <planeGeometry args={[0.6, 0.36]} />
              <meshBasicMaterial map={clap} side={THREE.DoubleSide} />
            </mesh>
          </group>
          <pointLight position={[0.6, 2.2, -1]} color="#ffffff" intensity={14} distance={8} />
        </group>
      )}
      {(x.board === true || day) && (
        <group position={[9.5, 0, TOP_Z - 3]} rotation={[0, -0.6, 0]}>
          <mesh position={[0, 1.6, 0]}>
            <planeGeometry args={[2.6, 1.4]} />
            <meshBasicMaterial map={asi} toneMapped={false} />
          </mesh>
          {[-1.1, 1.1].map((px) => (
            <mesh key={px} position={[px, 0.5, -0.02]}>
              <boxGeometry args={[0.08, 1.2, 0.08]} />
              <meshStandardMaterial color="#2a2a2a" />
            </mesh>
          ))}
        </group>
      )}
      {x.eyes === true && !day && (
        <group position={[0, -12.4, -36]}>
          {[-0.15, 0.15].map((ex) => (
            <mesh key={ex} position={[ex, 1.7, 0]}>
              <sphereGeometry args={[0.06, 8, 6]} />
              <meshBasicMaterial color="#ff2020" toneMapped={false} />
            </mesh>
          ))}
          <sprite position={[0, 1.7, -0.2]} scale={[1.2, 0.6, 1]}>
            <spriteMaterial map={tex} color="#ff2020" transparent opacity={0.3} depthWrite={false} toneMapped={false} />
          </sprite>
        </group>
      )}
    </>
  );
};

export const SCENES = makeScenes(World, {
  hook: sh([0, 3.2, 36], [0, -2, 24], [0, -8, 0], [0, -11, -14], { entry: false, exp: 1.7, shake: 0.03, x: { eyes: true, bats: true }, ov: [chip("DILLI KE BEECHONBEECH", "delhi", { bg: "#1a1a2a", until: "andhere" }), stamp("NEECHE KOI BULAATA HAI?", "bulaata", { size: 66 })] }),
  place: sh([30, 26, 50], [22, 20, 42], [0, -6, 0], [0, -6, -4], { exp: 1.7, x: {}, ov: [tag("AGRASEN KI BAOLI, DELHI", "agrasen", { size: 46, until: "connaught" }), chip("CONNAUGHT PLACE KE PAAS", "connaught", { bg: "#2a2a3a" })] }),
  size: sh([0, 46, 30], [0, 52, 22], [0, -6, -2], [0, -6, -2], { exp: 1.7, x: {}, ov: [stamp("60 METER", "saath", { size: 96, until: "pandrah" }), stamp("15 METER CHAUDI", "pandrah", { size: 80, until: "108" }), stamp("~108 SEEDHIYAN", "108", { size: 86 })] }),
  who: sh([6, 4, 46], [4, 3, 40], [0, 2, 32], [0, 1.6, 30], { sepia: true, exp: 1.4, x: { sepia: true, king: true, pointAt: "agrasen" }, ov: [chip("PAKKA RECORD: NAHI", "pakka", { bg: "#3a3a3a", until: "lokkatha" }), tag("LOKKATHA: RAJA AGRASEN", "lokkatha", { size: 44 })] }),
  history: sh([-5, 2, 16], [-3, 0, 12], [0, -2, 4], [0, -3, 2], { sepia: true, exp: 1.4, x: { sepia: true, masons: true }, ov: [date("14VI", "SADI", "chaudahvi"), tag("TUGHLAQ / LODI DAUR", "tughlaq", { size: 50 })] }),
  dark: sh([0, 2, 30], [0, -4.3, 4], [0, -1, 18], [0, -12, -24], { exp: 1.8, shake: 0.04, x: { walker: false, bats: true }, ov: [chip("SHOR GAAYAB", "shor", { bg: "#1a1a1a", until: "sannata" }), stamp("SANNATA...", "sannata", { size: 100 })] }),
  legend: sh([3, -8.4, -14], [2, -9.9, -19], [0, -13, -32], [0, -13.5, -33], { exp: 1.8, shake: 0.03, x: { swirl: true, water: true }, ov: [chip("LOKKATHA", "lokkatha", { bg: "#4a1a6a", until: "kaala" }), stamp("KAALA PAANI!", "kaala", { size: 100, until: "sammohit" }), stamp("SAMMOHIT?!", "sammohit", { size: 100 })] }),
  truth: sh([4, -6, -8], [3, -8, -12], [0, -13, -26], [0, -13.5, -30], { exp: 1.3, x: { day: true, dry: true, pigeons: true, tourists: true }, ov: [stamp("RECORD: NAHI", "record", { size: 96, color: "#1b8a3a", until: "sookha" }), chip("AAJ TAL ZYADATAR SOOKHA", "sookha", { bg: "#5a4a2a" })] }),
  films: sh([10, 2.4, 22], [7, 0, 16], [2, -2, 8], [2, -3, 6], { exp: 1.3, x: { day: true, crew: true, board: true }, ov: [tag("ASI SANRAKSHIT SMAARAK", "asi", { size: 44, until: "pk" }), stamp("PK • SULTAN", "pk", { size: 90 })] }),
  cta: sh([0, 1.6, 31], [0, 0, 26], [0, -9, 0], [0, -12, -20], { exp: 1.7, x: { eyes: true, bats: true }, ov: [cta("HAAN", "NAHI")] }),
});

const TL = timelineJson as Timeline;
const at = (id: string, sec: number) => {
  const s = TL.scenes.find((x) => x.id === id);
  return s ? Math.round((s.start + sec) * FPS) : -100;
};
const short = makeShort({
  timeline: TL,
  scenes: SCENES,
  audio: "agrasen-baoli/mix.m4a",
  line1: "DILLI KI BHOOTIYA",
  line2: "BAOLI KA SACH",
  nudge: "place",
  fx: <HauntFX flashes={[at("hook", 5.0), at("dark", 4.0), at("legend", 3.0)]} tint="#0c0a08" />,
});
export const Agrasen = short.Ep;
export const agrasenFrames = short.total;
