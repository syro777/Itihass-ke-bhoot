/* Chernobyl's Elephant's Foot as a Zack-style "Agar aap..." explainer: clean studio sets, cutaways and an X-ray body.
 * All models are original low-poly builds; the drone is a generic fixed-wing shape. */
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { BP, Bean, BeanLook } from "../../components/three/Bean";
import { Burst } from "../../components/three/Mystery3D";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { Studio } from "../../components/three/Studio";
import { fbm, rand, SkyDome, softTexture, Stars } from "../../components/three/World";
import { lerp, Timeline } from "../../lib/util";
import timelineJson from "../../data/chernobyl-foot.timeline.json";

const YOU: BeanLook = { body: "#2a6ab0", legs: "#2a2f3a", hat: "hair", hatColor: "#2a1a10", skin: "#e8c0a0" };
const WORKER: BeanLook = { body: "#f08a1a", legs: "#2a2f3a", hat: "cap", hatColor: "#f4d020", skin: "#e8c0a0" };
const CONCRETE = "#8a8a84";

const Box: React.FC<{ p: V3; s: V3; c?: string; r?: V3; e?: string; ei?: number; op?: number }> = ({ p, s, c = CONCRETE, r = [0, 0, 0], e, ei = 0, op }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.85} emissive={e ?? "#000"} emissiveIntensity={ei} transparent={op !== undefined} opacity={op ?? 1} />
  </mesh>
);

/* ---------------- the Elephant's Foot ---------------- */
const Foot: React.FC<{ position?: V3; s?: number; glow?: number; form?: number }> = ({ position = [0, 0, 0], s = 1, glow = 1, form = 1 }) => {
  const f = useCurrentFrame();
  const geo = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const y = (i / 24) * 2.2;
      const r = 0.75 + 0.55 * Math.exp(-y * 2.2) + 0.06 * Math.sin(y * 9);
      pts.push(new THREE.Vector2(r, y));
    }
    pts.push(new THREE.Vector2(0.01, 2.25));
    const g = new THREE.LatheGeometry(pts, 40);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const n = fbm(x * 2 + 5, z * 2 + y * 1.5, 4, 7) - 0.5;
      const k = 1 + n * 0.35;
      pos.setX(i, x * k);
      pos.setZ(i, z * k);
      pos.setY(i, y + n * 0.15);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const tex = softTexture();
  const pulse = 0.5 + 0.5 * Math.sin(f / 7);
  return (
    <group position={position} scale={[s, s * form, s]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color="#3a2e26" roughness={0.6} metalness={0.25} emissive="#ff4a10" emissiveIntensity={(0.05 + 0.04 * pulse) * glow} flatShading />
      </mesh>
      {/* toes / drips */}
      {[0, 1, 2, 3, 4].map((k) => (
        <mesh key={k} position={[Math.cos(k * 1.3) * 1.2, 0.12, Math.sin(k * 1.3) * 1.2]} scale={[1, 0.5, 1]}>
          <sphereGeometry args={[0.32, 10, 8]} />
          <meshStandardMaterial color="#2e241e" roughness={0.7} emissive="#ff4a10" emissiveIntensity={0.05 * glow} flatShading />
        </mesh>
      ))}
      <sprite position={[0, 1.2, 0]} scale={[5 * glow, 5 * glow, 1]}>
        <spriteMaterial map={tex} color="#9aff4a" transparent opacity={(0.1 + 0.08 * pulse) * glow} depthWrite={false} />
      </sprite>
      <pointLight position={[0, 1.4, 1.6]} color="#ffa060" intensity={3 * glow} distance={6} />
    </group>
  );
};

