/* "Agar aap paani ki jagah sirf Pepsi piyo?" (Zack-style what-if, clean Studio look).
 * Beat plan from the zackd-director skill (wide shot + macro/cross-section per beat), rendered with our own
 * free procedural 3D. The bottle is a generic cola: no brand logo or trade dress. */
import React, { useMemo } from "react";
import * as THREE from "three";
import { BP, Bean, BeanLook } from "../../components/three/Bean";
import { chip, cta, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { Studio } from "../../components/three/Studio";
import { rand, softTexture, textTexture } from "../../components/three/World";
import { Timeline } from "../../lib/util";
import timelineJson from "../../data/pepsi-water.timeline.json";

const YOU: BeanLook = { body: "#2a9d8f", legs: "#264653", hat: "hair", hatColor: "#1a1a1a", skin: "#c98e6a" };
const COLA = "#2b0e05";
const SUGAR = "#fbfbf6";

const lazyTex = (mk: () => THREE.Texture) => {
  let t: THREE.Texture | undefined;
  return () => t ?? (t = mk());
};
const LABEL_TEX = lazyTex(() => {
  const t = textTexture([{ text: "COLA", size: 150, color: "#5a2a10" }, { text: "2 LITRE", size: 70, color: "#8a5a30" }], 1024, 320, "#f3e6cc");
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.set(2, 1);
  return t;
});
const WHO_TEX = lazyTex(() => textTexture([{ text: "WHO HAD", size: 90, color: "#1a6a3a" }, { text: "50 g", size: 120, color: "#1a6a3a" }], 512, 320));
const YOU_TEX = lazyTex(() => textTexture([{ text: "AAP", size: 90, color: "#ffffff" }, { text: "~220 g", size: 120, color: "#ffffff" }], 512, 320));
const K_TEX = lazyTex(() => textTexture([{ text: "K+", size: 200, color: "#ffffff" }], 512, 320));
const HIGH_TEX = lazyTex(() => textTexture([{ text: "HIGH", size: 150, color: "#e02020" }], 512, 256, "#c8d4c0"));
const P89_TEX = lazyTex(() => textTexture([{ text: "~89%", size: 150, color: "#ffffff" }, { text: "PAANI", size: 100, color: "#ffffff" }], 512, 400));

const Box: React.FC<{ p: V3; s: V3; c: string; r?: V3; e?: string; ei?: number; op?: number }> = ({ p, s, c, r = [0, 0, 0], e, ei = 0, op = 1 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.6} emissive={e ?? "#000"} emissiveIntensity={ei} transparent={op < 1} opacity={op} />
  </mesh>
);

/* ---------------- props ---------------- */
const BOTTLE_PTS = [
  [0.0, 0],
  [0.3, 0],
  [0.345, 0.04],
  [0.35, 0.15],
  [0.33, 0.3],
  [0.35, 0.45],
  [0.35, 1.0],
  [0.33, 1.12],
  [0.22, 1.3],
  [0.12, 1.42],
  [0.11, 1.56],
].map(([x, y]) => new THREE.Vector2(x, y));

const Bubbles: React.FC<{ f: number; r: number; h: number; n?: number; seed?: number }> = ({ f, r, h, n = 14, seed = 3 }) => (
  <group>
    {new Array(n).fill(0).map((_, i) => {
      const a = rand(i, seed) * Math.PI * 2;
      const rr = Math.sqrt(rand(i + 1, seed)) * r;
      const y = ((rand(i + 2, seed) * h + f * 0.012 * (0.6 + rand(i + 3, seed))) % h) + 0.04;
      return (
        <mesh key={i} position={[Math.cos(a) * rr, y, Math.sin(a) * rr]}>
          <sphereGeometry args={[0.012 + 0.012 * rand(i + 4, seed), 6, 5]} />
          <meshStandardMaterial color="#c89a70" transparent opacity={0.7} />
        </mesh>
      );
    })}
  </group>
);

const ColaBottle: React.FC<{ p: V3; s?: number; f: number; r?: V3; fill?: number }> = ({ p, s = 1, f, r = [0, 0, 0], fill = 0.95 }) => {
  const shell = useMemo(() => new THREE.LatheGeometry(BOTTLE_PTS, 32), []);
  const liquid = useMemo(() => new THREE.LatheGeometry(BOTTLE_PTS.filter((v) => v.y <= 1.15).map((v) => new THREE.Vector2(v.x * 0.93, v.y)), 28), []);
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh geometry={liquid} scale={[1, fill, 1]} position={[0, 0.02, 0]}>
        <meshStandardMaterial color={COLA} roughness={0.2} emissive="#3a1206" emissiveIntensity={0.25} />
      </mesh>
      <group scale={[1, fill, 1]}>
        <Bubbles f={f} r={0.28} h={1.05} />
      </group>
      <mesh geometry={shell}>
        <meshPhysicalMaterial color="#e8f2ff" roughness={0.08} transparent opacity={0.28} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.356, 0.356, 0.34, 32, 1, true]} />
        <meshStandardMaterial map={LABEL_TEX()} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.61, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, 0.11, 18]} />
        <meshStandardMaterial color="#3a3a42" roughness={0.5} />
      </mesh>
    </group>
  );
};

