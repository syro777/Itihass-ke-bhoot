import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { BP, Bean, BeanLook } from "../../components/three/Bean";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { Studio } from "../../components/three/Studio";
import { rand, softTexture, textTexture } from "../../components/three/World";
import { lerp, Timeline } from "../../lib/util";
import timelineJson from "../../data/mummy-pharaoh.timeline.json";

const SKIN = "#c98e6a";
const LINEN = "#e8dcc0";
const GOLD = "#e0b030";
const PRIEST: BeanLook = { body: "#f0ead8", legs: "#a8744e", hat: "none", skin: "#a8744e" };

const Std: React.FC = () => <Studio top="#d4bf98" horizon="#f2e6cc" floor="#e6d6b6" warm size={8} fogNear={16} fogFar={60} />;

/** Anubis-masked embalmer. */
const Anubis: React.FC<{ position: V3; rotY?: number; pose?: typeof BP.idle; held?: BeanLook["held"] }> = ({ position, rotY = 0, pose = BP.hold, held = "none" }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <Bean position={[0, 0, 0]} scale={1} pose={pose} look={{ ...PRIEST, held }} />
    <group position={[0, 2.05, 0]}>
      <mesh>
        <sphereGeometry args={[0.36, 14, 12]} />
        <meshStandardMaterial color="#141414" />
      </mesh>
      <mesh position={[0, -0.05, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.16, 0.55, 10]} />
        <meshStandardMaterial color="#141414" />
      </mesh>
      {[-0.17, 0.17].map((x) => (
        <mesh key={x} position={[x, 0.42, 0]} rotation={[0, 0, x > 0 ? -0.12 : 0.12]}>
          <coneGeometry args={[0.1, 0.45, 4]} />
          <meshStandardMaterial color="#141414" />
        </mesh>
      ))}
      {[-0.12, 0.12].map((x) => (
        <mesh key={`e${x}`} position={[x, 0.08, 0.3]}>
          <sphereGeometry args={[0.035, 8, 6]} />
          <meshBasicMaterial color={GOLD} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, -0.38, 0]}>
        <torusGeometry args={[0.32, 0.06, 8, 24]} />
        <meshStandardMaterial color={GOLD} metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  </group>
);

/** The body lying on the table along x (head at -x). xray 0..1 shows organs. */
const Body: React.FC<{ xray: number; brainOut: number; organsOut: number; salt: number; wrap: number; heartGlow: number }> = ({ xray, brainOut, organsOut, salt, wrap, heartGlow }) => {
  const f = useCurrentFrame();
  const op = 1 - 0.72 * xray;
  const skin = wrap > 0.5 ? LINEN : SKIN;
  const m = <meshStandardMaterial color={skin} transparent={op < 1} opacity={op} roughness={0.7} depthWrite={op >= 1} />;
  const organ = (c: string, e = 0) => <meshStandardMaterial color={c} roughness={0.5} emissive={c} emissiveIntensity={e} />;
  const out = (k: number) => Math.min(1, Math.max(0, organsOut * 1.6 - k));
  return (
    <group position={[0, 1.36, 0]}>
      <mesh position={[-1.55, 0.12, 0]} castShadow>
        <sphereGeometry args={[0.3, 20, 16]} />
        {m}
      </mesh>
      <mesh position={[-1.62, 0.42, 0]} rotation={[0, 0, 0.3]} castShadow>
        <coneGeometry args={[0.06, 0.16, 8]} />
        {m}
      </mesh>
      <mesh position={[-0.55, 0.06, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.34, 1.1, 8, 16]} />
        {m}
      </mesh>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh position={[-0.55, 0.0, sd * 0.42]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <capsuleGeometry args={[0.09, 1.1, 6, 10]} />
            {m}
          </mesh>
          <mesh position={[0.95, 0.0, sd * 0.15]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <capsuleGeometry args={[0.13, 1.5, 6, 10]} />
            {m}
          </mesh>
        </group>
      ))}
      {wrap > 0 &&
        new Array(Math.round(22 * wrap)).fill(0).map((_, i) => (
          <mesh key={`w${i}`} position={[-1.75 + i * 0.17, 0.06, 0]} rotation={[0, 0, Math.PI / 2 + 0.15 * Math.sin(i)]}>
            <torusGeometry args={[i < 3 ? 0.31 : i < 14 ? 0.47 : 0.3, 0.025, 6, 24]} />
            <meshStandardMaterial color="#d8c8a0" roughness={1} />
          </mesh>
        ))}
      {wrap > 0.6 &&
        [-0.9, -0.6, -0.3].map((x, i) => (
          <mesh key={`a${i}`} position={[x, 0.42, (i - 1) * 0.12]}>
            <sphereGeometry args={[0.05, 8, 6]} />
            <meshStandardMaterial color={i === 1 ? GOLD : "#2a8ab0"} metalness={0.5} roughness={0.3} emissive={i === 1 ? "#6a4a08" : "#0a3a5a"} emissiveIntensity={0.5} />
          </mesh>
        ))}
      {/* organs */}
      {xray > 0 && (
        <group>
          <mesh position={[-1.55, 0.14, 0]} scale={Math.max(0.001, 1 - brainOut)}>
            <sphereGeometry args={[0.2, 16, 12]} />
            {organ("#e88aa0", 0.15)}
          </mesh>
          {[-1, 1].map((sd) => (
            <mesh key={sd} position={[-0.92, 0.12 + out(0) * 1.4, sd * 0.15]} scale={[0.22 * (1 - out(0) * 0.4), 0.13, 0.11]}>
              <sphereGeometry args={[1, 14, 10]} />
              {organ("#f0a0a8", 0.1)}
            </mesh>
          ))}
          <mesh position={[-0.78, 0.15, 0.05]} scale={1 + 0.12 * Math.sin(f / 4) * heartGlow}>
            <sphereGeometry args={[0.085, 14, 10]} />
            {organ("#d0182a", 0.3 + heartGlow)}
          </mesh>
          <mesh position={[-0.48, 0.08 + out(0.2) * 1.4, -0.13]} scale={[0.17, 0.08, 0.13]}>
            <sphereGeometry args={[1, 14, 10]} />
            {organ("#7a1a1a", 0.1)}
          </mesh>
          <mesh position={[-0.45, 0.1 + out(0.4) * 1.4, 0.14]} scale={[0.12, 0.08, 0.09]}>
            <sphereGeometry args={[1, 14, 10]} />
            {organ("#e0c090", 0.1)}
          </mesh>
          <mesh position={[-0.1, 0.06 + out(0.6) * 1.4, 0]} rotation={[Math.PI / 2, 0, f * 0.01]} scale={0.1}>
            <torusKnotGeometry args={[1, 0.38, 64, 8, 3, 5]} />
            {organ("#e89a9a", 0.1)}
          </mesh>
        </group>
      )}
      {/* natron salt mound */}
      {salt > 0 && (
        <group>
          <mesh position={[-0.2, 0.05, 0]} scale={[2.3, 0.55 * salt, 0.75]}>
            <sphereGeometry args={[1, 24, 14]} />
            <meshStandardMaterial color="#f4f2ec" roughness={1} />
          </mesh>
          {new Array(40).fill(0).map((_, i) => (
            <mesh key={`s${i}`} position={[-2.2 + rand(i, 3) * 4, 0.3 * salt + rand(i + 1, 3) * 0.2 * salt, (rand(i + 2, 3) - 0.5) * 1.2]}>
              <boxGeometry args={[0.05, 0.05, 0.05]} />
              <meshStandardMaterial color="#ffffff" />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};

const Table: React.FC = () => (
  <group>
    <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
      <boxGeometry args={[4.4, 0.35, 1.5]} />
      <meshStandardMaterial color="#d8c8a8" roughness={1} />
    </mesh>
    {[-1.7, 1.7].map((x) => (
      <mesh key={x} position={[x, 0.42, 0]} castShadow>
        <boxGeometry args={[0.5, 0.85, 1.2]} />
        <meshStandardMaterial color="#c8b898" roughness={1} />
      </mesh>
    ))}
  </group>
);

const Hook: React.FC<{ k: number; pull: number }> = ({ k, pull }) => {
  const f = useCurrentFrame();
  const tex = softTexture();
  const tip: V3 = [-1.62, 1.8, 0];
  const start: V3 = [-2.9, 3.2, 0];
  const p: V3 = [lerp(start[0], tip[0], k) - pull * 0.6, lerp(start[1], tip[1], k) + pull * 0.6, 0];
  return (
    <group>
      <group position={p} rotation={[0, 0, -0.85]}>
        <mesh position={[0, 0.8, 0]}>
          <cylinderGeometry args={[0.018, 0.018, 1.6, 6]} />
          <meshStandardMaterial color="#b8862a" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0.06, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.06, 0.015, 6, 12, Math.PI]} />
          <meshStandardMaterial color="#b8862a" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.65, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.25, 8]} />
          <meshStandardMaterial color="#5a3a1e" />
        </mesh>
      </group>
      {pull > 0 &&
        new Array(8).fill(0).map((_, i) => {
          const q = ((f * 0.035 + i / 8) % 1);
          return (
            <mesh key={i} position={[tip[0] - q * 1.4, tip[1] + q * 1.1 - q * q * 1.6, (rand(i, 4) - 0.5) * 0.3]}>
              <sphereGeometry args={[0.04 + rand(i + 1, 4) * 0.03, 8, 6]} />
              <meshStandardMaterial color="#e88aa0" roughness={0.4} />
            </mesh>
          );
        })}
      {pull > 0 && (
        <sprite position={[tip[0], tip[1] + 0.1, 0]} scale={[0.6, 0.6, 1]}>
          <spriteMaterial map={tex} color="#ff9aa8" transparent opacity={0.4} depthWrite={false} />
        </sprite>
      )}
    </group>
  );
};

const CanopicJar: React.FC<{ position: V3; head: "human" | "baboon" | "jackal" | "falcon"; fill: number }> = ({ position, head, fill }) => {
  const c = { human: "#c98e6a", baboon: "#8a8a80", jackal: "#1a1a1a", falcon: "#7a5a3a" }[head];
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.2, 0.9, 18]} />
        <meshStandardMaterial color="#efe6d6" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.5, 0.25]}>
        <planeGeometry args={[0.14, 0.4]} />
        <meshBasicMaterial color="#2a5a8a" />
      </mesh>
      <group position={[0, 1.08 + (1 - fill) * 0.5, 0]}>
        <mesh>
          <sphereGeometry args={[0.24, 14, 12]} />
          <meshStandardMaterial color={c} roughness={0.6} />
        </mesh>
        {head === "jackal" &&
          [-0.1, 0.1].map((x) => (
            <mesh key={x} position={[x, 0.26, 0]}>
              <coneGeometry args={[0.06, 0.24, 4]} />
              <meshStandardMaterial color={c} />
            </mesh>
          ))}
        {(head === "jackal" || head === "baboon") && (
          <mesh position={[0, -0.03, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.09, head === "jackal" ? 0.3 : 0.15, 8]} />
            <meshStandardMaterial color={c} />
          </mesh>
        )}
        {head === "falcon" && (
          <mesh position={[0, -0.02, 0.24]} rotation={[Math.PI / 2 + 0.6, 0, 0]}>
            <coneGeometry args={[0.05, 0.16, 6]} />
            <meshStandardMaterial color={GOLD} />
          </mesh>
        )}
        {head === "human" && (
          <mesh position={[0, 0.02, -0.02]} scale={[1.15, 1.1, 1.1]}>
            <sphereGeometry args={[0.24, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
            <meshStandardMaterial color="#2a4a8a" />
          </mesh>
        )}
      </group>
    </group>
  );
};