/** dark basement corridor with pipes */
const Corridor: React.FC = () => (
  <>
    <fog attach="fog" args={["#0e120e", 6, 26]} />
    <color attach="background" args={["#0a0c0a"]} />
    <ambientLight intensity={0.45} color="#b8c8b0" />
    <hemisphereLight args={["#c8d8c0", "#1a1a14", 0.5]} />
    <directionalLight position={[3, 6, 6]} intensity={0.9} color="#e0f0d8" castShadow shadow-mapSize-width={1024} shadow-mapSize-height={1024} />
    <Box p={[0, -0.1, 0]} s={[12, 0.2, 20]} c="#3a3a34" />
    <Box p={[-4, 2.5, 0]} s={[0.3, 5.2, 20]} c="#4a4a44" />
    <Box p={[4, 2.5, 0]} s={[0.3, 5.2, 20]} c="#4a4a44" />
    <Box p={[0, 2.5, -6]} s={[8, 5.2, 0.3]} c="#3a3a34" />
    <Box p={[0, 5.1, 0]} s={[8.3, 0.2, 20]} c="#2a2a26" />
    {[-1.5, 0, 1.5].map((x) => (
      <mesh key={x} position={[x, 4.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 20, 10]} />
        <meshStandardMaterial color="#6a6a60" metalness={0.6} roughness={0.5} />
      </mesh>
    ))}
    <mesh position={[0, 4.9, -2]}>
      <boxGeometry args={[1.2, 0.08, 0.3]} />
      <meshBasicMaterial color="#d8f0c0" />
    </mesh>
    <pointLight position={[0, 4.5, -2]} color="#c8e8b0" intensity={6} distance={10} />
  </>
);

const Geiger: React.FC<{ position: V3; f: number; rate?: number }> = ({ position, f, rate = 1 }) => (
  <group position={position} rotation={[0.3, 0, 0]}>
    <Box p={[0, 0, 0]} s={[0.36, 0.22, 0.5]} c="#e8c020" />
    <mesh position={[0, 0.12, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.12, 16]} />
      <meshBasicMaterial color="#f8f8f0" />
    </mesh>
    <mesh position={[0, 0.13, 0.05]} rotation={[-Math.PI / 2, 0, -0.9 + Math.min(1.8, rate * 1.6) + Math.sin(f * 1.7) * 0.12 * rate]}>
      <boxGeometry args={[0.015, 0.11, 0.01]} />
      <meshBasicMaterial color="#d01010" />
    </mesh>
  </group>
);

/** radiation particles streaming from the foot towards +z */
const Rays: React.FC<{ from: V3; to: V3; n?: number; on?: number }> = ({ from, to, n = 40, on = 1 }) => {
  const f = useCurrentFrame();
  if (on <= 0) return null;
  return (
    <group>
      {new Array(n).fill(0).map((_, i) => {
        const q = (f * 0.035 + rand(i, 4)) % 1;
        const sp: V3 = [(rand(i + 1, 4) - 0.5) * 1.6, (rand(i + 2, 4) - 0.5) * 1.6, (rand(i + 3, 4) - 0.5) * 0.6];
        return (
          <mesh key={i} position={[lerp(from[0], to[0] + sp[0], q), lerp(from[1], to[1] + sp[1], q), lerp(from[2], to[2] + sp[2], q)]}>
            <sphereGeometry args={[0.035, 6, 4]} />
            <meshBasicMaterial color="#c8ff4a" toneMapped={false} transparent opacity={on * (1 - q * 0.6)} />
          </mesh>
        );
      })}
    </group>
  );
};