const Glass: React.FC<{ p: V3; s?: number; crossed?: number; ok?: number }> = ({ p, s = 1, crossed = 0, ok = 0 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.13, 0]}>
      <cylinderGeometry args={[0.11, 0.1, 0.24, 20]} />
      <meshStandardMaterial color="#59a8ff" transparent opacity={0.75} roughness={0.1} />
    </mesh>
    <mesh position={[0, 0.16, 0]}>
      <cylinderGeometry args={[0.13, 0.11, 0.32, 20, 1, true]} />
      <meshPhysicalMaterial color="#f0f8ff" transparent opacity={0.3} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
    {crossed > 0 && (
      <group position={[0, 0.18, 0.2]} scale={crossed}>
        {[0.78, -0.78].map((a) => (
          <mesh key={a} rotation={[0, 0, a]}>
            <boxGeometry args={[0.07, 0.62, 0.03]} />
            <meshBasicMaterial color="#e01818" toneMapped={false} />
          </mesh>
        ))}
      </group>
    )}
    {ok > 0 && (
      <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={ok}>
        <ringGeometry args={[0.22, 0.27, 32]} />
        <meshBasicMaterial color="#22c060" toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    )}
  </group>
);

const Pedestal: React.FC<{ p: V3; h?: number; c?: string }> = ({ p, h = 0.8, c = "#ffffff" }) => (
  <group position={p}>
    <Box p={[0, h / 2, 0]} s={[0.5, h, 0.5]} c={c} />
  </group>
);

const Spoon: React.FC<{ p: V3; s: number; ry?: number }> = ({ p, s, ry = 0 }) =>
  s <= 0 ? null : (
    <group position={p} scale={s} rotation={[0, ry, 0]}>
      <mesh position={[0, 0.03, 0]} scale={[1, 0.35, 1.35]} castShadow>
        <sphereGeometry args={[0.075, 14, 10]} />
        <meshStandardMaterial color="#c8ccd4" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.045, 0.2]} rotation={[0.1, 0, 0]}>
        <boxGeometry args={[0.025, 0.012, 0.24]} />
        <meshStandardMaterial color="#c8ccd4" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.06, 0]} scale={[1, 0.55, 1.3]}>
        <sphereGeometry args={[0.065, 12, 8]} />
        <meshStandardMaterial color={SUGAR} roughness={0.9} />
      </mesh>
    </group>
  );

const SugarPile: React.FC<{ p: V3; s: number; f: number }> = ({ p, s, f }) =>
  s <= 0 ? null : (
    <group position={p} scale={s}>
      <mesh position={[0, 0.3, 0]} castShadow>
        <coneGeometry args={[0.55, 0.6, 24]} />
        <meshStandardMaterial color={SUGAR} roughness={0.95} />
      </mesh>
      {new Array(8).fill(0).map((_, i) => (
        <sprite key={i} position={[(rand(i, 7) - 0.5) * 0.8, 0.1 + rand(i + 1, 7) * 0.5, 0.3]} scale={[0.12, 0.12, 1]}>
          <spriteMaterial map={softTexture()} color="#ffffff" transparent opacity={0.5 + 0.5 * Math.sin(f / 4 + i * 2)} depthWrite={false} toneMapped={false} />
        </sprite>
      ))}
    </group>
  );