const Scale: React.FC<{ tilt: number; glow: number }> = ({ tilt, glow }) => {
  const feather = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.quadraticCurveTo(0.18, 0.4, 0.04, 0.9);
    s.quadraticCurveTo(-0.12, 0.4, 0, 0);
    return new THREE.ShapeGeometry(s);
  }, []);
  return (
    <group position={[0, 0, 0]}>
      <mesh position={[0, 1.4, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.12, 2.8, 12]} />
        <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.25} emissive="#5a3a08" emissiveIntensity={glow} />
      </mesh>
      <group position={[0, 2.8, 0]} rotation={[0, 0, tilt]}>
        <mesh>
          <boxGeometry args={[2.8, 0.08, 0.08]} />
          <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.25} />
        </mesh>
        {[-1.3, 1.3].map((x, i) => (
          <group key={x} position={[x, 0, 0]} rotation={[0, 0, -tilt]}>
            <mesh position={[0, -0.6, 0]}>
              <cylinderGeometry args={[0.005, 0.005, 1.2, 4]} />
              <meshStandardMaterial color="#8a6a2a" />
            </mesh>
            <mesh position={[0, -1.2, 0]}>
              <cylinderGeometry args={[0.38, 0.3, 0.06, 20]} />
              <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.25} />
            </mesh>
            {i === 0 ? (
              <mesh position={[0, -1.08, 0]}>
                <sphereGeometry args={[0.13, 14, 10]} />
                <meshStandardMaterial color="#d0182a" emissive="#d0182a" emissiveIntensity={0.4 + glow} />
              </mesh>
            ) : (
              <mesh geometry={feather} position={[0, -1.18, 0]} rotation={[0, 0, 0.1]}>
                <meshStandardMaterial color="#f6f6f0" side={THREE.DoubleSide} emissive="#ffffff" emissiveIntensity={0.25} />
              </mesh>
            )}
          </group>
        ))}
      </group>
    </group>
  );
};