/** X-ray view of a person: glass body, skeleton, stomach and marrow that react to radiation */
const XrayBody: React.FC<{ sick?: number; break_?: number; kneel?: number }> = ({ sick = 0, break_ = 0, kneel = 0 }) => {
  const f = useCurrentFrame();
  const glass = { color: "#7ab8ff", transparent: true, opacity: 0.18, depthWrite: false, roughness: 0.2 } as const;
  const bone = "#f4f2ea";
  const crack = break_ * (0.5 + 0.5 * Math.sin(f / 3));
  return (
    <group position={[0, -kneel * 0.5, 0]} rotation={[kneel * 0.35, 0, 0]}>
      {/* shell */}
      <mesh position={[0, 1.95, 0]}>
        <sphereGeometry args={[0.42, 20, 16]} />
        <meshStandardMaterial {...glass} />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <capsuleGeometry args={[0.38, 0.6, 8, 16]} />
        <meshStandardMaterial {...glass} />
      </mesh>
      {[-0.17, 0.17].map((x) => (
        <mesh key={x} position={[x, 0.42, 0]}>
          <capsuleGeometry args={[0.12, 0.6, 6, 10]} />
          <meshStandardMaterial {...glass} />
        </mesh>
      ))}
      {/* skull + spine + ribs + legs */}
      <mesh position={[0, 1.97, 0]}>
        <sphereGeometry args={[0.28, 16, 12]} />
        <meshStandardMaterial color={bone} emissive="#ffffff" emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0, 1.2, -0.12]}>
        <cylinderGeometry args={[0.04, 0.04, 1.1, 8]} />
        <meshStandardMaterial color={bone} />
      </mesh>
      {[0, 1, 2, 3, 4].map((k) => (
        <mesh key={k} position={[0, 1.55 - k * 0.12, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.26 - k * 0.012, 0.018, 6, 20, Math.PI * 1.6]} />
          <meshStandardMaterial color={bone} emissive="#ff3030" emissiveIntensity={crack * 0.8} />
        </mesh>
      ))}
      {[-0.17, 0.17].map((x) => (
        <mesh key={`l${x}`} position={[x, 0.42, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.75, 6]} />
          <meshStandardMaterial color={bone} emissive="#ff3030" emissiveIntensity={crack * 0.8} />
        </mesh>
      ))}
      {/* stomach */}
      <mesh position={[0.08, 1.02, 0.08]} scale={[1.2, 0.8, 0.8]}>
        <sphereGeometry args={[0.16, 14, 10]} />
        <meshStandardMaterial color={sick > 0.5 ? "#7ad02a" : "#d86a6a"} emissive={sick > 0.5 ? "#4aa010" : "#8a2a2a"} emissiveIntensity={0.4 + sick * 0.6 * (0.5 + 0.5 * Math.sin(f / 4))} />
      </mesh>
    </group>
  );
};

/* ---------------- plant buildings ---------------- */
const Stack: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    {new Array(8).fill(0).map((_, i) => (
      <mesh key={i} position={[0, 1 + i * 2, 0]} castShadow>
        <cylinderGeometry args={[0.7 - i * 0.03, 0.75 - i * 0.03, 2, 14]} />
        <meshStandardMaterial color={i % 2 ? "#e8e8e4" : "#c8282a"} />
      </mesh>
    ))}
  </group>
);

const Plant: React.FC<{ blown?: number; night?: boolean }> = ({ blown = 0, night }) => {
  const f = useCurrentFrame();
  const tex = softTexture();
  return (
    <group>
      <Box p={[-6, 2.5, 0]} s={[14, 5, 6]} c="#d8d4c8" />
      <Box p={[3.5, 4, 0]} s={[5, 8, 6]} c="#e0dcd0" />
      {blown < 0.05 && <Box p={[3.5, 8.3, 0]} s={[5.2, 0.6, 6.2]} c="#b8b4a8" />}
      {new Array(12).fill(0).map((_, i) => (
        <mesh key={i} position={[-12 + i * 1.1, 3.2, 3.02]}>
          <planeGeometry args={[0.5, 1.2]} />
          <meshBasicMaterial color={night ? "#ffe0a0" : "#5a6a7a"} toneMapped={false} />
        </mesh>
      ))}
      <Stack position={[0.5, 8, 0]} />
      {blown > 0 && (
        <group position={[3.5, 8.4, 0]}>
          <pointLight color="#ff7a2a" intensity={60 * blown} distance={40} />
          {new Array(18).fill(0).map((_, i) => {
            const q = ((f * 0.025 + i / 18) % 1);
            return (
              <sprite key={i} position={[(rand(i, 3) - 0.5) * 3, q * 14, (rand(i + 1, 3) - 0.5) * 3]} scale={[3 + q * 6, 3 + q * 6, 1]}>
                <spriteMaterial map={tex} color={q < 0.3 ? "#ffb040" : "#5a5048"} transparent opacity={0.8 * (1 - q) * blown} depthWrite={false} />
              </sprite>
            );
          })}
          {new Array(8).fill(0).map((_, i) => (
            <sprite key={`g${i}`} position={[(rand(i + 5, 3) - 0.5) * 2, 0.5, (rand(i + 6, 3) - 0.5) * 2]} scale={[4, 4, 1]}>
              <spriteMaterial map={tex} color="#ff8a2a" transparent opacity={0.6 * blown} depthWrite={false} toneMapped={false} />
            </sprite>
          ))}
        </group>
      )}
    </group>
  );
};