const LabelPlane: React.FC<{ p: V3; tex: THREE.Texture; w: number; h: number; r?: V3 }> = ({ p, tex, w, h, r = [0, 0, 0] }) => (
  <mesh position={p} rotation={r}>
    <planeGeometry args={[w, h]} />
    <meshBasicMaterial map={tex} transparent toneMapped={false} />
  </mesh>
);

/* tooth cross-section */
const toothShape = () => {
  const s = new THREE.Shape();
  s.moveTo(-0.8, 1.6);
  s.lineTo(-0.84, 2.25);
  s.quadraticCurveTo(-0.75, 2.66, -0.4, 2.62);
  s.quadraticCurveTo(0, 2.42, 0.4, 2.62);
  s.quadraticCurveTo(0.75, 2.66, 0.84, 2.25);
  s.lineTo(0.8, 1.6);
  s.quadraticCurveTo(0.74, 1.32, 0.6, 1.22);
  s.quadraticCurveTo(0.58, 0.4, 0.34, 0.0);
  s.quadraticCurveTo(0.22, 0.02, 0.16, 0.25);
  s.quadraticCurveTo(0.1, 0.8, 0, 0.92);
  s.quadraticCurveTo(-0.1, 0.8, -0.16, 0.25);
  s.quadraticCurveTo(-0.22, 0.02, -0.34, 0.0);
  s.quadraticCurveTo(-0.58, 0.4, -0.6, 1.22);
  s.quadraticCurveTo(-0.74, 1.32, -0.8, 1.6);
  return s;
};
const Tooth: React.FC<{ p: V3; f: number; wear: number }> = ({ p, f, wear }) => {
  const geo = useMemo(() => new THREE.ExtrudeGeometry(toothShape(), { depth: 0.5, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 18 }), []);
  const flat = useMemo(() => new THREE.ShapeGeometry(toothShape(), 18), []);
  const enamel = new THREE.Color("#f7f7f2").lerp(new THREE.Color("#c9a070"), wear * 0.6);
  const ds = 0.8 + wear * 0.12;
  return (
    <group position={p}>
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial color={enamel} roughness={0.25 + wear * 0.5} />
      </mesh>
      <mesh geometry={flat} position={[0, 1.33 * (1 - ds), 0.55]} scale={[ds, ds, 1]}>
        <meshStandardMaterial color="#f0d49a" roughness={0.7} />
      </mesh>
      <mesh geometry={flat} position={[0, 1.33 * (1 - 0.38) + 0.1, 0.56]} scale={[0.38, 0.42, 1]}>
        <meshStandardMaterial color="#e06a7a" roughness={0.6} />
      </mesh>
      {wear > 0 &&
        new Array(10).fill(0).map((_, i) => (
          <mesh key={i} position={[-0.7 + rand(i, 4) * 1.4, 2.2 + rand(i + 1, 4) * 0.35, 0.57]} scale={wear}>
            <circleGeometry args={[0.03 + rand(i + 2, 4) * 0.05, 10]} />
            <meshStandardMaterial color="#6a4020" />
          </mesh>
        ))}
      {/* cola drops falling on the crown */}
      {new Array(8).fill(0).map((_, i) => {
        const y = 4.2 - ((f * 0.06 + rand(i, 9) * 1.8) % 1.8);
        return (
          <mesh key={`d${i}`} position={[-0.6 + rand(i + 3, 9) * 1.2, y, 0.25]} scale={[1, 1.4, 1]}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <meshStandardMaterial color={COLA} roughness={0.15} emissive="#3a1206" emissiveIntensity={0.3} />
          </mesh>
        );
      })}
    </group>
  );
};

const Meter: React.FC<{ p: V3; level: number; label?: THREE.Texture; w?: number; h?: number }> = ({ p, level, label, w = 0.7, h = 1.6 }) => {
  const col = new THREE.Color("#e02020").lerp(new THREE.Color("#22c060"), level);
  return (
    <group position={p}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, 0.4]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.25} roughness={0.05} depthWrite={false} />
      </mesh>
      <Box p={[0, h + 0.06, 0]} s={[w * 0.4, 0.12, 0.25]} c="#3a3a42" />
      <mesh position={[0, ((h - 0.1) * level) / 2 + 0.05, 0]}>
        <boxGeometry args={[w - 0.1, Math.max(0.001, (h - 0.1) * level), 0.3]} />
        <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.35} />
      </mesh>
      {label && <LabelPlane p={[0, h * 0.62, 0.21]} tex={label} w={0.6} h={0.38} />}
    </group>
  );
};