const Sarcophagus: React.FC<{ open: number }> = ({ open }) => (
  <group position={[0, 0.5, 0]}>
    <mesh position={[0, 0.25, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.7]} castShadow>
      <capsuleGeometry args={[0.55, 2.6, 8, 16]} />
      <meshStandardMaterial color={GOLD} metalness={0.75} roughness={0.3} emissive="#4a3008" emissiveIntensity={0.3} />
    </mesh>
    <group position={[0, 0.6 + open * 0.8, -open * 1.2]} rotation={[open * 0.8, 0, 0]}>
      <mesh position={[-1.55, 0.05, 0]}>
        <sphereGeometry args={[0.45, 18, 14]} />
        <meshStandardMaterial color={GOLD} metalness={0.75} roughness={0.25} emissive="#4a3008" emissiveIntensity={0.3} />
      </mesh>
      {[-0.12, 0.12].map((z) => (
        <mesh key={z} position={[-1.55, 0.5, z]} rotation={[0, 0, 0]}>
          <sphereGeometry args={[0.05, 8, 6]} />
          <meshStandardMaterial color="#111" />
        </mesh>
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[-1.95 + i * 0.07, -0.05, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.47, 0.03, 6, 24, Math.PI]} />
          <meshStandardMaterial color="#1a3a8a" />
        </mesh>
      ))}
    </group>
  </group>
);

