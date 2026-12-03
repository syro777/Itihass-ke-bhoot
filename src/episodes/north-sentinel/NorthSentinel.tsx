/* North Sentinel: a forested island ringed by reef in a turquoise sea, told with aerials, beach close-ups and
 * a couple of clean "studio" explainers (germs, population chart). Islanders stay small and distant, out of respect. */
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { BP, Bean, BeanLook, walk } from "../../components/three/Bean";
import { Palm } from "../../components/three/Props3D";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { Studio } from "../../components/three/Studio";
import { Clouds, fbm, rand, SkyDome, softTexture, Stars, textTexture } from "../../components/three/World";
import { lerp, Timeline } from "../../lib/util";
import timelineJson from "../../data/north-sentinel.timeline.json";
import { Moon } from "../bhootiya-5/Worlds";

const TOURIST: BeanLook = { body: "#e8e2d0", legs: "#4a5a6a", hat: "cap", hatColor: "#c83a2a", backpack: "#2a4a6a", skin: "#f0d0b8", glasses: true };
const ISLANDER: BeanLook = { body: "#5a3a28", legs: "#5a3a28", hat: "none", skin: "#5a3a28" };
const POLICE: BeanLook = { body: "#b8a070", legs: "#8a7448", hat: "officer", hatColor: "#6a5a3a", skin: "#c99a74" };
const TEAM: BeanLook = { body: "#f0f0e8", legs: "#5a5a5a", hat: "none", skin: "#c99a74", glasses: true };

/* ---------------- island terrain ---------------- */
const radiusAt = (a: number) => 34 + 3.5 * Math.sin(3 * a + 0.6) + 2.5 * Math.cos(5 * a + 1) + 1.5 * Math.sin(7 * a);
const sstep = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** island height: forested dome, sand beach band, shallow reef shelf, then deep water */
const hAt = (x: number, z: number) => {
  const r = Math.hypot(x, z) / radiusAt(Math.atan2(z, x));
  if (r < 1) {
    const dome = 0.7 + 6 * sstep(0.9, 0.25, r) + 3 * fbm(x * 0.06, z * 0.06, 4, 5) * sstep(0.95, 0.6, r);
    return lerp(-0.25, dome, sstep(1.0, 0.86, r));
  }
  if (r < 1.45) return -0.25 - (r - 1) * 2.2;
  return -1.25 - Math.min(6, (r - 1.45) * 10);
};
/** a point on the island edge at angle a; k<1 is inland, k>1 offshore */
const edge = (a: number, k = 0.93): V3 => {
  const R = radiusAt(a) * k;
  const x = Math.cos(a) * R;
  const z = Math.sin(a) * R;
  return [x, Math.max(0, hAt(x, z)), z];
};
const BEACH_A = Math.PI / 2; // landing beach faces +z (towards the default camera)

const IslandGround: React.FC = () => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(200, 200, 200, 200);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = hAt(x, z);
      pos.setY(i, h);
      if (h > 1.4) c.set("#2f6a2a").lerp(new THREE.Color("#1f4a1e"), fbm(x * 0.2, z * 0.2, 3, 2));
      else if (h > 0.9) c.set("#6a8a3a");
      else if (h > -0.4) c.set("#efe2b4");
      else if (h > -1.3) c.set("#d8d4a8");
      else c.set("#3a6a7a");
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.95} flatShading />
    </mesh>
  );
};

/** instanced rainforest canopy */
const Forest: React.FC<{ count?: number }> = ({ count = 900 }) => {
  const { trunks, crowns } = useMemo(() => {
    const t: { p: V3; s: number }[] = [];
    let i = 0;
    while (t.length < count && i < count * 6) {
      i++;
      const a = rand(i, 11) * Math.PI * 2;
      const rr = Math.sqrt(rand(i + 1, 11)) * 0.84;
      const x = Math.cos(a) * radiusAt(a) * rr;
      const z = Math.sin(a) * radiusAt(a) * rr;
      const h = hAt(x, z);
      if (h < 1.0) continue;
      t.push({ p: [x, h, z], s: 1.4 + rand(i + 2, 11) * 1.6 + (1 - rr) * 1.2 });
    }
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.2, 1, 5), new THREE.MeshStandardMaterial({ color: "#5a4030" }), t.length);
    const cr = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: "#ffffff", flatShading: true, roughness: 0.9 }), t.length);
    const c = new THREE.Color();
    t.forEach((o, k) => {
      m.compose(new THREE.Vector3(o.p[0], o.p[1] + o.s * 0.9, o.p[2]), q, new THREE.Vector3(o.s, o.s * 1.8, o.s));
      tr.setMatrixAt(k, m);
      m.compose(new THREE.Vector3(o.p[0], o.p[1] + o.s * 2.2, o.p[2]), q, new THREE.Vector3(o.s * 1.25, o.s * 1.05, o.s * 1.25));
      cr.setMatrixAt(k, m);
      cr.setColorAt(k, c.set(["#2e7a2e", "#3a8a30", "#24622a", "#4a9a3a"][k % 4]));
    });
    tr.castShadow = true;
    cr.castShadow = true;
    cr.receiveShadow = true;
    return { trunks: tr, crowns: cr };
  }, [count]);
  return (
    <>
      <primitive object={trunks} />
      <primitive object={crowns} />
    </>
  );
};