/* ---------------- sets ---------------- */
const BRIGHT = { top: "#bcd6ee", horizon: "#f2f6fa", floor: "#e6ebf0" };

const HookSet: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const drink = p.x.drink === true;
  const x = p.ramp(p.x.xAt, 8);
  return (
    <>
      <Studio {...BRIGHT} size={8} />
      <Bean position={[drink ? -0.35 : -0.05, 0, 0]} rotY={drink ? 0.15 : 0.35} pose={drink ? { ...BP.idle, ra: [2.55, -0.25], head: [0, -0.35] } : { ...BP.point, ra: [1.0, -0.6], head: [0.4, 0] }} look={{ ...YOU, eyes: drink ? "closed" : "normal" }} blink={!drink && f % 70 < 4} />
      {drink ? (
        <ColaBottle p={[-0.18, 1.72, 0.32]} s={0.32} r={[0.3, 0, 2.3]} f={f} fill={0.7} />
      ) : (
        <ColaBottle p={[0.85, 0, 0.15]} s={1.05} f={f} />
      )}
      {!drink && (
        <>
          <Pedestal p={[-0.95, 0, 0.35]} h={0.8} />
          <Glass p={[-0.95, 0.8, 0.35]} s={1.4} crossed={x} />
        </>
      )}
    </>
  );
};

const XraySet: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const water = p.ramp(p.x.waterAt, 18);
  const sugar = p.ramp(p.x.sugarAt, 10);
  const H = 2.4;
  const wh = H * 0.89 * Math.max(0.02, water);
  return (
    <>
      <Studio {...BRIGHT} size={8} />
      <Box p={[0, 0.06, 0]} s={[1.5, 0.12, 1.5]} c="#3a3a44" />
      <mesh position={[0, 0.12 + H / 2 + 0.05, 0]}>
        <cylinderGeometry args={[0.62, 0.62, H + 0.1, 40, 1, true]} />
        <meshPhysicalMaterial color="#eaf4ff" transparent opacity={0.22} roughness={0.05} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.12 + wh / 2, 0]}>
        <cylinderGeometry args={[0.58, 0.58, wh, 40]} />
        <meshStandardMaterial color="#3a8ee8" roughness={0.15} transparent opacity={0.85} emissive="#1a4a8a" emissiveIntensity={0.25} />
      </mesh>
      {water > 0.6 && <LabelPlane p={[0, 0.12 + wh * 0.5, 0.6]} tex={P89_TEX()} w={0.9} h={0.7} />}
      {sugar > 0 && (
        <group position={[0, 0.12 + H * 0.89, 0]}>
          <mesh position={[0, (H * 0.11 * sugar) / 2, 0]}>
            <cylinderGeometry args={[0.58, 0.58, H * 0.11 * sugar, 40]} />
            <meshStandardMaterial color={SUGAR} roughness={0.9} emissive="#ff3030" emissiveIntensity={0.25 + 0.25 * Math.sin(f / 3)} />
          </mesh>
          {new Array(10).fill(0).map((_, i) => {
            const a = (i / 10) * Math.PI * 2 + f / 40;
            return <Box key={i} p={[Math.cos(a) * 0.95, 0.1 + Math.sin(f / 8 + i) * 0.08, Math.sin(a) * 0.95]} s={[0.14 * sugar, 0.14 * sugar, 0.14 * sugar]} r={[f / 20 + i, i, 0]} c={SUGAR} />;
          })}
        </group>
      )}
      <Bubbles f={f} r={0.5} h={wh} n={20} seed={5} />
    </>
  );
};

const SpoonSet: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const pile = p.ramp(p.x.pileAt, 10);
  const st = typeof p.x.spoonAt === "string" ? f - p.wf(p.x.spoonAt) : -1;
  return (
    <>
      <Studio {...BRIGHT} size={8} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -0.2]} receiveShadow>
        <planeGeometry args={[3.2, 2.8]} />
        <meshStandardMaterial color="#1f2a44" roughness={0.8} />
      </mesh>
      <ColaBottle p={[-0.75, 0, -0.95]} s={0.75} f={f} />
      <SugarPile p={[0.7, 0, -0.95]} s={pile * 1.15} f={f} />
      {new Array(50).fill(0).map((_, k) => {
        const s = Math.max(0, Math.min(1, (st - k * 0.75) / 4));
        return <Spoon key={k} p={[-1.0 + (k % 10) * 0.222, 0, 0.0 + Math.floor(k / 10) * 0.3]} s={s * 1.2} ry={0.1} />;
      })}
    </>
  );
};

