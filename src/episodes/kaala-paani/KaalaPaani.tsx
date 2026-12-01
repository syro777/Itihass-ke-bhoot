import React, { useMemo } from "react";
import * as THREE from "three";
import { BP, Bean, BeanLook, BeanPose, walk } from "../../components/three/Bean";
import { Room } from "../../components/three/Mystery3D";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { Studio } from "../../components/three/Studio";
import { rand, SkyDome, softTexture, Stars, textTexture } from "../../components/three/World";
import { lerp, Timeline } from "../../lib/util";
import timelineJson from "../../data/kaala-paani.timeline.json";
import { Sea } from "../bhootiya-5/Worlds";

const PUCE = "#8a4e4a";
const PRISONER: BeanLook = { body: "#d8d0b8", legs: "#d8d0b8", hat: "none", skin: "#a8744e", beard: "#2a2018" };
const GUARD: BeanLook = { body: "#b8a070", legs: "#8a7448", hat: "officer", hatColor: "#6a5a3a", skin: "#e8c0a0", held: "stick" };

const Box: React.FC<{ p: V3; s: V3; c?: string; r?: V3 }> = ({ p, s, c = PUCE, r = [0, 0, 0] }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.95} />
  </mesh>
);

/** Iron ankle fetters joined by a bar. */
const Fetters: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    {[-0.14, 0.14].map((x) => (
      <mesh key={x} position={[x, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.09, 0.025, 6, 14]} />
        <meshStandardMaterial color="#3a3a3e" metalness={0.8} roughness={0.4} />
      </mesh>
    ))}
    <mesh position={[0, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.02, 0.02, 0.3, 6]} />
      <meshStandardMaterial color="#3a3a3e" metalness={0.8} />
    </mesh>
  </group>
);