const Apothecary: React.FC<{ f: number; eatAt: boolean }> = ({ f, eatAt }) => {
  const label = useMemo(() => textTexture([{ text: "MUMIA", size: 120, color: "#2a1a10", font: "900" }], 512, 200, "#f0e6c8"), []);
  const jars = useMemo(() => new Array(14).fill(0).map((_, i) => ({ x: -2.4 + (i % 7) * 0.8, y: 1.9 + Math.floor(i / 7) * 1.1, c: ["#4a6a3a", "#8a4a2a", "#3a4a7a", "#6a5a3a"][i % 4] })), []);
  return (
    <>
      <mesh position={[0, 2.4, -1.4]} receiveShadow>
        <boxGeometry args={[6.4, 4.8, 0.3]} />
        <meshStandardMaterial color="#5a3a22" />
      </mesh>
      {[1.4, 2.5].map((y) => (
        <mesh key={y} position={[0, y, -1.05]}>
          <boxGeometry args={[6, 0.08, 0.5]} />
          <meshStandardMaterial color="#3a2414" />
        </mesh>
      ))}
      {jars.map((j, i) => (
        <mesh key={i} position={[j.x, j.y - 0.22 + (j.y > 2 ? 0 : 0), -1.05]} castShadow>
          <cylinderGeometry args={[0.18, 0.2, 0.5, 12]} />
          <meshStandardMaterial color={j.c} roughness={0.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.5, 0.4]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 1.0, 1.4]} />
        <meshStandardMaterial color="#6a4428" />
      </mesh>
      <group position={[-0.6, 1.0, 0.4]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.32, 0.26, 0.7, 16]} />
          <meshStandardMaterial color="#d8d0c0" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.48, 0.33]}>
          <planeGeometry args={[0.6, 0.24]} />
          <meshBasicMaterial map={label} />
        </mesh>
      </group>
      <group position={[0.6, 1.0, 0.5]}>
        <mesh position={[0, 0.18, 0]} castShadow>
          <cylinderGeometry args={[0.36, 0.26, 0.36, 18, 1, true]} />
          <meshStandardMaterial color="#8a8a80" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.3, 0]} scale={[1, 0.35, 1]}>
          <sphereGeometry args={[0.3, 14, 10]} />
          <meshStandardMaterial color="#6a4a2a" roughness={1} />
        </mesh>
        <mesh position={[0.1, 0.55, 0]} rotation={[0, 0, -0.4 + Math.sin(f / 5) * 0.2]}>
          <cylinderGeometry args={[0.05, 0.08, 0.7, 8]} />
          <meshStandardMaterial color="#9a9a90" />
        </mesh>
      </group>
      <Bean position={[1.25, 0, 1.25]} rotY={-0.4} scale={1.05} pose={eatAt ? { ...BP.facepalm, ra: [2.4, -0.3] } : BP.hold} look={{ body: "#2a2a3a", legs: "#3a2a1a", hat: "hair", hatColor: "#4a3020", skin: "#e8c0a0", beard: "#4a3020" }} />
      {eatAt &&
        new Array(6).fill(0).map((_, i) => (
          <mesh key={i} position={[1.05 + Math.sin(i + f / 4) * 0.08, 1.95 - ((f * 0.02 + i / 6) % 1) * 0.5, 1.6]}>
            <sphereGeometry args={[0.025, 6, 4]} />
            <meshStandardMaterial color="#6a4a2a" />
          </mesh>
        ))}
    </>
  );
};