const Ocean: React.FC<{ night?: boolean; level?: number }> = ({ night, level = 0 }) => {
  const f = useCurrentFrame();
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1400, 1400, 140, 140);
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const X = pos.getX(i);
    const Z = pos.getZ(i);
    pos.setY(i, 0.12 * Math.sin(X * 0.15 + f * 0.06) + 0.1 * Math.sin(Z * 0.22 + f * 0.08));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return (
    <mesh geometry={geo} position={[0, level, 0]} receiveShadow>
      <meshStandardMaterial color={night ? "#0c2038" : "#1c8ab0"} transparent opacity={night ? 0.92 : 0.62} roughness={night ? 0.6 : 0.15} metalness={night ? 0.1 : 0.25} depthWrite={false} />
    </mesh>
  );
};

/** white surf where the reef shelf ends */
const Surf: React.FC = () => {
  const f = useCurrentFrame();
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 200; i++) {
      const a = (i / 200) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radiusAt(a) * 1.42, 0.15, Math.sin(a) * radiusAt(a) * 1.42));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 200, 0.5, 4, true);
  }, []);
  return (
    <mesh geometry={geo} scale={[1 + 0.005 * Math.sin(f / 9), 1, 1 + 0.005 * Math.sin(f / 9)]}>
      <meshBasicMaterial color="#ffffff" transparent opacity={0.55 + 0.2 * Math.sin(f / 7)} />
    </mesh>
  );
};

const Daylight: React.FC = () => (
  <>
    <fog attach="fog" args={["#bfe4f4", 160, 700]} />
    <SkyDome top="#1e6ad0" horizon="#c4ecff" />
    <ambientLight intensity={0.55} />
    <hemisphereLight args={["#e8f6ff", "#3a6a4a", 0.9]} />
    <directionalLight
      position={[60, 90, 70]}
      intensity={2.6}
      color="#fff2dc"
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-60}
      shadow-camera-right={60}
      shadow-camera-top={60}
      shadow-camera-bottom={-60}
      shadow-camera-far={300}
    />
  </>
);

const NightSky: React.FC = () => (
  <>
    <fog attach="fog" args={["#0a1630", 60, 400]} />
    <SkyDome top="#02040c" horizon="#1a2a52" />
    <Stars />
    <Moon position={[-80, 60, -200]} size={22} />
    <ambientLight intensity={0.5} color="#8aa0d0" />
    <hemisphereLight args={["#8aa8ff", "#0a1020", 0.7]} />
    <directionalLight position={[-30, 40, -60]} intensity={1.0} color="#a8c0ff" />
    <directionalLight position={[30, 30, 40]} intensity={0.8} color="#c8d8ff" />
  </>
);

/* ---------------- props ---------------- */
const Can: React.FC<{ position: V3; s?: number }> = ({ position, s = 1 }) => (
  <group position={position} scale={s}>
    <mesh castShadow>
      <cylinderGeometry args={[0.1, 0.1, 0.3, 16]} />
      <meshStandardMaterial color="#c8102e" metalness={0.5} roughness={0.35} />
    </mesh>
    <mesh position={[0, 0.16, 0]}>
      <cylinderGeometry args={[0.09, 0.1, 0.02, 16]} />
      <meshStandardMaterial color="#d8d8dc" metalness={0.9} roughness={0.2} />
    </mesh>
    <mesh position={[0, 0.02, 0.101]}>
      <planeGeometry args={[0.14, 0.05]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>
  </group>
);

const Coconut: React.FC<{ position: V3; s?: number }> = ({ position, s = 1 }) => (
  <mesh position={position} scale={s} castShadow>
    <sphereGeometry args={[0.2, 10, 8]} />
    <meshStandardMaterial color="#6a4422" roughness={0.9} />
  </mesh>
);

const Kayak: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh scale={[1, 0.35, 0.42]} castShadow>
      <capsuleGeometry args={[0.55, 2.2, 6, 12]} />
      <meshStandardMaterial color="#f08a1a" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.15, 0]} scale={[1, 0.2, 0.32]}>
      <capsuleGeometry args={[0.5, 0.8, 6, 10]} />
      <meshStandardMaterial color="#2a2a2a" />
    </mesh>
  </group>
);