/** Seven three-storey wings around a central watchtower. */
const Jail: React.FC<{ show?: number; lights?: boolean; f: number }> = ({ show = 7, lights, f }) => {
  const doors = useMemo(() => new Array(12).fill(0).map((_, i) => i), []);
  return (
    <group>
      <mesh position={[0, 5, 0]} castShadow>
        <cylinderGeometry args={[2.2, 2.4, 10, 16]} />
        <meshStandardMaterial color={PUCE} roughness={0.95} />
      </mesh>
      <mesh position={[0, 10.6, 0]}>
        <sphereGeometry args={[1.6, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#e8e4dc" />
      </mesh>
      {new Array(7).fill(0).map((_, w) => {
        const a = (w / 7) * Math.PI * 2;
        if (w >= show) return null;
        return (
          <group key={w} rotation={[0, a, 0]}>
            <group position={[0, 0, 10.5]}>
              <Box p={[0, 2.4, 0]} s={[3, 4.8, 17]} />
              <Box p={[0, 4.95, 0]} s={[3.4, 0.3, 17.2]} c="#c8c0b4" />
              {[0, 1, 2].map((fl) =>
                doors.map((d) => (
                  <mesh key={`${fl}${d}`} position={[1.51, 0.75 + fl * 1.5, -7.6 + d * 1.38]} rotation={[0, Math.PI / 2, 0]}>
                    <planeGeometry args={[0.55, 0.95]} />
                    <meshBasicMaterial color={lights && (d + fl + w) % 4 === 0 && f % 50 > 10 ? "#ffd070" : "#241612"} toneMapped={false} />
                  </mesh>
                )),
              )}
            </group>
          </group>
        );
      })}
    </group>
  );
};

const Ship: React.FC<{ f: number; t: number }> = ({ f, t }) => {
  const rows = useMemo(() => new Array(14).fill(0).map((_, i) => ({ x: -4.5 + (i % 7) * 1.4, z: i < 7 ? -0.5 : 0.6 })), []);
  return (
    <group position={[lerp(-4, 3, t), 0.2 + Math.sin(f / 18) * 0.15, 0]} rotation={[0, 0, Math.sin(f / 22) * 0.03]}>
      {/* cutaway hull: bottom, far wall, ends; the near side is open */}
      <Box p={[0, 0.1, 0]} s={[12, 0.3, 3.2]} c="#2a2a30" />
      <Box p={[0, 1.4, -1.5]} s={[12, 2.6, 0.2]} c="#3a3a42" />
      {[-6, 6].map((x) => (
        <Box key={x} p={[x, 1.4, 0]} s={[0.2, 2.6, 3.2]} c="#3a3a42" />
      ))}
      <mesh position={[6.9, 1.4, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.01, 1.6, 1.6, 3]} />
        <meshStandardMaterial color="#3a3a42" />
      </mesh>
      <Box p={[0, 2.8, -0.6]} s={[12, 0.15, 1.8]} c="#7a6a5a" />
      <Box p={[-1, 3.6, -0.6]} s={[3.6, 1.4, 1.6]} c="#e8e4dc" />
      <mesh position={[0, 5, -0.6]}>
        <cylinderGeometry args={[0.35, 0.4, 2, 12]} />
        <meshStandardMaterial color="#1a1a1e" />
      </mesh>
      <mesh position={[0, 3.2, -1.38]}>
        <planeGeometry args={[11.4, 0.1]} />
        <meshBasicMaterial color="#c0392b" />
      </mesh>
      <pointLight position={[0, 2.2, 1]} color="#ffb060" intensity={10} distance={10} />
      {rows.map((r, i) => (
        <group key={i}>
          <Bean position={[r.x, 0.2, r.z]} rotY={0.15} scale={0.62} pose={{ ...BP.sit, head: [0, 0.35 + 0.05 * Math.sin(f / 12 + i)] }} look={{ ...PRISONER, beard: i % 2 ? "#2a2018" : undefined }} />
        </group>
      ))}
      <mesh position={[0, 0.35, 1.2]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.03, 0.03, 10, 6]} />
        <meshStandardMaterial color="#5a5a5e" metalness={0.8} />
      </mesh>
    </group>
  );
};

const Kolhu: React.FC<{ f: number; whip: number; target: boolean }> = ({ f, whip, target }) => {
  const a = f * 0.03 + 1.0;
  const sign = useMemo(() => textTexture([{ text: "ROZ KA TARGET", size: 70, color: "#f0e6c8" }, { text: "30 LB TEL", size: 110, color: "#ffd84d" }], 768, 400, "#3a2a1a"), []);
  const pose: BeanPose = { ...walk(f * 0.12, 0.35), la: [1.4, 0.2], ra: [1.4, -0.2], lean: 0.55 };
  return (
    <group>
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.9, 1.1, 1.4, 20]} />
        <meshStandardMaterial color="#8a6a48" roughness={1} />
      </mesh>
      <mesh position={[0, 1.6, 0]} rotation={[0, 0, Math.sin(a) * 0.15]}>
        <cylinderGeometry args={[0.18, 0.22, 1.6, 10]} />
        <meshStandardMaterial color="#5a3a1e" />
      </mesh>
      <group rotation={[0, -a, 0]}>
        <mesh position={[2.0, 1.5, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.08, 0.1, 4.2, 8]} />
          <meshStandardMaterial color="#6a4a2a" />
        </mesh>
        <Bean position={[3.6, 0, -0.35]} rotY={Math.PI} scale={1} pose={pose} look={PRISONER} />
        <Fetters position={[3.6, 0, -0.35]} />
        {new Array(4).fill(0).map((_, i) => {
          const q = ((f * 0.05 + i / 4) % 1);
          return (
            <mesh key={i} position={[3.45 + i * 0.08, 2.0 - q * 0.8, -0.1]}>
              <sphereGeometry args={[0.025, 6, 4]} />
              <meshStandardMaterial color="#8ad0ff" transparent opacity={1 - q} />
            </mesh>
          );
        })}
      </group>
      <mesh position={[1.2, 0.55, 0]} rotation={[0, 0, -0.4]}>
        <boxGeometry args={[0.5, 0.06, 0.16]} />
        <meshStandardMaterial color="#6a4a2a" />
      </mesh>
      {[0, 1, 2].map((i) => {
        const q = ((f * 0.04 + i / 3) % 1);
        return (
          <mesh key={i} position={[1.45, 0.48 - q * 0.3, 0]}>
            <sphereGeometry args={[0.03, 6, 4]} />
            <meshStandardMaterial color="#e8c040" emissive="#8a6a10" emissiveIntensity={0.4} />
          </mesh>
        );
      })}
      <mesh position={[1.45, 0.12, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.15, 0.24, 12]} />
        <meshStandardMaterial color="#9a5a32" />
      </mesh>
      <group position={[-2.6, 0, 2.2]}>
        <Bean position={[0, 0, 0]} rotY={0.6} scale={1.05} pose={whip > 0 ? { ...BP.point, ra: [2.6 - whip * 1.6, -0.4] } : { ...BP.idle, ra: [0.6, -0.2] }} look={GUARD} />
        {whip > 0 && (
          <mesh position={[0.9, 1.5, 0.6]} rotation={[0, 0.6, -0.6 + whip]}>
            <torusGeometry args={[0.7, 0.02, 6, 20, Math.PI * 0.8]} />
            <meshStandardMaterial color="#3a2414" />
          </mesh>
        )}
      </group>
      {target && (
        <group position={[-2.6, 2.2, -2.4]}>
          <mesh position={[0, -1, 0]}>
            <boxGeometry args={[0.1, 2.2, 0.1]} />
            <meshStandardMaterial color="#3a2414" />
          </mesh>
          <mesh position={[0, 0.3, 0.06]}>
            <planeGeometry args={[1.8, 0.95]} />
            <meshBasicMaterial map={sign} />
          </mesh>
        </group>
      )}
    </group>
  );
};