const World: React.FC<WP> = ({ f, t, x, ramp, after }) => {
  const xray = x.xray === true ? 1 : ramp(x.xrayAt, 12);
  const rodIn = x.rod === true ? 1 : ramp(x.rodAt, 20);
  const pull = after(x.pullAt) ? 1 : 0;
  const brainOut = x.brainGone === true ? 1 : ramp(x.pullAt, 40);
  const organsOut = ramp(x.organsAt, 40) * (x.organs === true ? 1 : 0);
  const salt = x.salt === true ? Math.min(1, t * 2) : 0;
  const wrap = x.wrap === true ? Math.min(1, t * 1.4) : x.wrapped === true ? 1 : 0;
  if (x.set === "jars") {
    const heads: ("human" | "baboon" | "jackal" | "falcon")[] = ["human", "baboon", "jackal", "falcon"];
    const keys = ["phephde", "liver", "pet", "aantein"];
    return (
      <>
        <Std />
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.6, 1, 1.4]} />
          <meshStandardMaterial color="#d8c8a8" />
        </mesh>
        {heads.map((h, i) => {
          const k = ramp(keys[i], 14);
          return (
            <group key={h}>
              <CanopicJar position={[-1.65 + i * 1.1, 1, 0]} head={h} fill={k} />
              {k < 1 && (
                <mesh position={[-1.65 + i * 1.1, 1.0 + 2.6 * (1 - k), 0]}>
                  <sphereGeometry args={[0.16, 12, 10]} />
                  <meshStandardMaterial color={["#f0a0a8", "#7a1a1a", "#e0c090", "#e89a9a"][i]} />
                </mesh>
              )}
            </group>
          );
        })}
      </>
    );
  }
  if (x.set === "heart") {
    return (
      <>
        <Studio top="#3a2a10" horizon="#a8782a" floor="#c8a060" warm size={8} fogNear={14} fogFar={50} />
        <pointLight position={[0, 4, 3]} color="#ffd890" intensity={30} distance={14} />
        <Scale tilt={Math.sin(f / 18) * 0.12 * (1 - Math.min(1, t * 1.2))} glow={0.5 + 0.3 * Math.sin(f / 6)} />
        <Anubis position={[2.2, 0, 0.6]} rotY={-0.6} pose={BP.point} />
      </>
    );
  }
  if (x.set === "coffin") {
    return (
      <>
        <Studio top="#2a1e10" horizon="#8a6a3a" floor="#a8885a" warm size={8} fogNear={14} fogFar={50} />
        <pointLight position={[0, 4, 3]} color="#ffd890" intensity={26} distance={14} />
        <Sarcophagus open={x.closeAt ? 1 - ramp(x.closeAt, 18) : 0} />
        {x.closeAt !== undefined && ramp(x.closeAt, 18) < 0.95 && (
          <group position={[0, -0.75, 0]}>
            <Body xray={0} brainOut={1} organsOut={0} salt={0} wrap={1} heartGlow={0} />
          </group>
        )}
      </>
    );
  }
  if (x.set === "europe") {
    return (
      <>
        <Studio top="#4a3a2a" horizon="#b89a72" floor="#8a6a48" warm size={8} fogNear={14} fogFar={50} />
        <Apothecary f={f} eatAt={after(x.eatAt)} />
      </>
    );
  }
  return (
    <>
      <Std />
      <Table />
      <Body xray={xray} brainOut={brainOut} organsOut={organsOut} salt={salt} wrap={wrap} heartGlow={x.heart === true ? 1 : 0} />
      {(x.rod === true || x.rodAt !== undefined) && <Hook k={rodIn} pull={pull ? 1 : 0} />}
      {x.basket === true && (
        <group position={[-3.2, 0, 1.2]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.45, 0.35, 0.7, 16, 1, true]} />
            <meshStandardMaterial color="#a8845a" roughness={1} side={THREE.DoubleSide} />
          </mesh>
          {new Array(7).fill(0).map((_, i) => (
            <mesh key={i} position={[(rand(i, 6) - 0.5) * 0.5, 0.6 + rand(i + 1, 6) * 0.15 + (i === 6 ? Math.max(0, 1.2 - (f % 60) / 20) : 0), (rand(i + 2, 6) - 0.5) * 0.5]}>
              <sphereGeometry args={[0.07 + rand(i + 3, 6) * 0.04, 8, 6]} />
              <meshStandardMaterial color="#e88aa0" roughness={0.4} />
            </mesh>
          ))}
        </group>
      )}
      {x.priests === true && (
        <>
          <Anubis position={[-2.6, 0, -0.6]} rotY={0.9} pose={BP.hold} />
          <Bean position={[0.4, 0, -1.3]} rotY={0.2} scale={1} pose={x.knife === true ? BP.point : BP.hold} look={{ ...PRIEST, held: x.knife === true ? "stick" : "none" }} />
        </>
      )}
    </>
  );
};