/** cutaway reactor hall: floors, core, and the molten core flowing down to the basement */
const Cutaway: React.FC<{ flow?: number }> = ({ flow = 0 }) => {
  const f = useCurrentFrame();
  const tex = softTexture();
  const y = lerp(5.2, 0.35, Math.min(1, flow));
  return (
    <group>
      <Box p={[0, 4, -2.6]} s={[8, 8, 0.2]} c="#6a6a66" />
      <Box p={[-3.9, 4, 0]} s={[0.2, 8, 5.2]} c="#7a7a74" />
      <Box p={[3.9, 4, 0]} s={[0.2, 8, 5.2]} c="#7a7a74" />
      {[0.0, 2.6, 4.4].map((fy) => (
        <Box key={fy} p={[0, fy, 0]} s={[7.8, 0.2, 5.2]} c="#4a4a46" />
      ))}
      {/* core */}
      <mesh position={[0, 5.4, 0]}>
        <cylinderGeometry args={[1.6, 1.6, 1.8, 20]} />
        <meshStandardMaterial color="#5a5a58" emissive="#ff6a1a" emissiveIntensity={0.4 + 0.4 * Math.sin(f / 5)} />
      </mesh>
      {new Array(9).fill(0).map((_, i) => (
        <mesh key={i} position={[((i % 3) - 1) * 0.9, 6.4, (Math.floor(i / 3) - 1) * 0.9]}>
          <cylinderGeometry args={[0.12, 0.12, 0.6, 8]} />
          <meshStandardMaterial color="#8a8a88" />
        </mesh>
      ))}
      {/* sand / concrete / uranium chips falling into the core */}
      {flow < 0.2 &&
        new Array(14).fill(0).map((_, i) => {
          const q = (f * 0.04 + rand(i, 2)) % 1;
          return (
            <mesh key={`s${i}`} position={[(rand(i + 1, 2) - 0.5) * 2.4, lerp(8.5, 6.2, q), (rand(i + 2, 2) - 0.5) * 2]}>
              <boxGeometry args={[0.18, 0.18, 0.18]} />
              <meshStandardMaterial color={["#e8d8a0", "#9a9a94", "#4a8a3a"][i % 3]} />
            </mesh>
          );
        })}
      {/* lava blob + trail */}
      {flow > 0 && (
        <group>
          <mesh position={[0.4, (5.2 + y) / 2, 0.5]}>
            <cylinderGeometry args={[0.28, 0.4, Math.max(0.01, 5.2 - y), 10]} />
            <meshStandardMaterial color="#ff6a1a" emissive="#ff4a00" emissiveIntensity={1.2} toneMapped={false} />
          </mesh>
          <mesh position={[0.4, y, 0.5]} scale={[1.2, 0.7, 1.2]}>
            <sphereGeometry args={[0.6, 16, 12]} />
            <meshStandardMaterial color="#ff7a2a" emissive="#ff5a00" emissiveIntensity={1.4} toneMapped={false} />
          </mesh>
          <pointLight position={[0.4, y + 0.5, 1.5]} color="#ff7a2a" intensity={20} distance={8} />
          <sprite position={[0.4, y, 0.6]} scale={[3, 3, 1]}>
            <spriteMaterial map={tex} color="#ffa040" transparent opacity={0.6} depthWrite={false} toneMapped={false} />
          </sprite>
        </group>
      )}
    </group>
  );
};