const Cell: React.FC<{ f: number; lying?: boolean; plate?: boolean }> = ({ f, lying, plate }) => {
  const tex = softTexture();
  return (
    <>
      <color attach="background" args={["#060504"]} />
      <ambientLight intensity={0.22} color="#d8c8a8" />
      <Room wall="#9a8a72" floor="#6a5e4e" w={4.2} d={3} h={3.6} />
      {/* high barred window + light shaft */}
      <mesh position={[0, 3.0, -1.49]}>
        <planeGeometry args={[0.8, 0.45]} />
        <meshBasicMaterial color="#fff6d8" toneMapped={false} />
      </mesh>
      {[-0.2, 0, 0.2].map((x) => (
        <mesh key={x} position={[x, 3.0, -1.47]}>
          <boxGeometry args={[0.03, 0.45, 0.03]} />
          <meshStandardMaterial color="#2a2a2a" />
        </mesh>
      ))}
      <mesh position={[0, 1.7, -0.3]} rotation={[0.55, 0, 0]}>
        <coneGeometry args={[0.9, 3.4, 4, 1, true]} />
        <meshBasicMaterial color="#fff0c8" transparent opacity={0.08} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <directionalLight position={[0, 6, -4]} intensity={1.1} color="#fff0c8" castShadow />
      {/* iron door bars on the open side */}
      {new Array(9).fill(0).map((_, i) => (
        <mesh key={i} position={[-1.6 + i * 0.4, 1.4, 1.48]}>
          <cylinderGeometry args={[0.025, 0.025, 2.8, 6]} />
          <meshStandardMaterial color="#2a2a2e" metalness={0.8} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.02, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.0, 1.9]} />
        <meshStandardMaterial color="#8a7a4a" />
      </mesh>
      {lying ? (
        <Bean position={[0, 0.25, 0.1]} rotY={0} scale={0.95} pose={{ ...BP.sit, crouch: 1, lean: -1.1, head: [0, -0.3] }} look={{ ...PRISONER, eyes: "closed" }} />
      ) : (
        <Bean position={[-0.3, 0.02, 0.1]} rotY={0.35} scale={0.95} pose={{ ...BP.sit, head: [0, 0.35 + 0.03 * Math.sin(f / 20)] }} look={PRISONER} />
      )}
      <mesh position={[1.4, 0.2, -1.1]}>
        <cylinderGeometry args={[0.18, 0.14, 0.4, 12]} />
        <meshStandardMaterial color="#9a5a32" />
      </mesh>
      {plate && (
        <mesh position={[0.9, 0.04, 0.8]}>
          <cylinderGeometry args={[0.24, 0.2, 0.04, 16]} />
          <meshStandardMaterial color="#8a8a8a" metalness={0.6} />
        </mesh>
      )}
      <sprite position={[0, 2.2, -0.6]} scale={[2.4, 2.4, 1]}>
        <spriteMaterial map={tex} color="#fff0c8" transparent opacity={0.12} depthWrite={false} />
      </sprite>
    </>
  );
};

const Corridor: React.FC = () => {
  const plates = useMemo(() => ["V.D. SAVARKAR", "B.K. DUTT"].map((n) => textTexture([{ text: n, size: 70, color: "#f4ecd0" }], 768, 160, "#2a3a2a")), []);
  return (
    <>
      <Studio top="#cfc4b4" horizon="#efe8dc" floor="#b8ac98" warm size={8} fogNear={10} fogFar={40} />
      {new Array(7).fill(0).map((_, i) => (
        <group key={i} position={[0, 0, 2 - i * 2.6]}>
          <Box p={[-1.6, 1.6, 0]} s={[0.4, 3.2, 1.2]} c="#e8e0d0" />
          {new Array(6).fill(0).map((_, k) => (
            <mesh key={k} position={[-1.45, 1.4, -0.95 + k * 0.38 + 1.3]}>
              <cylinderGeometry args={[0.025, 0.025, 2.6, 6]} />
              <meshStandardMaterial color="#2a2a2e" metalness={0.8} />
            </mesh>
          ))}
          {i < 2 && (
            <mesh position={[-1.38, 3.0, 1.2]} rotation={[0, Math.PI / 2, 0]}>
              <planeGeometry args={[1.6, 0.34]} />
              <meshBasicMaterial map={plates[i]} />
            </mesh>
          )}
        </group>
      ))}
      <Box p={[-2.2, 1.6, -6]} s={[0.4, 3.2, 20]} c="#d8d0c0" />
      <Box p={[1.6, 0.5, -6]} s={[0.15, 1.0, 20]} c="#e8e0d0" />
    </>
  );
};

const World: React.FC<WP> = ({ f, t, x, after }) => {
  if (x.set === "ship") {
    return (
      <>
        <fog attach="fog" args={["#8aa0b0", 30, 160]} />
        <SkyDome top="#4a6a8a" horizon="#c8d4dc" />
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 20, 14]} intensity={1.8} castShadow />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]}>
          <planeGeometry args={[1500, 1500]} />
          <meshStandardMaterial color="#2a5a7a" roughness={0.4} metalness={0.2} />
        </mesh>
        <Sea color="#3a6a8a" />
        <Ship f={f} t={t} />
      </>
    );
  }
  if (x.set === "jail" || x.set === "today") {
    const night = x.set === "today";
    return (
      <>
        {night ? (
          <>
            <fog attach="fog" args={["#141428", 40, 160]} />
            <SkyDome top="#0a0a20" horizon="#ff7a5a" />
            <Stars opacity={0.4} />
            <ambientLight intensity={0.35} />
            <directionalLight position={[20, 30, 20]} intensity={0.6} color="#c8b8ff" />
            {[0, 1, 2].map((i) => (
              <pointLight key={i} position={[Math.sin(f / 20 + i * 2) * 14, 6, 14 + Math.cos(f / 20 + i * 2) * 3]} color={["#ff7a1a", "#ffffff", "#2ac04a"][i]} intensity={60} distance={30} />
            ))}
          </>
        ) : (
          <Studio top="#7ab0d8" horizon="#e8f2f8" floor="#5a8a4a" size={30} fogNear={60} fogFar={200} />
        )}
        {night && (
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[400, 400]} />
            <meshStandardMaterial color="#2a3a2a" />
          </mesh>
        )}
        <Jail f={f} show={x.wings === "build" ? Math.min(7, Math.floor(1 + t * 8)) : 7} lights={night} />
        {night && (
          <group position={[6, 0, 22]}>
            <mesh position={[0, 4, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 8, 6]} />
              <meshStandardMaterial color="#d8d8d8" metalness={0.6} />
            </mesh>
            {["#ff9933", "#ffffff", "#138808"].map((c, i) => (
              <mesh key={c} position={[0.9, 7.6 - i * 0.4, 0]} rotation={[0, 0, Math.sin(f / 10 + i) * 0.04]}>
                <planeGeometry args={[1.8, 0.4]} />
                <meshStandardMaterial color={c} side={THREE.DoubleSide} />
              </mesh>
            ))}
            <mesh position={[0.9, 7.2, 0.01]}>
              <ringGeometry args={[0.1, 0.13, 24]} />
              <meshBasicMaterial color="#000080" />
            </mesh>
          </group>
        )}
        {night &&
          new Array(10).fill(0).map((_, i) => (
            <Bean key={i} position={[-6 + (i % 5) * 2.2, 0, 26 + Math.floor(i / 5) * 1.6]} rotY={Math.PI} scale={0.9} pose={BP.sit} look={{ body: ["#e07a1a", "#2a6ac0", "#c0392b", "#3a8a4a", "#8a3a8a"][i % 5], legs: "#2f3440", hat: "hair", hatColor: "#1a1a1a", skin: "#c98e6a" }} />
          ))}
      </>
    );
  }
  if (x.set === "cell") return <Cell f={f} lying={x.lying === true} plate={x.plate === true} />;
  if (x.set === "names") return <Corridor />;
  return (
    <>
      <Studio top="#d0c4b0" horizon="#f2ece0" floor="#c8b89a" warm size={8} fogNear={16} fogFar={60} />
      <Box p={[0, 2, -5]} s={[16, 4, 0.6]} />
      <Kolhu f={f} whip={after(x.whipAt) ? Math.min(1, ((f % 30) / 6)) : 0} target={x.target === true || after(x.targetAt)} />
      {x.fetters === true && <Fetters position={[0, 0.01, 2.4]} />}
      {x.plate === true && (
        <group position={[1.2, 0.02, 2.6]}>
          <mesh>
            <cylinderGeometry args={[0.24, 0.2, 0.04, 16]} />
            <meshStandardMaterial color="#8a8a8a" metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.04, 0]} scale={[1, 0.3, 1]}>
            <sphereGeometry args={[0.06, 8, 6]} />
            <meshStandardMaterial color="#f0ead8" />
          </mesh>
        </group>
      )}
      {x.sweat === true &&
        new Array(3).fill(0).map((_, i) => (
          <sprite key={i} position={[(rand(i, 2) - 0.5) * 6, 0.2, (rand(i + 1, 2) - 0.5) * 4]} scale={[2, 0.6, 1]}>
            <spriteMaterial map={softTexture()} color="#d8c8a8" transparent opacity={0.4} depthWrite={false} />
          </sprite>
        ))}
    </>
  );
};