const Boat: React.FC<{ position: V3; rotY?: number; color?: string; trim?: string; len?: number; cabin?: boolean }> = ({ position, rotY = 0, color = "#3a6aa0", trim = "#e8e0c8", len = 4, cabin = false }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.25, 0]} castShadow>
      <boxGeometry args={[len, 0.6, len * 0.32]} />
      <meshStandardMaterial color={color} roughness={0.7} />
    </mesh>
    <mesh position={[len / 2 + 0.3, 0.3, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.02, len * 0.16, 0.7, 3]} />
      <meshStandardMaterial color={color} />
    </mesh>
    <mesh position={[0, 0.57, 0]}>
      <boxGeometry args={[len * 1.02, 0.06, len * 0.34]} />
      <meshStandardMaterial color={trim} />
    </mesh>
    {cabin && (
      <mesh position={[-len * 0.15, 1.0, 0]} castShadow>
        <boxGeometry args={[len * 0.35, 0.8, len * 0.26]} />
        <meshStandardMaterial color="#f4f4f0" />
      </mesh>
    )}
  </group>
);

const Bow: React.FC<{ position: V3; rot?: V3; s?: number }> = ({ position, rot = [0, 0, 0], s = 1 }) => (
  <group position={position} rotation={rot} scale={s}>
    <mesh>
      <torusGeometry args={[0.7, 0.035, 6, 20, Math.PI * 0.8]} />
      <meshStandardMaterial color="#6a4a2a" />
    </mesh>
    <mesh position={[0.2, 0, 0]} rotation={[0, 0, 0]}>
      <cylinderGeometry args={[0.008, 0.008, 1.32, 4]} />
      <meshStandardMaterial color="#e8e0c8" />
    </mesh>
  </group>
);

/** silhouette islander, optional bow raised */
const Islander: React.FC<{ position: V3; rotY?: number; aim?: boolean; s?: number; f: number; i?: number }> = ({ position, rotY = 0, aim, s = 0.9, f, i = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]} scale={s}>
    <Bean position={[0, 0, 0]} pose={aim ? { ...BP.point, la: [2.0, 0.3], ra: [2.2, -0.1], head: [0, -0.5], lean: -0.15 } : { ...BP.idle, head: [Math.sin(f / 30 + i) * 0.4, 0] }} look={ISLANDER} />
    {aim && <Bow position={[0.25, 2.25, 0.6]} rot={[-0.9, 0, Math.PI / 2]} s={0.8} />}
  </group>
);

const Heli: React.FC<{ position: V3; f: number; rotY?: number }> = ({ position, f, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, Math.sin(f / 20) * 0.04]}>
    <mesh scale={[1.6, 0.9, 0.9]} castShadow>
      <sphereGeometry args={[1, 18, 14]} />
      <meshStandardMaterial color="#f4f4f0" roughness={0.5} />
    </mesh>
    <mesh position={[0.2, -0.1, 0]} scale={[1.62, 0.25, 0.92]}>
      <sphereGeometry args={[1, 18, 10]} />
      <meshStandardMaterial color="#e86a1a" />
    </mesh>
    <mesh position={[1.1, 0.15, 0]} scale={[0.6, 0.55, 0.75]}>
      <sphereGeometry args={[1, 14, 10]} />
      <meshStandardMaterial color="#1a3a5a" roughness={0.2} metalness={0.5} />
    </mesh>
    <mesh position={[-2.6, 0.2, 0]} rotation={[0, 0, Math.PI / 2 - 0.05]}>
      <cylinderGeometry args={[0.12, 0.3, 3.2, 8]} />
      <meshStandardMaterial color="#f4f4f0" />
    </mesh>
    <mesh position={[-4.1, 0.6, 0.12]} rotation={[0, 0, (f * 1.3) % (Math.PI * 2)]}>
      <boxGeometry args={[0.1, 1.3, 0.04]} />
      <meshStandardMaterial color="#222" />
    </mesh>
    <mesh position={[0, 1.05, 0]}>
      <cylinderGeometry args={[0.1, 0.1, 0.3, 8]} />
      <meshStandardMaterial color="#333" />
    </mesh>
    <group position={[0, 1.22, 0]} rotation={[0, (f * 0.9) % (Math.PI * 2), 0]}>
      {[0, 1].map((k) => (
        <mesh key={k} rotation={[0, (k * Math.PI) / 2, 0]}>
          <boxGeometry args={[8, 0.04, 0.22]} />
          <meshStandardMaterial color="#2a2a2a" />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4, 32]} />
        <meshBasicMaterial color="#888" transparent opacity={0.12} side={2} depthWrite={false} />
      </mesh>
    </group>
    {[-0.6, 0.6].map((z) => (
      <mesh key={z} position={[0, -1.15, z]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, 2.6, 6]} />
        <meshStandardMaterial color="#333" />
      </mesh>
    ))}
  </group>
);