const ElephantLeg: React.FC<{ position: V3; s?: number }> = ({ position, s = 1 }) => (
  <group position={position} scale={s}>
    <mesh position={[0, 1.2, 0]} castShadow>
      <cylinderGeometry args={[0.7, 0.85, 2.4, 20]} />
      <meshStandardMaterial color="#8a8a90" roughness={0.9} />
    </mesh>
    {new Array(5).fill(0).map((_, i) => (
      <mesh key={i} position={[0, 0.5 + i * 0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.82 - i * 0.02, 0.02, 4, 24]} />
        <meshStandardMaterial color="#6a6a70" />
      </mesh>
    ))}
    {[-0.4, 0, 0.4].map((x) => (
      <mesh key={x} position={[x, 0.15, 0.72]} scale={[1, 0.8, 0.6]}>
        <sphereGeometry args={[0.18, 10, 8]} />
        <meshStandardMaterial color="#e8e0d0" />
      </mesh>
    ))}
  </group>
);

/** New Safe Confinement-style arch (half cylinder lying along x) */
const Arch: React.FC<{ position: V3; hole?: number; fire?: number }> = ({ position, hole = 0, fire = 0 }) => {
  const f = useCurrentFrame();
  const tex = softTexture();
  return (
    <group position={position}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[9, 9, 14, 40, 1, true, 0, Math.PI]} />
        <meshStandardMaterial color="#c8ccd0" metalness={0.55} roughness={0.35} side={2} />
      </mesh>
      {new Array(9).fill(0).map((_, i) => (
        <mesh key={i} position={[-7 + i * 1.75, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[9.02, 0.06, 4, 40, Math.PI]} />
          <meshStandardMaterial color="#8a9096" metalness={0.6} />
        </mesh>
      ))}
      {hole > 0 && (
        <group position={[1.5, 8.98, 0.6]} rotation={[-0.07, 0, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
            <circleGeometry args={[0.9 * hole, 16]} />
            <meshBasicMaterial color="#111" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <circleGeometry args={[1.5 * hole, 16]} />
            <meshBasicMaterial color="#3a2a1a" transparent opacity={0.7} />
          </mesh>
        </group>
      )}
      {fire > 0 && (
        <group position={[1.5, 9.4, 0.6]}>
          <pointLight color="#ff7a2a" intensity={30 * fire} distance={20} />
          {new Array(12).fill(0).map((_, i) => {
            const q = (f * 0.03 + i / 12) % 1;
            return (
              <sprite key={i} position={[(rand(i, 7) - 0.5) * 1.5, q * 6, (rand(i + 1, 7) - 0.5) * 1.5]} scale={[1.5 + q * 4, 1.5 + q * 4, 1]}>
                <spriteMaterial map={tex} color={q < 0.25 ? "#ffa040" : "#4a4440"} transparent opacity={0.75 * (1 - q) * fire} depthWrite={false} />
              </sprite>
            );
          })}
        </group>
      )}
    </group>
  );
};

const Sarcophagus: React.FC = () => (
  <group>
    <Box p={[0, 3, 0]} s={[10, 6, 7]} c="#6a6a66" />
    {[0, 1, 2, 3].map((i) => (
      <Box key={i} p={[-3.5 + i * 2.3, 6.3 + (i % 2) * 0.4, 0]} s={[2.2, 0.8, 7]} r={[0, 0, (i % 2 ? 1 : -1) * 0.08]} c="#5a5a56" />
    ))}
    <Stack position={[6, 6, 0]} />
  </group>
);

const Drone: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.12, 0.08, 1.4, 8]} />
      <meshStandardMaterial color="#3a3e42" />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.1, 0, 0]}>
      <shapeGeometry args={[new THREE.Shape([new THREE.Vector2(0.6, 0), new THREE.Vector2(-0.6, 1.0), new THREE.Vector2(-0.6, -1.0)])]} />
      <meshStandardMaterial color="#4a4e52" side={2} />
    </mesh>
  </group>
);