export const SCENES = makeScenes(World, {
  hook: sh([6.5, 3.2, 7], [5.2, 2.6, 5.4], [1.2, 1.2, 0], [1.4, 1.3, 0], { entry: false, exp: 1.25, x: { target: false, whipAt: "kolhu" }, ov: [date("1910", "SAN", "1910"), stamp("KAALA PAANI!", "kaala", { size: 96, until: "bail" }), stamp("BAIL KI TARAH!", "bail", { size: 90 })] }),
  ship: sh([2, 3, 13], [3, 2.4, 10], [0, 1.4, 0], [2, 1.4, 0], { exp: 1.2, x: { set: "ship" }, ov: [chip("JAHAAZ MEIN THOONSKAR", "jahaaz", { bg: "#1a2a3a", until: "andaman" }), tag("1000+ KM DOOR: ANDAMAN", "andaman", { size: 46 })] }),
  name: sh([-6, 2, 16], [-2, 2.2, 14], [0, 1.4, 0], [4, 1.4, 0], { exp: 1.2, x: { set: "ship" }, ov: [stamp("KAALA PAANI", "kaala", { size: 100, until: "ummeed" }), chip("GHAR LAUTNE KI UMMEED KHATM", "ummeed", { bg: "#2a2a2a" })] }),
  jail: sh([0, 70, 46], [0, 52, 36], [0, 0, 0], [0, 0, 0], { exp: 1.15, x: { set: "jail", wings: "build" }, ov: [tag("CELLULAR JAIL, PORT BLAIR", "cellular", { size: 44, until: "saat" }), chip("7 WINGS", "saat", { bg: "#5a2a2a", until: "sau" }), stamp("~700 KOTHRIYAN", "sau", { size: 84 })] }),
  cell: sh([0.4, 1.7, 3.6], [0.2, 1.6, 2.6], [-0.2, 1.2, -0.6], [-0.3, 1.1, -0.6], { exp: 1.4, x: { set: "cell" }, ov: [chip("AKELI KOTHRI", "kothriyan", { bg: "#2a2a2a", until: "baat" }), stamp("KISI SE BAAT NAHI", "baat", { size: 74 })] }),
  kolhu: sh([7, 2.2, 5], [5.4, 1.9, 4.2], [1, 1.2, 0], [1.4, 1.1, 0], { exp: 1.25, x: { targetAt: "tees", sweat: true }, ov: [stamp("~30 POUND TEL!", "tees", { size: 86 })] }),
  punish: sh([1.2, 1.6, 5.2], [0.8, 1.2, 4.0], [0.4, 0.4, 2.4], [0.6, 0.3, 2.5], { exp: 1.25, x: { whipAt: "kode", fetters: true, plate: true }, flash: "kode", ov: [chip("TARGET ADHOORA?", "target", { bg: "#3a3a3a", until: "kode" }), stamp("KODE!", "kode", { size: 120, until: "bediyan" }), stamp("BEDIYAN!", "bediyan", { size: 110 })] }),
  names: sh([0.6, 2.2, 4.6], [0.2, 2.2, 3.0], [-1.4, 2.6, 0], [-1.4, 2.6, -1.4], { exp: 1.2, x: { set: "names" }, ov: [chip("YAHAN KAID RAHE", "krantikaari", { bg: "#1b5e20" })] }),
  strike: sh([1.2, 1.9, 3.2], [0.6, 1.6, 2.4], [0, 0.4, 0], [0, 0.4, 0], { sepia: true, exp: 1.4, x: { set: "cell", lying: true, plate: true }, ov: [stamp("BHOOKH HADTAAL", "bhookh", { size: 80, until: "jaan" }), chip("KUCH NE JAAN GANWAYI", "jaan", { bg: "#3a1a1a" })] }),
  today: sh([0, 12, 52], [0, 9, 42], [0, 4, 0], [0, 5, 0], { exp: 1.3, x: { set: "today" }, ov: [tag("RASHTRIYA SMAARAK", "rashtriya", { size: 54, until: "kahani" }), chip("LIGHT & SOUND SHOW", "kahani", { bg: "#1a2a5a" })] }),
  cta: sh([0, 40, 50], [0, 32, 40], [0, 2, 0], [0, 2, 0], { exp: 1.3, x: { set: "today" }, ov: [cta("1 HAFTA", "1 SAAL")] }),
});

const short = makeShort({ timeline: timelineJson as Timeline, scenes: SCENES, audio: "kaala-paani/mix.m4a", line1: "AGAR AAPKO MILTI", line2: "KAALA PAANI KI SAZA...", nudge: "name" });
export const KaalaPaani = short.Ep;
export const kaalaPaaniFrames = short.total;