const BarSet: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const k = p.ramp(p.x.riseAt, 26);
  const H = 2.2 * k;
  return (
    <>
      <Studio {...BRIGHT} size={8} />
      <Box p={[-0.55, 0.25, 0]} s={[0.7, 0.5, 0.7]} c="#22b060" />
      <mesh position={[0.55, H / 2, 0]} castShadow>
        <boxGeometry args={[0.7, Math.max(0.001, H), 0.7]} />
        <meshStandardMaterial color="#e02828" emissive="#a01010" emissiveIntensity={0.2 + 0.2 * Math.sin(f / 3) * k} />
      </mesh>
      <mesh position={[-0.55, 0.501, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 0.02]} />
        <meshBasicMaterial color="#1a6a3a" />
      </mesh>
      <LabelPlane p={[-0.55, 0.85, 0]} tex={WHO_TEX()} w={0.9} h={0.56} />
      {H > 1.0 && <LabelPlane p={[0.55, 0.75, 0.36]} tex={YOU_TEX()} w={0.66} h={0.42} />}
    </>
  );
};

const ScaleSet: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const k = p.ramp(p.x.fatAt, 40);
  const needle = -2.2 + k * 3.4 + Math.sin(f / 2) * 0.05 * k;
  return (
    <>
      <Studio {...BRIGHT} size={8} />
      <Box p={[0, 0.07, 0]} s={[0.95, 0.14, 0.95]} c="#f4f4f6" />
      <group position={[0, 0.141, 0.3]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.15, 32]} />
          <meshStandardMaterial color="#20242c" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
          <ringGeometry args={[0.12, 0.14, 32, 1, 0, Math.PI * 1.3]} />
          <meshBasicMaterial color="#e02828" toneMapped={false} />
        </mesh>
        <group rotation={[0, needle, 0]} position={[0, 0.004, 0]}>
          <mesh position={[0, 0, -0.06]}>
            <boxGeometry args={[0.012, 0.004, 0.12]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
        </group>
      </group>
      <group position={[0, 0.14, -0.1]} scale={[1 + 0.5 * k, 1 + 0.03 * k, 1 + 0.5 * k]}>
        <Bean position={[0, 0, 0]} pose={{ ...BP.idle, la: [0.1, 0.3 + 0.3 * k], ra: [0.1, -0.3 - 0.3 * k], head: [0, 0.3] }} look={{ ...YOU, eyes: k > 0.6 ? "wide" : "normal" }} blink={f % 70 < 4} />
      </group>
    </>
  );
};

const ToothSet: React.FC<{ f: number; p: WP }> = ({ f, p }) => (
  <>
    <Studio top="#c8e0ee" horizon="#f4f6f8" floor="#dfe6ec" size={8} />
    <Tooth p={[0, 0.05, -0.25]} f={f} wear={p.ramp(p.x.wearAt, 30)} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
      <circleGeometry args={[1.6, 40]} />
      <meshStandardMaterial color={COLA} roughness={0.15} emissive="#3a1206" emissiveIntensity={0.25} />
    </mesh>
  </>
);