const Daylit: React.FC = () => (
  <>
    <fog attach="fog" args={["#dfe6ea", 60, 260]} />
    <SkyDome top="#7aa8d0" horizon="#e8eef2" />
    <ambientLight intensity={0.6} />
    <hemisphereLight args={["#f4f8ff", "#8a8a7a", 0.8]} />
    <directionalLight position={[30, 40, 30]} intensity={2.4} castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[800, 800]} />
      <meshStandardMaterial color="#b8b8a8" roughness={0.95} />
    </mesh>
  </>
);

/* ---------------- world ---------------- */
const World: React.FC<WP> = ({ f, t, x, ramp, after }) => {
  if (x.set === "plant") {
    const blown = ramp(x.blowAt, 8);
    return (
      <>
        <fog attach="fog" args={["#0a1022", 40, 220]} />
        <SkyDome top="#02040c" horizon="#1a2448" />
        <Stars />
        <ambientLight intensity={0.5} color="#8aa0d0" />
        <hemisphereLight args={["#8aa8ff", "#0a1020", 0.6]} />
        <directionalLight position={[-20, 30, 30]} intensity={1.1} color="#b8c8ff" castShadow />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[600, 600]} />
          <meshStandardMaterial color="#1a1e22" />
        </mesh>
        <Plant blown={blown} night />
        {blown > 0 && <Burst position={[3.5, 8.6, 0]} at={x.blowFrame as number} scale={1.6} snow={false} />}
      </>
    );
  }
  if (x.set === "cutaway") {
    return (
      <>
        <Studio top="#9aa8b4" horizon="#d4dce2" floor="#c4ccd2" size={9} fogNear={24} fogFar={80} />
        <Cutaway flow={ramp(x.flowAt, 40)} />
      </>
    );
  }
  if (x.set === "shape") {
    const form = 0.4 + 0.6 * ramp(x.formAt, 20);
    return (
      <>
        <Studio top="#cdd4da" horizon="#eef0f2" floor="#dde0e2" size={8} fogNear={18} fogFar={70} />
        <Foot position={[-1.4, 0, 0]} s={0.9} form={form} glow={0.6} />
        <group scale={ramp(x.legAt, 12)}>
          <ElephantLeg position={[1.6, 0, 0]} s={0.95} />
        </group>
      </>
    );
  }
  if (x.set === "xray") {
    return (
      <>
        <Studio top="#0a1420" horizon="#14283a" floor="#102030" size={8} fogNear={14} fogFar={50} />
        <pointLight position={[0, 3, 3]} color="#9ad0ff" intensity={20} distance={12} />
        <XrayBody sick={ramp(x.sickAt, 12)} break_={ramp(x.breakAt, 20)} kneel={ramp(x.kneelAt, 30) * 0.6} />
        <Rays from={[-3.5, 1.3, 0]} to={[0, 1.3, 0]} n={50} on={1} />
        <Foot position={[-4.2, 0, -0.5]} s={0.6} />
      </>
    );
  }
  if (x.set === "dome") {
    const slide = ramp(x.slideAt, 80);
    return (
      <>
        <Daylit />
        <Sarcophagus />
        {[-4, 4].map((z) => (
          <Box key={z} p={[-10, 0.08, z]} s={[60, 0.15, 0.3]} c="#5a5a5a" />
        ))}
        <Arch position={[lerp(-26, 0, slide), 0, 0]} />
      </>
    );
  }
  if (x.set === "drone") {
    const fly = ramp(x.flyAt, 26, -16);
    const hit = after(x.hitAt);
    return (
      <>
        <Daylit />
        <Sarcophagus />
        <Arch position={[0, 0, 0]} hole={hit ? ramp(x.hitAt, 8) : 0} fire={hit ? 1 - ramp(x.hitAt, 60, 30) * 0.6 : 0} />
        {!hit && <Drone position={[lerp(-40, 1.5, fly), lerp(22, 9.2, fly), lerp(14, 0.6, fly)]} rotY={-0.33} />}
        {hit && <Burst position={[1.5, 9.4, 0.6]} at={x.hitFrame as number} scale={1.2} snow={false} />}
      </>
    );
  }
  if (x.set === "repair") {
    return (
      <>
        <Daylit />
        <Sarcophagus />
        <Arch position={[0, 0, 0]} hole={1} fire={0} />
        {[-0.8, 0.9, 2.6].map((dx, i) => (
          <Bean key={i} position={[1.5 + dx, 8.95 - Math.abs(dx - 0.0) * 0.06, 0.6 + (i - 1) * 0.9]} rotY={i - 1} scale={0.55} pose={i === 1 ? BP.kneel : BP.point} look={WORKER} />
        ))}
        <mesh position={[1.5, 9.0, 0.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.6 * ramp(x.patchAt, 40), 1.6]} />
          <meshStandardMaterial color="#d8d8d8" metalness={0.5} />
        </mesh>
      </>
    );
  }
  // corridor with the Foot (default)
  const you = x.you === true;
  const near = x.near === true;
  return (
    <>
      <Corridor />
      <Foot position={[0, 0, -2]} s={1} />
      {you && (
        <group>
          <Bean position={[0.9, 0, near ? 0.4 : 1.0]} rotY={0.25} pose={after(x.scaredAt) ? BP.shock : BP.hold} look={{ ...YOU, eyes: after(x.scaredAt) ? "wide" : "normal" }} />
          {!after(x.scaredAt) && <Geiger position={[1.03, 1.25, (near ? 0.4 : 1.0) + 0.52]} f={f} rate={1 + ramp(x.scaredAt, 30)} />}
        </group>
      )}
      <Rays from={[0, 1.2, -1.6]} to={[0.9, 1.2, 4.5]} n={34} on={x.rays === true ? 1 : 0} />
    </>
  );
};