const Germ: React.FC<{ position: V3; s?: number; f: number; i: number }> = ({ position, s = 1, f, i }) => (
  <group position={position} rotation={[f / 20 + i, f / 25, 0]} scale={s * (1 + 0.08 * Math.sin(f / 5 + i))}>
    <mesh>
      <icosahedronGeometry args={[0.25, 1]} />
      <meshStandardMaterial color="#6ad02a" emissive="#3a9a10" emissiveIntensity={0.6} roughness={0.4} />
    </mesh>
    {new Array(10).fill(0).map((_, k) => {
      const v = new THREE.Vector3(rand(k, 3 + i) - 0.5, rand(k + 1, 3 + i) - 0.5, rand(k + 2, 3 + i) - 0.5).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
      return (
        <mesh key={k} position={v.clone().multiplyScalar(0.3).toArray() as V3} quaternion={q}>
          <coneGeometry args={[0.05, 0.14, 5]} />
          <meshStandardMaterial color="#9af04a" emissive="#4aa010" emissiveIntensity={0.5} />
        </mesh>
      );
    })}
  </group>
);

const Label: React.FC<{ position: V3; text: string; sub?: string; color?: string; bg?: string; w?: number }> = ({ position, text, sub, color = "#111", bg = "#ffffff", w = 3 }) => {
  const tex = useMemo(() => textTexture(sub ? [{ text, size: 110, color }, { text: sub, size: 64, color }] : [{ text, size: 130, color }], 1024, 384, bg), [text, sub, color, bg]);
  return (
    <mesh position={position}>
      <planeGeometry args={[w, w * 0.375]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

const QMark: React.FC = () => {
  const tex = useMemo(() => textTexture([{ text: "?", size: 380, color: "#c01010" }], 512, 512, "#fff6d0"), []);
  return (
    <mesh>
      <planeGeometry args={[0.9, 0.9]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

/* ---------------- world ---------------- */
const World: React.FC<WP> = ({ f, t, x, ramp, after }) => {
  const tex = softTexture();

  if (x.set === "lang") {
    const [bx, by, bz] = edge(BEACH_A, 0.86);
    return (
      <>
        <Daylight />
        <IslandGround />
        <Forest />
        <Ocean />
        {[-2.2, 0, 2.4].map((dx, i) => (
          <Islander key={i} position={[bx + dx, by, bz]} rotY={0.1 * i} f={f} i={i} s={0.95} />
        ))}
        {[-2.2, 0, 2.4].map((dx, i) => {
          const q = ramp(i === 0 ? "bhasha" : i === 1 ? "koi" : "nahi", 10);
          return (
            <group key={`q${i}`} position={[bx + dx, by + 2.5 + q * 0.3 + Math.sin(f / 9 + i) * 0.08, bz + 0.3]} scale={q}>
              <QMark />
            </group>
          );
        })}
      </>
    );
  }

  if (x.set === "germs") {
    const spread = ramp(x.sneezeAt, 50);
    return (
      <>
        <Studio top="#cfe6f0" horizon="#eef6f8" floor="#dfeef2" size={8} fogNear={18} fogFar={70} />
        <Bean position={[-1.3, 0, 1.2]} rotY={2.57} pose={after(x.sneezeAt) ? { ...BP.idle, lean: 0.35, head: [0, 0.4], ra: [1.6, -0.2] } : BP.idle} look={{ ...TOURIST, eyes: after(x.sneezeAt) ? "closed" : "normal" }} />
        <group position={[1.1, 0, -2.5]}>
          <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[1.3, 1.6, 0.5, 20]} />
            <meshStandardMaterial color="#e8dcb0" />
          </mesh>
          {[0, 1, 2, 3, 4].map((k) => (
            <mesh key={k} position={[Math.cos(k * 1.3) * 0.7, 0.9, Math.sin(k * 1.3) * 0.6]} castShadow>
              <icosahedronGeometry args={[0.45, 0]} />
              <meshStandardMaterial color={k % 2 ? "#2e7a2e" : "#3a8a30"} flatShading />
            </mesh>
          ))}
          <Islander position={[0.3, 0.5, 0.7]} rotY={-0.6} f={f} s={0.45} />
          <mesh position={[0, 1.2, 0]}>
            <sphereGeometry args={[2.1, 24, 16]} />
            <meshBasicMaterial color="#ff3a2a" transparent opacity={after(x.dangerAt) ? 0.12 + 0.06 * Math.sin(f / 4) : 0} depthWrite={false} />
          </mesh>
        </group>
        {new Array(14).fill(0).map((_, i) => {
          const d = Math.min(1, spread * 1.3 - rand(i, 9) * 0.3);
          if (d <= 0) return null;
          return <Germ key={i} f={f} i={i} s={0.7 + rand(i + 1, 9) * 0.5} position={[lerp(-1.1, 1.1 + (rand(i + 2, 9) - 0.5) * 1.8, d), lerp(1.7, 1.2, d) + (rand(i + 3, 9) - 0.5) * 1.4 * d + Math.sin(f / 10 + i) * 0.1, lerp(0.8, -2.5 + (rand(i + 4, 9) - 0.5) * 1.4, d)]} />;
        })}
      </>
    );
  }

  if (x.set === "chart") {
    const shrink = ramp(x.dropAt, 40);
    const hiH = 3.2;
    const loH = lerp(hiH, 0.18, shrink);
    return (
      <>
        <Studio top="#d8e2ea" horizon="#f2f4f6" floor="#e4e8ec" size={8} fogNear={18} fogFar={70} />
        <mesh position={[-1.3, hiH / 2, 0]} castShadow>
          <boxGeometry args={[1.4, hiH, 1.4]} />
          <meshStandardMaterial color="#3a7ac8" />
        </mesh>
        <mesh position={[1.3, loH / 2, 0]} castShadow>
          <boxGeometry args={[1.4, loH, 1.4]} />
          <meshStandardMaterial color={shrink > 0.5 ? "#d02a2a" : "#3a7ac8"} />
        </mesh>
        <Label position={[-1.3, hiH - 0.75, 0.72]} text="1790s" sub="~HAZAARON" color="#1a3a6a" bg="#ffffff" w={1.9} />
        <group position={[1.3, loH + 0.6, 0.72]} scale={shrink}>
          <Label position={[0, 0, 0]} text="2020" sub="SIRF 59" color="#8a1010" bg="#ffffff" w={1.9} />
        </group>
      </>
    );
  }

  if (x.set === "jetty") {
    const cuff = after(x.cuffAt);
    return (
      <>
        <Daylight />
        <Ocean />
        <mesh position={[0, -2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[600, 600]} />
          <meshStandardMaterial color="#2a6a8a" />
        </mesh>
        {/* pier */}
        <mesh position={[0, 0.5, -2]} castShadow receiveShadow>
          <boxGeometry args={[30, 0.3, 6]} />
          <meshStandardMaterial color="#9a7a58" roughness={0.9} />
        </mesh>
        {new Array(10).fill(0).map((_, i) => (
          <mesh key={i} position={[-13.5 + i * 3, -0.4, 0.9]}>
            <cylinderGeometry args={[0.15, 0.15, 2, 6]} />
            <meshStandardMaterial color="#5a4030" />
          </mesh>
        ))}
        {/* town behind */}
        {new Array(9).fill(0).map((_, i) => (
          <mesh key={`h${i}`} position={[-16 + i * 4, 2.5 + rand(i, 4) * 1.5, -12 - rand(i + 1, 4) * 4]} castShadow>
            <boxGeometry args={[3, 4 + rand(i, 4) * 3, 3]} />
            <meshStandardMaterial color={["#f0e6d0", "#e8c8a0", "#d0e0e8", "#f4d8b8"][i % 4]} />
          </mesh>
        ))}
        {new Array(6).fill(0).map((_, i) => (
          <Palm key={`p${i}`} position={[-14 + i * 5.5, 0.6, -6]} scale={0.8} seed={i} />
        ))}
        <Boat position={[6, -0.1, 3]} rotY={0.1} color="#f4f4f0" trim="#e86a1a" len={6} cabin />
        <Bean position={[-0.7, 0.65, -0.8]} rotY={0.4} pose={cuff ? { ...BP.hold, head: [0, 0.35] } : BP.idle} look={{ ...TOURIST, backpack: undefined }} />
        {cuff &&
          [-0.12, 0.12].map((dx) => (
            <mesh key={dx} position={[-0.7 + dx * 0.9 + 0.15, 1.45, -0.8 + 0.55]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.1, 0.025, 6, 12]} />
              <meshStandardMaterial color="#c8c8cc" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
        <Bean position={[0.7, 0.65, -0.9]} rotY={-0.5} pose={BP.point} look={POLICE} />
        <Bean position={[1.8, 0.65, -1.4]} rotY={-0.7} pose={BP.idle} look={POLICE} />
      </>
    );
  }

  // ---------- island sets ----------
  const night = x.night === true;
  const tsu = x.tsunami === true ? 1 : 0;
  const [bx, by, bz] = edge(BEACH_A, 0.93);
  const walkIn = x.tourist === true ? Math.min(1, t * 1.6) : 0;
  return (
    <>
      {night ? <NightSky /> : <Daylight />}
      {!night && <Clouds y={70} spread={260} count={14} opacity={0.7} />}
      <IslandGround />
      <Forest />
      <Ocean night={night} level={tsu * (0.35 + 0.15 * Math.sin(f / 12))} />
      {!night && <Surf />}
      {x.ring === true && (
        <group>
          {new Array(64).fill(0).map((_, i) => {
            const a = (i / 64) * Math.PI * 2;
            const R = 72;
            const on = ramp(x.ringAt, 30) * 64 > i;
            return on ? (
              <mesh key={i} position={[Math.cos(a) * R, 0.4, Math.sin(a) * R]} rotation={[0, -a, 0]}>
                <boxGeometry args={[1.6, 0.5, 4.2]} />
                <meshBasicMaterial color="#ff2a1a" toneMapped={false} />
              </mesh>
            ) : null;
          })}
          <Boat position={[Math.cos(0.9 + t * 0.4) * 80, 0.1, Math.sin(0.9 + t * 0.4) * 80]} rotY={-(0.9 + t * 0.4) - Math.PI / 2} color="#f4f4f0" trim="#e86a1a" len={7} cabin />
        </group>
      )}
      {x.locals === true &&
        [-6, -3.5, 2, 4.5, 8].map((dx, i) => {
          const a = BEACH_A + dx / 32;
          const p = edge(a, 0.9);
          return <Islander key={i} position={p} rotY={0.2 - dx * 0.03} f={f} i={i} s={0.95} />;
        })}
      {x.tourist === true && (
        <group>
          <Kayak position={[bx + 3.6, 0.12, bz + 1.6]} rotY={-0.9} />
          <Bean position={[lerp(bx + 2.4, bx + 1.0, walkIn), by + 0.02, bz + 0.6]} rotY={walkIn < 1 ? -1.3 : 0.25} pose={walkIn < 1 ? walk(f * 0.35, 0.8) : BP.hold} look={TOURIST} />
          {walkIn >= 1 && <Can position={[bx + 1.12, by + 1.3, bz + 1.12]} s={1.6} />}
          {x.coconut === true && <Coconut position={[bx + 0.5, by + 0.2, bz + 0.2]} />}
        </group>
      )}
      {x.oldTeam === true && (
        <group>
          <Boat position={[bx - 1, 0.0, bz + 8]} rotY={0.1} color="#e8e0c8" trim="#3a5a8a" len={5} />
          {[-1.6, -0.3, 1.0].map((dx, i) => (
            <Bean key={i} position={[bx - 1 + dx, 0.55, bz + 8]} rotY={Math.PI} scale={0.8} pose={i === 1 ? { ...BP.hold, la: [1.4, 0.2], ra: [1.4, -0.2] } : BP.idle} look={TEAM} />
          ))}
          {new Array(7).fill(0).map((_, i) => (
            <Coconut key={`c${i}`} position={[bx - 3 + i * 0.9, 0.08 + Math.sin(f / 9 + i) * 0.05, bz + 4.5 + rand(i, 5) * 1.6]} s={1.3} />
          ))}
          {[-2.4, 0.2, 2.0].map((dx, i) => {
            const wade = ramp(x.takeAt, 40);
            return <Islander key={`w${i}`} position={[bx + dx, -0.35, lerp(bz, bz + 3.6, wade)]} rotY={0.05 * i} f={f} i={i} s={0.95} />;
          })}
        </group>
      )}
      {x.heli === true && (
        <group>
          <group scale={0.75} position={[bx + 1.8, 8 + Math.sin(f / 15) * 0.3, bz + 2]}>
            <Heli position={[0, 0, 0]} f={f} rotY={-0.4} />
          </group>
          <Islander position={[bx - 0.5, by, bz + 0.4]} rotY={0.41} aim={after(x.aimAt)} f={f} s={1.1} />
          {new Array(10).fill(0).map((_, i) => (
            <mesh key={i} position={[bx - 6 + i * 1.4, by + 0.1, bz - 2 + rand(i, 8) * 1.5]} rotation={[0, rand(i, 8) * 3, 0.05]}>
              <boxGeometry args={[1.2, 0.12, 0.2]} />
              <meshStandardMaterial color="#6a5030" />
            </mesh>
          ))}
          {new Array(10).fill(0).map((_, i) => {
            const q = (f * 0.02 + i / 10) % 1;
            return (
              <sprite key={`d${i}`} position={[bx + 3 + (rand(i, 6) - 0.5) * 10, 0.4 + q * 1.5, bz + 6 + (rand(i + 1, 6) - 0.5) * 8]} scale={[2 + q * 3, 1 + q, 1]}>
                <spriteMaterial map={tex} color="#f0f4f8" transparent opacity={0.35 * (1 - q)} depthWrite={false} />
              </sprite>
            );
          })}
        </group>
      )}
      {x.arrows === true && (
        <group position={[bx + 0.6, by, bz + 3.0]}>
          {[-0.5, 0, 0.45].map((dx, i) => (
            <group key={i} position={[dx, 0.55, (i - 1) * 0.3]} rotation={[0.35 - i * 0.15, 0, -0.25 + i * 0.25]}>
              <mesh>
                <cylinderGeometry args={[0.025, 0.025, 1.3, 5]} />
                <meshStandardMaterial color="#8a6a3a" />
              </mesh>
              <mesh position={[0, 0.62, 0]}>
                <boxGeometry args={[0.02, 0.22, 0.12]} />
                <meshStandardMaterial color="#d8d0c0" />
              </mesh>
            </group>
          ))}
          <Bow position={[-0.9, 0.05, 0.6]} rot={[-Math.PI / 2, 0, 0.4]} s={0.9} />
        </group>
      )}
      {x.fishBoat === true && (
        <group>
          <Boat position={[bx + 4, 0.05 + Math.sin(f / 14) * 0.08, bz + 7]} rotY={0.6 + Math.sin(f / 30) * 0.05} color="#2a5a8a" trim="#d8c8a0" len={4.5} />
          <pointLight position={[bx + 4, 1.4, bz + 7]} color="#ffb060" intensity={2} distance={4} />
          <sprite position={[bx + 4, 1.3, bz + 7]} scale={[0.45, 0.45, 1]}>
            <spriteMaterial map={tex} color="#ffb060" transparent opacity={0.9} depthWrite={false} toneMapped={false} />
          </sprite>
        </group>
      )}
    </>
  );
};

const beach = edge(BEACH_A, 0.93);
const B = (dx: number, dy: number, dz: number): V3 => [beach[0] + dx, beach[1] + dy, beach[2] + dz];

export const SCENES = makeScenes(World, {
  hook: sh([0, 120, 135], [0, 95, 110], [0, 0, 6], [0, 0, 8], {
    entry: false,
    exp: 1.15,
    x: { locals: true },
    cut: { at: "american", p: [B(2.8, 1.9, 7.2), B(2.3, 1.8, 6.0)], l: [B(1.2, 1.25, 0.6), B(1.1, 1.3, 0.6)], x: { tourist: true, locals: false } },
    ov: [stamp("ENTRY MANA!", "mana", { size: 104, until: "american" }), chip("MARCH 2025", "american", { bg: "#8a1010" }), tag("COLA CAN + NARIYAL", "coke", { size: 46 })],
  }),
  island: sh([-120, 70, 60], [-80, 55, 105], [0, 0, 0], [0, 2, 0], { exp: 1.15, x: { locals: false }, ov: [tag("NORTH SENTINEL", "north", { size: 60, until: "duniya" }), chip("ANDAMAN, BHARAT", "andaman", { bg: "#1a4a7a", until: "duniya" }), stamp("SABSE ALAG-THALAG", "alagthalag", { size: 72 })] }),
  lang: sh(B(0, 3.4, 16), B(0, 3.2, 13.5), B(0, 2.4, 0), B(0, 2.6, 0), { exp: 1.2, x: { set: "lang" }, ov: [chip("BHASHA: ???", "bhasha", { bg: "#3a2a5a" })] }),
  coconut: sh(B(-6, 4.5, 18), B(-4, 3.5, 15), B(-0.5, 0.5, 4), B(-0.5, 0.5, 5), { exp: 1.2, sepia: true, x: { oldTeam: true, takeAt: "nariyal" }, ov: [date("1991", "SAN", "1991"), chip("PEHLA SHAANTIPOORN SAMPARK", "nariyal", { bg: "#2a5a2a" })] }),
  tsunami: sh(B(1.5, 2.2, 19), B(1.0, 2.0, 17), B(0.6, 3.4, 0), B(0.8, 3.8, 0), { exp: 1.2, shake: 0.05, x: { heli: true, tsunami: true, aimAt: "teer" }, ov: [date("2004", "SAN", "2004", { x: 200 }), chip("SUNAMI KE BAAD", "sunami", { bg: "#1a4a7a", until: "teer" }), stamp("TEER TAAN DIYA!", "teer", { size: 84 })] }),
  deaths: sh(B(12, 6, 26), B(9, 5, 21), B(3, 0.5, 5), B(3, 0.5, 6), { exp: 1.35, x: { night: true, fishBoat: true }, ov: [chip("2006: 2 MACHHUARE", "2006", { bg: "#2a2a3a", until: "2018" }), chip("2018: EK MISSIONARY", "2018", { bg: "#2a2a3a" }), stamp("ZINDA NAHI LAUTE", "nahi", { size: 76 })] }),
  why: sh(B(1.6, 1.0, 6.6), B(1.3, 0.9, 5.8), B(0.5, 0.7, 2.6), B(0.4, 0.8, 2.4), { exp: 1.25, x: { arrows: true }, cut: { at: "asli", p: [B(2.6, 1.9, 6.8), B(2.2, 1.8, 5.8)], l: [B(1.1, 1.3, 0.6), B(1.0, 1.3, 0.6)], x: { locals: false, arrows: false, tourist: true } }, ov: [stamp("BAN KYUN?", "ban", { size: 96, until: "teeron" }), stamp("NAHI!", "nahi", { size: 120, until: "asli" }), stamp("ASLI KHATRA: HUM", "hum", { size: 82 })] }),
  germs: sh([0, 3.4, 11.5], [0, 3.1, 10.2], [0, 1.1, -0.6], [0, 1.1, -0.6], { exp: 1.15, x: { set: "germs", sneezeAt: "zukaam", dangerAt: "jaanleva" }, ov: [tag("MAAMOOLI ZUKAAM", "zukaam", { size: 52, until: "jaanleva" }), stamp("JAANLEVA!", "jaanleva", { size: 110 })] }),
  history: sh([0, 2.4, 11], [0, 2.2, 10], [0, 1.7, 0], [0, 1.6, 0], { exp: 1.15, x: { set: "chart", dropAt: "hazaaron" }, ov: [tag("GREAT ANDAMANI", "great", { size: 56, until: "bimaariyon" }), chip("BAHAR KI BIMAARIYAN", "bimaariyon", { bg: "#5a1a1a", until: "darjan" }), stamp("KUCH DARJAN!", "darjan", { size: 90 })] }),
  arrest: sh([1.5, 2.2, 7], [0.6, 1.9, 5.4], [0, 1.4, -1], [0, 1.4, -1], { exp: 1.15, x: { set: "jetty", cuffAt: "giraftaar" }, ov: [chip("31 MARCH 2025, PORT BLAIR", "isliye", { bg: "#1a3a5a", until: "giraftaar" }), stamp("GIRAFTAAR!", "giraftaar", { size: 120 })] }),
  rule: sh([0, 150, 170], [0, 190, 210], [0, 0, 0], [0, 0, 0], { exp: 1.15, fov: 50, x: { ring: true, ringAt: "niyam" }, ov: [stamp("DOOR SE NAZAR", "nazar", { size: 88, y: 600 }), stamp("PAAS NAHI!", "paas", { size: 100, y: 760, color: "#e01b1b" })] }),
  cta: sh([60, 60, 120], [40, 50, 110], [0, 0, 0], [0, 0, 0], { exp: 1.15, x: { locals: true }, ov: [cta("AKELA CHHODO", "SAMPARK KARO")] }),
});

const short = makeShort({ timeline: timelineJson as Timeline, scenes: SCENES, audio: "north-sentinel/mix.m4a", line1: "BHARAT KA", line2: "FORBIDDEN TAPU", nudge: "coconut" });
export const NorthSentinel = short.Ep;
export const northSentinelFrames = short.total;