export const SCENES = makeScenes(World, {
  hook: sh([-0.2, 3.0, 4.6], [-0.9, 2.6, 3.3], [-1.1, 1.4, 0], [-1.4, 1.6, 0], { entry: false, exp: 1.2, x: { xrayAt: "dimaag", rodAt: "naak", pullAt: "kheencha", priests: true }, ov: [chip("3000 SAAL PEHLE...", "teen", { bg: "#5a3a10", until: "firaun" }), tag("AAP: FIRAUN", "firaun", { size: 52, until: "dimaag" }), stamp("DIMAAG BAHAR!", "dimaag", { size: 96 })] }),
  hookrod: sh([-2.2, 2.4, 1.6], [-2.0, 2.2, 1.1], [-1.65, 1.8, 0], [-1.65, 1.8, 0], { exp: 1.2, x: { xray: true, rod: true, pullAt: "tukdon" }, ov: [tag("LAMBA HOOK", "hook", { size: 54, until: "tukdon" }), stamp("TUKDON MEIN!", "tukdon", { size: 92 })] }),
  trash: sh([-1.8, 1.8, 3.6], [-2.2, 1.5, 2.9], [-3.2, 0.5, 1.2], [-3.2, 0.4, 1.2], { exp: 1.2, x: { xray: true, brainGone: true, basket: true }, ov: [stamp("BEKAAR!", "bekaar", { size: 110, until: "phenk" }), chip("SEEDHA KACHRE MEIN", "phenk", { bg: "#3a3a3a" })] }),
  cut: sh([0.3, 3.4, 2.6], [-0.2, 2.8, 1.9], [-0.5, 1.4, 0], [-0.5, 1.6, 0], { exp: 1.2, x: { xray: true, brainGone: true, organs: true, organsAt: "ang", priests: true, knife: true }, ov: [tag("BAAYI TARAF CHEERA", "baayi", { size: 48, until: "ang" }), stamp("ANG BAHAR!", "ang", { size: 96 })] }),
  jars: sh([0, 2.7, 6.8], [0, 2.4, 5.8], [0, 1.4, 0], [0, 1.4, 0], { exp: 1.2, x: { set: "jars" }, ov: [chip("4 JAAR, 4 ANG", "jaaron", { bg: "#2a4a8a" })] }),
  heart: sh([0.4, 2.4, 7.0], [0.2, 2.3, 6.0], [0, 1.9, 0], [0, 2.0, 0], { exp: 1.3, x: { set: "heart" }, ov: [stamp("DIL ANDAR HI!", "dil", { size: 88, until: "hisaab" }), chip("PARLOK MEIN HISAAB", "hisaab", { bg: "#6a4a10" })] }),
  salt: sh([0.8, 3.6, 3.6], [0.4, 3.0, 2.8], [-0.4, 1.4, 0], [-0.4, 1.5, 0], { exp: 1.2, x: { salt: true, brainGone: true }, ov: [stamp("40 DIN!", "chaalis", { size: 110, until: "natron" }), tag("NATRON NAMAK", "natron", { size: 56 })] }),
  wrap: sh([-0.4, 2.8, 2.8], [-0.6, 2.4, 2.2], [-0.5, 1.4, 0], [-0.5, 1.4, 0], { exp: 1.2, x: { wrap: true, brainGone: true, priests: true }, ov: [stamp("SAIKDON METER!", "saikdon", { size: 84, until: "taaveezon" }), tag("TAAVEEZ + PATTIYAN", "taaveezon", { size: 50 })] }),
  days: sh([2.8, 3.6, 6.0], [2.0, 3.0, 5.0], [-0.4, 0.7, 0], [-0.4, 0.7, 0], { exp: 1.3, x: { set: "coffin", closeAt: "sattar" }, ov: [stamp("70 DIN!", "sattar", { size: 120 })] }),
  twist: sh([0.6, 2.3, 5.2], [0.8, 2.1, 4.4], [0.4, 1.5, 0.3], [0.6, 1.6, 0.5], { exp: 1.3, x: { set: "europe", eatAt: "powder" }, ov: [date("1600s", "EUROPE", "europe"), stamp("MUMMY POWDER = DAWA?!", "mummy", { size: 66 })] }),
  cta: sh([3.0, 3.8, 6.4], [2.2, 3.2, 5.4], [-0.4, 0.7, 0], [-0.4, 0.7, 0], { exp: 1.3, x: { set: "coffin" }, ov: [cta("HAAN", "NAHI")] }),
});

const short = makeShort({ timeline: timelineJson as Timeline, scenes: SCENES, audio: "mummy-pharaoh/mix.m4a", line1: "AGAR AAP FIRAUN HOTE", line2: "TO MARNE KE BAAD...", nudge: "trash" });
export const Mummy = short.Ep;
export const mummyFrames = short.total;