const VesselSet: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const sugar = 0.25 + 0.75 * p.ramp(p.x.sugarAt, 40);
  return (
    <>
      <color attach="background" args={["#1a0204"]} />
      <fog attach="fog" args={["#2a0406", 4, 22]} />
      <ambientLight intensity={0.6} />
      <pointLight position={[0, 0.4, 2]} color="#ffd0c0" intensity={8} distance={18} decay={1.4} />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -8]}>
        <cylinderGeometry args={[1.2, 1.2, 26, 40, 1, true]} />
        <meshStandardMaterial color="#9a1a1e" roughness={0.7} side={THREE.BackSide} emissive="#3a0406" emissiveIntensity={0.4} />
      </mesh>
      {new Array(36).fill(0).map((_, i) => {
        const a = rand(i, 12) * Math.PI * 2;
        const r = Math.sqrt(rand(i + 1, 12)) * 0.85;
        const z = ((rand(i + 2, 12) * 22 + f * 0.09) % 22) - 19;
        return (
          <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, z]} rotation={[rand(i + 3, 12) * 3, rand(i + 4, 12) * 3, f / 30 + i]}>
            <cylinderGeometry args={[0.16, 0.16, 0.06, 16]} />
            <meshStandardMaterial color="#d42828" roughness={0.5} />
          </mesh>
        );
      })}
      {new Array(30).fill(0).map((_, i) => {
        if (i / 30 > sugar) return null;
        const a = rand(i, 13) * Math.PI * 2;
        const r = Math.sqrt(rand(i + 1, 13)) * 0.8;
        const z = ((rand(i + 2, 13) * 22 + f * 0.11) % 22) - 19;
        return (
          <mesh key={`s${i}`} position={[Math.cos(a) * r, Math.sin(a) * r, z]} rotation={[f / 15 + i, i, 0]}>
            <boxGeometry args={[0.11, 0.11, 0.11]} />
            <meshStandardMaterial color={SUGAR} emissive="#ffffff" emissiveIntensity={0.35} roughness={0.8} />
          </mesh>
        );
      })}
    </>
  );
};

const MeterYou: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const high = p.ramp(p.x.highAt, 8);
  return (
    <>
      <Studio {...BRIGHT} size={8} />
      <Bean position={[0, 0, 0]} pose={{ ...BP.hold, ra: [1.35, -0.1], la: [1.2, 0.3], head: [0, 0.45] }} look={{ ...YOU, eyes: high > 0.5 ? "wide" : "normal" }} blink={f % 70 < 4} />
      <group position={[0.12, 1.2, 0.55]} rotation={[-0.5, -0.1, 0]}>
        <Box p={[0, 0, 0]} s={[0.22, 0.34, 0.06]} c="#2a2e36" />
        <mesh position={[0, 0.05, 0.031]}>
          <planeGeometry args={[0.17, 0.11]} />
          <meshBasicMaterial map={HIGH_TEX()} toneMapped={false} color={new THREE.Color("#ffffff").multiplyScalar(0.4 + 0.6 * high)} />
        </mesh>
      </group>
    </>
  );
};

const BatterySet: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const drop = p.ramp(p.x.dropAt, 30);
  const weak = p.ramp(p.x.weakAt, 16);
  return (
    <>
      <Studio {...BRIGHT} size={8} />
      <Bean position={[-0.45, 0, 0]} rotY={0.3} pose={weak > 0.5 ? { ...BP.kneel, la: [0.3, 0.1], ra: [0.3, -0.1], head: [0, 0.3] } : { ...BP.idle, head: [0, 0.2], bob: Math.sin(f / 6) * 0.01 }} look={{ ...YOU, eyes: weak > 0.5 ? "closed" : "normal" }} blink={f % 60 < 5} />
      <ColaBottle p={[-1.2, 0, 0.45]} s={0.45} f={f} r={[0, 0, 1.45]} fill={0.25} />
      <Meter p={[0.75, 0, -0.1]} level={1 - 0.85 * drop} label={K_TEX()} />
    </>
  );
};

const HealthSet: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const d = p.ramp(p.x.drainAt, 45);
  const h = 1 - 0.7 * d;
  const col = new THREE.Color("#e02020").lerp(new THREE.Color("#22c060"), h);
  const drop = p.ramp(p.x.dropAt, 10);
  return (
    <>
      <Studio {...BRIGHT} size={8} />
      <Bean position={[0, 0, 0]} pose={{ ...BP.hold, head: [0, 0.1 + 0.25 * d], lean: 0.12 * d }} look={{ ...YOU, skin: new THREE.Color("#c98e6a").lerp(new THREE.Color("#9aa86a"), d * 0.6).getStyle() }} blink={f % 70 < 4} />
      <ColaBottle p={[0.02, 0.95, 0.5]} s={0.32} f={f} />
      <group position={[0, 2.45, 0]}>
        <Box p={[0, 0, 0]} s={[1.3, 0.16, 0.06]} c="#2a2e36" />
        <mesh position={[-0.6 + 0.6 * h, 0, 0.04]}>
          <boxGeometry args={[1.2 * h, 0.1, 0.04]} />
          <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.4} />
        </mesh>
      </group>
      {drop > 0 && (
        <group position={[-0.7, 2.0, 0.2]} scale={drop}>
          <mesh>
            <sphereGeometry args={[0.18, 20, 14]} />
            <meshStandardMaterial color="#3a8ee8" roughness={0.15} />
          </mesh>
          <mesh position={[0, 0.2, 0]}>
            <coneGeometry args={[0.13, 0.26, 20]} />
            <meshStandardMaterial color="#3a8ee8" roughness={0.15} />
          </mesh>
        </group>
      )}
    </>
  );
};