const wfScene = (scene: string, key: string) => {
  const sc = (timelineJson as Timeline).scenes.find((s) => s.id === scene)!;
  const w = sc.words.find((ww) => ww.key === key)!;
  return Math.round(w.start * 30);
};

export const SCENES = makeScenes(World, {
  hook: sh([0.4, 1.9, 6.4], [0.3, 1.8, 5.4], [0.2, 1.3, -0.8], [0.3, 1.35, -0.6], {
    entry: false,
    exp: 1.25,
    x: { you: true, rays: true, scaredAt: "zinda" },
    ov: [date("1986", "SAN", "1986", { until: "paanch" }), stamp("5 MINUTE", "paanch", { size: 104, until: "zinda" }), stamp("ZINDA BACHTE?", "zinda", { size: 100 })],
  }),
  what: sh([0, 1.3, 3.2], [0, 1.1, 2.4], [0, 1.0, -2], [0, 1.0, -2], { exp: 1.25, x: {}, ov: [tag("ELEPHANT'S FOOT", "elephants", { size: 58, until: "parmaanu" }), stamp("PARMAANU LAAVA", "parmaanu", { size: 84 })] }),
  night: sh([24, 9, 42], [21, 9, 37], [-2, 6, 0], [-1, 6.5, 0], { exp: 1.3, shake: 0.0, x: { set: "plant", blowAt: "phat", blowFrame: wfScene("night", "phat") }, flash: "phat", ov: [chip("26 APRIL 1986, 1:23 AM", "chhabbis", { bg: "#1a2a4a", until: "phat" }), tag("REACTOR NO. 4", "reactor", { size: 52, until: "phat" }), stamp("PHAT GAYA!", "phat", { size: 120 })] }),
  melt: sh([5, 6, 15], [4, 5, 13], [0, 4.2, 0], [0, 3.0, 0], { exp: 1.15, x: { set: "cutaway", flowAt: "uranium" }, ov: [tag("RET", "ret", { size: 50, until: "pighalkar", x: 300 }), tag("CONCRETE", "concrete", { size: 50, until: "pighalkar" }), tag("URANIUM", "uranium", { size: 50, until: "pighalkar", x: 780 }), stamp("NEECHE BEH GAYE", "neeche", { size: 76 })] }),
  shape: sh([0, 2.3, 11], [0, 2.1, 10], [0, 1.1, 0], [0, 1.1, 0], { exp: 1.15, x: { set: "shape", formAt: "jamkar", legAt: "haathi" }, ov: [stamp("HAATHI KA PAIR?", "haathi", { size: 92 })] }),
  invisible: sh([-0.6, 1.8, 5.4], [-0.4, 1.7, 4.6], [0.4, 1.2, -0.4], [0.4, 1.2, -0.4], { exp: 1.25, x: { you: true, near: true, rays: true }, ov: [chip("NA DIKHTA", "dikhta", { bg: "#1a3a1a", until: "gandh" }), chip("NA GANDH", "gandh", { bg: "#1a3a1a" })] }),
  body: sh([0, 1.4, 4.8], [0, 1.2, 3.9], [-0.6, 1.1, 0], [0, 0.9, 0], { exp: 1.3, x: { set: "xray", sickAt: "ghanton", breakAt: "hafton", kneelAt: "tootne" }, ov: [tag("GHANTON MEIN: ULTI", "ghanton", { size: 50, until: "hafton" }), stamp("HAFTON MEIN...", "hafton", { size: 90 })] }),
  dome: sh([30, 18, 46], [22, 14, 38], [-6, 5, 0], [0, 5, 0], { exp: 1.15, x: { set: "dome", slideAt: "upar" }, ov: [date("2016", "SAN", "2016", { until: "vishaal" }), tag("NEW SAFE CONFINEMENT", "vishaal", { size: 46, until: "100" }), stamp("100 SAAL KE LIYE", "100", { size: 84 })] }),
  drone: sh([24, 16, 34], [20, 15, 28], [0, 8, 0], [1, 8.6, 0], { exp: 1.15, shake: 0.03, x: { set: "drone", flyAt: "drone", hitAt: "chhed", hitFrame: wfScene("drone", "chhed") }, flash: "chhed", ov: [date("2025", "FEB", "2025"), stamp("CHHED!", "chhed", { size: 130 })] }),
  un: sh([9, 14, 12], [7, 12.5, 9], [1.5, 9, 0.6], [1.5, 9, 0.6], { exp: 1.15, x: { set: "repair", patchAt: "marammat" }, ov: [chip("IAEA (UN), DEC 2025", "un", { bg: "#1a3a6a", until: "taakat" }), stamp("TAAKAT KHO DI", "taakat", { size: 88, until: "marammat" }), chip("MARAMMAT JAARI", "marammat", { bg: "#1a5a2a" }), chip("BAHAR LEAK NAHI HUA", "marammat", { bg: "#1a3a6a", y: 740 })] }),
  inside: sh([0, 4.2, 6], [0, 1.6, 2.6], [0, 1.0, -2], [0, 1.0, -2], { exp: 1.3, x: { rays: true }, ov: [stamp("AAJ BHI ANDAR", "aaj", { size: 96 })] }),
  cta: sh([0.3, 1.9, 6.6], [0.3, 1.8, 5.8], [0.2, 1.3, -0.8], [0.2, 1.3, -0.8], { exp: 1.25, x: { you: true }, ov: [cta("HAAN, JAAUNGA", "NA BABA!")] }),
});

const short = makeShort({ timeline: timelineJson as Timeline, scenes: SCENES, audio: "chernobyl-foot/mix.m4a", line1: "CHERNOBYL KA", line2: "ELEPHANT'S FOOT", nudge: "melt" });
export const ChernobylFoot = short.Ep;
export const chernobylFootFrames = short.total;