const CtaSet: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Studio {...BRIGHT} size={8} />
    <Bean position={[0, 0, -0.2]} pose={{ ...BP.idle, head: [0, 0.05] }} look={YOU} blink={f % 80 < 4} />
    <Pedestal p={[-0.85, 0, 0.3]} h={0.8} />
    <Glass p={[-0.85, 0.8, 0.3]} s={1.4} ok={1} />
    <ColaBottle p={[0.85, 0, 0.3]} s={0.72} f={f} />
  </>
);

const World: React.FC<WP> = (p) => {
  const { f, x } = p;
  switch (x.set) {
    case "xray":
      return <XraySet f={f} p={p} />;
    case "spoons":
      return <SpoonSet f={f} p={p} />;
    case "bars":
      return <BarSet f={f} p={p} />;
    case "scale":
      return <ScaleSet f={f} p={p} />;
    case "tooth":
      return <ToothSet f={f} p={p} />;
    case "vessel":
      return <VesselSet f={f} p={p} />;
    case "meter":
      return <MeterYou f={f} p={p} />;
    case "battery":
      return <BatterySet f={f} p={p} />;
    case "health":
      return <HealthSet f={f} p={p} />;
    case "cta":
      return <CtaSet f={f} />;
    default:
      return <HookSet f={f} p={p} />;
  }
};

const BLUE = "#1a5aa8";
const RED = "#b01818";
const DARK = "#22324a";

export const SCENES = makeScenes(World, {
  hook: sh([0.15, 1.45, 5.8], [0.1, 1.4, 4.9], [0, 1.05, 0], [0, 1.05, 0], {
    entry: false,
    x: { xAt: "pepsi" },
    cut: { at: "pyaas", p: [[0.8, 1.6, 2.6], [0.7, 1.6, 2.2]], l: [[-0.25, 1.45, 0], [-0.25, 1.45, 0]], x: { drink: true } },
    ov: [chip("PAANI KI JAGAH...", "paani", { bg: BLUE, until: "pepsi" }), stamp("SIRF PEPSI!", "pepsi", { size: 110, until: "pyaas" }), stamp("PYAAS SE MAUT?", "pyaas", { size: 100 })],
  }),
  water: sh([0, 1.35, 5.0], [0, 1.4, 4.3], [0, 1.25, 0], [0, 1.3, 0], {
    x: { set: "xray", waterAt: "nahi", sugarAt: "khatra" },
    cut: { at: "asli", p: [[1.0, 3.2, 3.2], [0.9, 3.1, 2.8]], l: [[0, 2.2, 0], [0, 2.2, 0]] },
    ov: [stamp("NAHI!", "nahi", { size: 150, color: "#1a8a3a", until: "cola" }), chip("ZYADATAR PAANI", "zyadatar", { bg: BLUE, until: "asli" }), stamp("ASLI KHATRA: CHEENI", "khatra", { size: 76 })],
  }),
  sugar: sh([0, 2.2, 4.2], [0, 2.0, 3.7], [0, 0.55, -0.4], [0, 0.5, -0.4], {
    x: { set: "spoons", pileAt: "bees", spoonAt: "yaani" },
    cut: { at: "yaani", p: [[0.5, 1.5, 2.6], [0.4, 1.35, 2.2]], l: [[0, 0.1, 0.5], [0, 0.1, 0.5]] },
    ov: [tag("ROZ 2 LITRE", "litre", { size: 60, until: "bees" }), stamp("~220 GRAM CHEENI", "bees", { size: 90, until: "yaani" }), stamp("50 CHAMMACH!", "chammach", { size: 74 })],
  }),
  who: sh([0, 1.5, 6.2], [0, 1.45, 5.5], [0, 1.15, 0], [0, 1.15, 0], {
    shake: 0.01,
    x: { set: "bars", riseAt: "hadd" },
    ov: [chip("WHO KI HAD: ~50 g/DIN", "who", { bg: "#1a6a3a", until: "guna" }), stamp("4 GUNA SE ZYADA!", "guna", { size: 80, color: RED })],
  }),
  weight: sh([0.3, 1.6, 4.8], [0.2, 1.5, 4.0], [0, 1.35, 0], [0, 1.35, 0], {
    x: { set: "scale", fatAt: "aath" },
    cut: { at: "aur", p: [[1.4, 1.6, 3.9], [1.25, 1.55, 3.5]], l: [[0, 1.4, 0], [0, 1.4, 0]] },
    ov: [chip("+850 KCAL ROZ", "aath", { bg: RED, until: "vajan", y: 460 }), stamp("VAJAN BADHEGA!", "vajan", { size: 76, y: 1150 })],
  }),
  teeth: sh([0, 1.5, 4.8], [0, 1.45, 4.1], [0, 1.4, -0.2], [0, 1.45, -0.2], {
    x: { set: "tooth", wearAt: "ghis" },
    cut: { at: "daanton", p: [[0.55, 2.4, 2.2], [0.45, 2.4, 1.8]], l: [[0.1, 2.3, 0.2], [0.1, 2.3, 0.2]] },
    ov: [chip("pH ~2.5 (ACID)", "ph", { bg: "#5a2a10", until: "daanton" }), tag("DAANTON KI PARAT", "daanton", { size: 60, until: "ghis" }), stamp("GHIS SAKTI HAI!", "ghis", { size: 100 })],
  }),
  diabetes: sh([0, 0.0, 2.4], [0, 0.0, 1.2], [0, 0, -10], [0, 0, -10], {
    fov: 60,
    x: { set: "vessel", sugarAt: "meethi" },
    cut: { at: "diabetes", p: [[0.6, 1.7, 3.0], [0.5, 1.65, 2.6]], l: [[0.05, 1.5, 0], [0.05, 1.5, 0]], x: { set: "meter", highAt: "26" }, fov: 50 },
    ov: [chip("RESEARCH", "research", { bg: DARK, until: "meethi" }), tag("ROZ 1-2 MEETHI DRINK", "meethi", { size: 54, until: "diabetes" }), stamp("DIABETES KA KHATRA", "diabetes", { size: 80, until: "26" }), stamp("26% ZYADA!", "26", { size: 130, color: RED })],
  }),
  potassium: sh([0.2, 1.5, 4.8], [0.15, 1.4, 4.0], [0.1, 1.0, 0], [0.1, 1.0, 0], {
    x: { set: "battery", dropAt: "potassium", weakAt: "maanspeshiyan" },
    cut: { at: "maanspeshiyan", p: [[0.5, 1.4, 4.2], [0.45, 1.35, 3.8]], l: [[-0.2, 1.05, 0], [-0.2, 1.05, 0]] },
    ov: [chip("CASE REPORTS", "case", { bg: DARK, until: "kai" }), tag("ROZ KAI LITRE COLA", "kai", { size: 56, until: "gira" }), stamp("POTASSIUM GIRA!", "gira", { size: 96, until: "maanspeshiyan" }), chip("MUSCLE KAMZORI", "maanspeshiyan", { bg: RED, y: 1190 })],
  }),
  twist: sh([0, 1.75, 5.2], [0, 1.65, 3.9], [0, 1.55, 0], [0, 1.6, 0], {
    x: { set: "health", drainAt: "dheere", dropAt: "pyaasa" },
    ov: [chip("PYAAS SE NAHI...", "pyaasa", { bg: BLUE, until: "par" }), stamp("BIMAAR KAR SAKTI HAI!", "bimaar", { size: 66, color: RED })],
  }),
  cta: sh([0, 1.5, 6.0], [0, 1.45, 5.4], [0, 1.15, 0], [0, 1.15, 0], { x: { set: "cta" }, ov: [cta("ROZ!", "KABHI KABHI")] }),
});

const short = makeShort({
  timeline: timelineJson as Timeline,
  scenes: SCENES,
  audio: "pepsi-water/mix.m4a",
  line1: "AGAR PAANI KI JAGAH",
  line2: "SIRF PEPSI?",
  nudge: "weight",
});
export const PepsiWater = short.Ep;
export const pepsiWaterFrames = short.total;
