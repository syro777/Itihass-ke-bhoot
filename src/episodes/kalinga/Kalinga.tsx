/* Kalinga war and Ashoka (Zack-style "Agar aap...", clean Studio look).
 * Original low-poly builds. Casualty figures are from Ashoka's own Rock Edict XIII; the red Daya river
 * is framed as a legend. The Lion Capital is shown as the Sarnath sculpture (artifact), not the State Emblem. */
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { BP, Bean, BeanLook, walk } from "../../components/three/Bean";
import { Room } from "../../components/three/Mystery3D";
import { chip, cta, date, makeScenes, makeShort, sh, stamp, tag, V3, WP } from "../../components/three/ShortShots";
import { Studio } from "../../components/three/Studio";
import { rand, softTexture } from "../../components/three/World";
import { Timeline } from "../../lib/util";
import timelineJson from "../../data/kalinga.timeline.json";
import { Banner, Elephant } from "../hampi/Hampi";

const SKIN = "#a87048";
const YOU: BeanLook = { body: "#2a5a9a", legs: "#e8e0d0", hat: "turban", hatColor: "#3a7ac8", held: "stick", skin: SKIN };
const KALINGA: BeanLook = { body: "#2a5a9a", legs: "#e8e0d0", hat: "turban", hatColor: "#3a7ac8", held: "stick", skin: "#9a6440" };
const MAURYA: BeanLook = { body: "#c8742a", legs: "#e8dcc0", hat: "turban", hatColor: "#e8a020", held: "stick", skin: SKIN };
const ASHOKA: BeanLook = { body: "#6a2a8a", legs: "#e8dcc0", hat: "turban", hatColor: "#e0b040", beard: "#2a1a10", skin: SKIN, coat: true };
const MONK: BeanLook = { body: "#d8641a", legs: "#d8641a", hat: "none", skin: SKIN, coat: true };
const VILLAGER: BeanLook = { body: "#ece4d4", legs: "#ece4d4", hat: "turban", hatColor: "#f4f4f4", skin: "#9a6440" };
const PRINSEP: BeanLook = { body: "#24242a", legs: "#3a3a40", hat: "hair", hatColor: "#8a4a22", skin: "#f0d0b8", coat: true };

const STONE = "#c8b48a";

const Box: React.FC<{ p: V3; s: V3; c?: string; r?: V3; e?: string; ei?: number }> = ({ p, s, c = STONE, r = [0, 0, 0], e, ei = 0 }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.85} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);

const lazyTex = (mk: () => THREE.Texture) => {
  let t: THREE.Texture | undefined;
  return () => t ?? (t = mk());
};
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

/* pseudo-Brahmi glyph rows (decorative, not a real text) */
const glyph = (g: CanvasRenderingContext2D, x: number, y: number, s: number, seed: number) => {
  const k = Math.floor(rand(seed, 7) * 6);
  g.beginPath();
  if (k === 0) {
    g.moveTo(x, y - s);
    g.lineTo(x, y + s);
    g.moveTo(x - s * 0.6, y - s * 0.2);
    g.lineTo(x + s * 0.6, y - s * 0.2);
  } else if (k === 1) {
    g.arc(x, y, s * 0.6, 0, Math.PI * 2);
  } else if (k === 2) {
    g.moveTo(x - s * 0.6, y - s);
    g.lineTo(x, y);
    g.lineTo(x + s * 0.6, y - s);
    g.moveTo(x, y);
    g.lineTo(x, y + s);
  } else if (k === 3) {
    g.moveTo(x - s * 0.6, y + s);
    g.lineTo(x - s * 0.6, y - s);
    g.lineTo(x + s * 0.6, y - s);
    g.lineTo(x + s * 0.6, y + s);
  } else if (k === 4) {
    g.moveTo(x - s * 0.6, y - s);
    g.lineTo(x + s * 0.6, y + s);
    g.moveTo(x + s * 0.6, y - s);
    g.lineTo(x - s * 0.6, y + s);
  } else {
    g.moveTo(x, y - s);
    g.lineTo(x, y + s * 0.3);
    g.arc(x + s * 0.35, y + s * 0.3, s * 0.35, Math.PI, 0, true);
  }
  g.stroke();
};
const glyphSheet = (w: number, h: number, bg: string, ink: string, rows: number, seed: number, title?: string) =>
  canvasTex(w, h, (g) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = ink;
    g.lineWidth = Math.max(3, w / 140);
    g.lineCap = "round";
    const top = title ? h * 0.22 : h * 0.08;
    const rh = (h - top - h * 0.06) / rows;
    const s = rh * 0.3;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c * s * 2.6 < w - s * 4; c++) glyph(g, s * 2.2 + c * s * 2.6, top + rh * (r + 0.5), s, seed * 1000 + r * 50 + c);
    }
    if (title) {
      g.fillStyle = "#1a2a6a";
      g.font = `900 ${Math.round(h * 0.1)}px sans-serif`;
      g.textAlign = "center";
      g.fillText(title, w / 2, h * 0.14);
    }
  });
const EDICT_TEX = lazyTex(() => glyphSheet(1024, 640, "#b8a684", "#4a3a26", 7, 3));
const PILLAR_TEX = lazyTex(() => glyphSheet(1024, 256, "#d8c8a0", "#5a4a32", 3, 5));
const SHEET_TEX = lazyTex(() => glyphSheet(512, 640, "#f2ead6", "#2a2a2a", 8, 9));
const READ_TEX = lazyTex(() => glyphSheet(512, 640, "#fff6dc", "#2a2a2a", 6, 9, "PIYADASI"));

const MAP_TEX = lazyTex(() =>
  canvasTex(1024, 768, (g) => {
    g.fillStyle = "#e8d8b0";
    g.fillRect(0, 0, 1024, 768);
    g.fillStyle = "#7ab0d0";
    g.beginPath();
    g.moveTo(1024, 120);
    g.bezierCurveTo(820, 260, 760, 420, 640, 768);
    g.lineTo(1024, 768);
    g.closePath();
    g.fill();
    g.strokeStyle = "#8a6a40";
    g.lineWidth = 5;
    g.setLineDash([16, 12]);
    g.beginPath();
    g.moveTo(80, 300);
    g.bezierCurveTo(300, 260, 520, 340, 760, 330);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = "#3a2a1a";
    g.font = "900 64px sans-serif";
    g.textAlign = "center";
    g.fillText("MAGADH", 280, 170);
    g.fillText("KALINGA", 600, 520);
    g.fillStyle = "#2a5a7a";
    g.font = "700 46px sans-serif";
    g.fillText("SAMUDRA", 900, 650);
    g.fillStyle = "#6a1a1a";
    g.beginPath();
    g.arc(280, 230, 16, 0, Math.PI * 2);
    g.fill();
  }),
);

const FLAG_TEX = lazyTex(() =>
  canvasTex(900, 600, (g) => {
    g.fillStyle = "#FF9933";
    g.fillRect(0, 0, 900, 200);
    g.fillStyle = "#FFFFFF";
    g.fillRect(0, 200, 900, 200);
    g.fillStyle = "#138808";
    g.fillRect(0, 400, 900, 200);
    const cx = 450;
    const cy = 300;
    const R = 75;
    g.strokeStyle = "#000080";
    g.fillStyle = "#000080";
    g.lineWidth = 7;
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 3;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      g.stroke();
    }
    g.beginPath();
    g.arc(cx, cy, 13, 0, Math.PI * 2);
    g.fill();
  }),
);
/* ---------------- props ---------------- */
const Troops: React.FC<{ rows: number; cols: number; z0: number; dz: number; dx: number; body: string; head: string; seed: number }> = ({ rows, cols, z0, dz, dx, body, head, seed }) => {
  const bRef = useRef<THREE.InstancedMesh>(null);
  const hRef = useRef<THREE.InstancedMesh>(null);
  const sRef = useRef<THREE.InstancedMesh>(null);
  const pts = useMemo(() => {
    const out: V3[] = [];
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < cols; c++) out.push([(c - (cols - 1) / 2) * dx + (rand(r * 31 + c, seed) - 0.5) * 0.5, 0, z0 - r * dz + (rand(r * 17 + c, seed + 1) - 0.5) * 0.4]);
    return out;
  }, [rows, cols, z0, dz, dx, seed]);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    pts.forEach((p, i) => {
      m.makeTranslation(p[0], 0.75, p[2]);
      bRef.current?.setMatrixAt(i, m);
      m.makeTranslation(p[0], 1.65, p[2]);
      hRef.current?.setMatrixAt(i, m);
      m.makeTranslation(p[0] + 0.32, 1.5, p[2] + 0.1);
      sRef.current?.setMatrixAt(i, m);
    });
    [bRef, hRef, sRef].forEach((r) => r.current && (r.current.instanceMatrix.needsUpdate = true));
  }, [pts]);
  return (
    <group>
      <instancedMesh ref={bRef} args={[undefined, undefined, pts.length]} castShadow>
        <capsuleGeometry args={[0.3, 0.8, 4, 8]} />
        <meshStandardMaterial color={body} roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={hRef} args={[undefined, undefined, pts.length]} castShadow>
        <sphereGeometry args={[0.3, 10, 8]} />
        <meshStandardMaterial color={head} roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={sRef} args={[undefined, undefined, pts.length]}>
        <cylinderGeometry args={[0.025, 0.025, 2.6, 5]} />
        <meshStandardMaterial color="#6a4a2a" />
      </instancedMesh>
    </group>
  );
};

const Dust: React.FC<{ p: V3; f: number; n?: number; spread?: number; op?: number; c?: string }> = ({ p, f, n = 14, spread = 4, op = 0.45, c = "#c8a878" }) => (
  <group position={p}>
    {new Array(n).fill(0).map((_, i) => {
      const s = 2 + rand(i, 61) * 2.5 + Math.sin(f / 20 + i) * 0.3;
      return (
        <sprite key={i} position={[(rand(i + 1, 61) - 0.5) * spread + Math.sin(f / 30 + i) * 0.4, 0.6 + rand(i + 2, 61) * 2, (rand(i + 3, 61) - 0.5) * spread * 0.6]} scale={[s, s, 1]}>
          <spriteMaterial map={softTexture()} color={c} transparent opacity={op} depthWrite={false} />
        </sprite>
      );
    })}
  </group>
);

const Spear: React.FC<{ p: V3; r: V3; broken?: boolean }> = ({ p, r, broken = false }) => (
  <group position={p} rotation={r}>
    <mesh position={[0, broken ? 0.6 : 1.2, 0]} castShadow>
      <cylinderGeometry args={[0.03, 0.03, broken ? 1.2 : 2.4, 5]} />
      <meshStandardMaterial color="#6a4a2a" />
    </mesh>
    {!broken && (
      <mesh position={[0, 2.5, 0]}>
        <coneGeometry args={[0.07, 0.3, 6]} />
        <meshStandardMaterial color="#9aa0a8" metalness={0.6} roughness={0.4} />
      </mesh>
    )}
  </group>
);

const Shield: React.FC<{ p: V3; r: V3; c: string }> = ({ p, r, c }) => (
  <mesh position={p} rotation={r} castShadow>
    <cylinderGeometry args={[0.45, 0.45, 0.06, 18]} />
    <meshStandardMaterial color={c} roughness={0.7} />
  </mesh>
);

const Debris: React.FC<{ seed: number; n?: number; R?: number; cx?: number; cz?: number }> = ({ seed, n = 16, R = 6, cx = 0, cz = 0 }) => (
  <group>
    {new Array(n).fill(0).map((_, i) => {
      const x = cx + (rand(i, seed) - 0.5) * R * 2;
      const z = cz + (rand(i + 1, seed) - 0.5) * R * 1.4;
      const a = rand(i + 2, seed) * Math.PI * 2;
      return i % 3 === 0 ? (
        <Shield key={i} p={[x, 0.04, z]} r={[0.1, a, 0]} c={i % 2 ? "#2a5a9a" : "#c8742a"} />
      ) : (
        <Spear key={i} p={[x, 0.05, z]} r={[Math.PI / 2 - 0.05, a, 0]} broken={i % 2 === 0} />
      );
    })}
  </group>
);

const Wheel: React.FC<{ p: V3; r?: number; c?: string; glow?: number; rot?: number; ry?: number }> = ({ p, r = 1, c = "#e0b040", glow = 0, rot = 0, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <group rotation={[0, 0, rot]}>
      <mesh>
        <torusGeometry args={[r, r * 0.07, 8, 48]} />
        <meshStandardMaterial color={c} metalness={0.6} roughness={0.3} emissive={c} emissiveIntensity={glow * 0.5} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[r * 0.14, r * 0.14, r * 0.12, 16]} />
        <meshStandardMaterial color={c} metalness={0.6} roughness={0.3} emissive={c} emissiveIntensity={glow * 0.5} />
      </mesh>
      {new Array(12).fill(0).map((_, i) => (
        <mesh key={i} rotation={[0, 0, (i / 12) * Math.PI]}>
          <boxGeometry args={[r * 0.03, r * 1.9, r * 0.03]} />
          <meshStandardMaterial color={c} metalness={0.6} roughness={0.3} emissive={c} emissiveIntensity={glow * 0.5} />
        </mesh>
      ))}
    </group>
    {glow > 0 && (
      <sprite scale={[r * 4 * glow, r * 4 * glow, 1]}>
        <spriteMaterial map={softTexture()} color="#ffd060" transparent opacity={0.5 * glow} depthWrite={false} toneMapped={false} />
      </sprite>
    )}
  </group>
);

const Stupa: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[2.9, 3.0, 0.8, 40]} />
      <meshStandardMaterial color="#d8c8a8" roughness={0.9} />
    </mesh>
    <mesh position={[0, 0.8, 0]} castShadow>
      <sphereGeometry args={[2.6, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#e8dcc4" roughness={0.9} />
    </mesh>
    <Box p={[0, 3.55, 0]} s={[0.9, 0.5, 0.9]} c="#c8b490" />
    <mesh position={[0, 4.3, 0]}>
      <cylinderGeometry args={[0.05, 0.05, 1.4, 6]} />
      <meshStandardMaterial color="#8a6a40" />
    </mesh>
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[0, 4.1 + i * 0.35, 0]}>
        <cylinderGeometry args={[0.55 - i * 0.13, 0.55 - i * 0.13, 0.06, 18]} />
        <meshStandardMaterial color="#c8b490" />
      </mesh>
    ))}
    {new Array(28).fill(0).map((_, i) => {
      const a = (i / 28) * Math.PI * 2;
      return <Box key={i} p={[Math.cos(a) * 3.6, 0.55, Math.sin(a) * 3.6]} s={[0.16, 1.1, 0.16]} c="#c0ac88" />;
    })}
    {[0.35, 0.95].map((y) => (
      <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.6, 0.07, 4, 56]} />
        <meshStandardMaterial color="#c0ac88" />
      </mesh>
    ))}
  </group>
);

/* the Sarnath Lion Capital, simplified sculpture */
const BELL_PTS = [
  [0.32, 0],
  [0.62, 0.05],
  [0.7, 0.2],
  [0.6, 0.55],
  [0.45, 0.85],
  [0.36, 1.0],
].map(([x, y]) => new THREE.Vector2(x, y));
const Lion: React.FC<{ a: number }> = ({ a }) => (
  <group rotation={[0, a, 0]}>
    <group position={[0, 0, 0.32]}>
      <mesh position={[0, 0.35, -0.1]} scale={[0.32, 0.42, 0.4]} castShadow>
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color={STONE} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.72, 0.08]} castShadow>
        <icosahedronGeometry args={[0.3, 1]} />
        <meshStandardMaterial color="#bca880" roughness={0.4} flatShading />
      </mesh>
      <mesh position={[0, 0.72, 0.28]} scale={[0.9, 0.85, 0.8]}>
        <sphereGeometry args={[0.18, 12, 10]} />
        <meshStandardMaterial color={STONE} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.64, 0.42]}>
        <boxGeometry args={[0.16, 0.08, 0.06]} />
        <meshStandardMaterial color="#9a8a68" />
      </mesh>
      {[-0.13, 0.13].map((x) => (
        <mesh key={x} position={[x, 0.18, 0.2]}>
          <cylinderGeometry args={[0.06, 0.07, 0.36, 8]} />
          <meshStandardMaterial color={STONE} roughness={0.35} />
        </mesh>
      ))}
    </group>
  </group>
);
const LionCapital: React.FC<{ p: V3; s?: number; f: number }> = ({ p, s = 1, f }) => {
  const bell = useMemo(() => new THREE.LatheGeometry(BELL_PTS, 32), []);
  return (
    <group position={p} scale={s}>
      <Box p={[0, 0.5, 0]} s={[1.9, 1.0, 1.9]} c="#4a4a52" />
      <mesh geometry={bell} position={[0, 1.0, 0]} castShadow>
        <meshStandardMaterial color={STONE} roughness={0.35} />
      </mesh>
      <mesh position={[0, 2.15, 0]} castShadow>
        <cylinderGeometry args={[0.62, 0.62, 0.3, 32]} />
        <meshStandardMaterial color={STONE} roughness={0.35} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <Wheel key={i} p={[Math.sin((i * Math.PI) / 2 + Math.PI / 4) * 0.62, 2.15, Math.cos((i * Math.PI) / 2 + Math.PI / 4) * 0.62]} r={0.11} c="#a89870" ry={(i * Math.PI) / 2 + Math.PI / 4} />
      ))}
      <group position={[0, 2.3, 0]}>
        {[0, 1, 2, 3].map((i) => (
          <Lion key={i} a={(i * Math.PI) / 2 + Math.sin(f / 300) * 0} />
        ))}
      </group>
    </group>
  );
};

const Pillar: React.FC<{ p: V3 }> = ({ p }) => {
  const bell = useMemo(() => new THREE.LatheGeometry(BELL_PTS, 28), []);
  return (
    <group position={p}>
      <mesh position={[0, 2.5, 0]} castShadow>
        <cylinderGeometry args={[0.24, 0.3, 5, 24]} />
        <meshStandardMaterial color="#d8c8a0" roughness={0.3} metalness={0.05} />
      </mesh>
      <mesh position={[0, 1.6, 0]}>
        <cylinderGeometry args={[0.292, 0.292, 0.7, 24, 1, true]} />
        <meshStandardMaterial map={PILLAR_TEX()} roughness={0.4} />
      </mesh>
      <mesh geometry={bell} position={[0, 5, 0]} scale={0.6} castShadow>
        <meshStandardMaterial color={STONE} roughness={0.35} />
      </mesh>
      <mesh position={[0, 5.68, 0]}>
        <cylinderGeometry args={[0.4, 0.4, 0.18, 24]} />
        <meshStandardMaterial color={STONE} roughness={0.35} />
      </mesh>
      <group position={[0, 5.76, 0]} scale={0.8} rotation={[0, -0.4, 0]}>
        <Lion a={0} />
      </group>
    </group>
  );
};

const Flag: React.FC<{ p: V3; f: number; glow?: number }> = ({ p, f, glow = 0 }) => {
  const geo = useMemo(() => new THREE.PlaneGeometry(3, 2, 40, 6), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as ArrayLike<number>), [geo]);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = base[i * 3] + 1.5;
    const y = base[i * 3 + 1];
    pos.setZ(i, (x / 3) * (0.2 * Math.sin(x * 1.9 - f / 5) + 0.05 * Math.sin(y * 2.2 + f / 7)));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return (
    <group position={p}>
      <mesh position={[-0.06, -2.4, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.06, 7, 8]} />
        <meshStandardMaterial color="#d8d8dc" metalness={0.5} roughness={0.3} />
      </mesh>
      <mesh position={[-0.06, 1.15, 0]}>
        <sphereGeometry args={[0.09, 10, 8]} />
        <meshStandardMaterial color="#e0b040" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh geometry={geo} position={[1.5, 0, 0]}>
        <meshStandardMaterial map={FLAG_TEX()} side={THREE.DoubleSide} roughness={0.8} />
      </mesh>
      {glow > 0 && (
        <sprite position={[1.5, 0, 0.3]} scale={[1.6 * glow, 1.6 * glow, 1]}>
          <spriteMaterial map={softTexture()} color="#4060ff" transparent opacity={0.45 * glow} depthWrite={false} toneMapped={false} />
        </sprite>
      )}
    </group>
  );
};

/* ---------------- sets ---------------- */
const DUSTY = { top: "#e2c49a", horizon: "#f4e2c4", floor: "#cfae80" };

const Army: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const mStart = typeof p.x.marchAt === "string" ? p.wf(p.x.marchAt) : 99999;
  const m = Math.max(0, f - mStart);
  const dz = m * 0.035;
  const marching = m > 0;
  return (
    <>
      <Studio {...DUSTY} warm size={24} fogNear={18} fogFar={95} />
      <Bean position={[0, 0, 4]} rotY={Math.PI + 0.1} pose={{ ...BP.idle, ra: [0.5, -0.2], head: [0.1, -0.05] }} look={YOU} />
      <group position={[0, 0, dz]}>
        {new Array(3).fill(0).map((_, r) =>
          new Array(7).fill(0).map((_, c) => {
            const x = (c - 3) * 1.25 + (r % 2) * 0.6;
            const z = -5 - r * 1.7;
            return <Bean key={`${r}${c}`} position={[x, 0, z]} pose={marching ? walk(f / 4 + c + r, 0.8) : { ...BP.idle, bob: Math.sin(f / 8 + c) * 0.02 }} look={{ ...MAURYA, beard: (c + r) % 3 === 0 ? "#2a1a10" : undefined }} blink={(f + c * 7 + r * 13) % 80 < 4} />;
          }),
        )}
        <Elephant p={[-4.6, 0, -11]} s={1.3} f={f} cloth="#c8742a" />
        <Elephant p={[4.6, 0, -11.5]} s={1.3} f={f + 30} cloth="#c8742a" />
        <Elephant p={[0, 0, -16]} s={1.4} f={f + 15} cloth="#a85a1a" />
        {[-6, -2, 2, 6].map((x, i) => (
          <Banner key={x} p={[x, 0, -9 - (i % 2)]} c="#e8901a" f={f} emblem />
        ))}
        <Troops rows={10} cols={22} z0={-13} dz={1.5} dx={1.2} body="#c8742a" head="#e8a020" seed={4} />
        <Dust p={[0, 0, -18]} f={f} n={16} spread={30} op={0.35} />
      </group>
    </>
  );
};

const MapTent: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const hi = p.ramp(p.x.hiAt, 10);
  const arrow = p.ramp(p.x.arrowAt, 18);
  return (
    <>
      <Studio top="#e8cfa8" horizon="#f6e6cc" floor="#c8a878" warm size={10} />
      <Box p={[0, 0.5, 0]} s={[2.8, 1.0, 2.0]} c="#6a3a1a" />
      <mesh position={[0, 1.011, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.6, 1.9]} />
        <meshStandardMaterial map={MAP_TEX()} roughness={0.9} />
      </mesh>
      {/* Kalinga region highlight */}
      <mesh position={[0.22, 1.02, 0.32]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.2, 0.8, 1]}>
        <circleGeometry args={[0.38, 28]} />
        <meshBasicMaterial color="#e02020" transparent opacity={0.45 * hi} depthWrite={false} />
      </mesh>
      {/* attack arrow Magadh -> Kalinga */}
      {arrow > 0 && (
        <group position={[-0.6, 1.03, -0.3]} rotation={[0, -Math.atan2(0.62, 0.82), 0]}>
          <mesh position={[0, 0, (0.95 * arrow) / 2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.08, 0.95 * arrow]} />
            <meshBasicMaterial color="#c81818" />
          </mesh>
          <mesh position={[0, 0, 0.95 * arrow + 0.05]} rotation={[-Math.PI / 2, 0, Math.PI]}>
            <circleGeometry args={[0.13, 3]} />
            <meshBasicMaterial color="#c81818" />
          </mesh>
        </group>
      )}
      <Bean position={[-0.3, 0, -1.55]} pose={{ ...BP.point, ra: [1.1, -0.1], head: [0, 0.35] }} look={ASHOKA} scale={1.08} blink={f % 70 < 4} />
      <Bean position={[1.6, 0, -1.3]} rotY={-0.5} pose={{ ...BP.idle, head: [0, 0.3] }} look={MAURYA} blink={(f + 30) % 70 < 4} />
      <Banner p={[-1.8, 0, -2.2]} c="#e8901a" f={f} emblem />
    </>
  );
};

const War: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const t = Math.min(1, f / 30);
  const won = p.ramp(p.x.wonAt, 14);
  return (
    <>
      <Studio {...DUSTY} warm size={14} fogNear={14} fogFar={70} />
      {new Array(5).fill(0).map((_, i) => {
        const z = -1.5 + i * 0.9 - (i % 2) * 0.3;
        const xm = -2.9 + t * 1.9 - (i % 2) * 0.5;
        const xk = 2.9 - t * 1.9 + (i % 2) * 0.5;
        const downK = won > 0.5 && i % 2 === 0;
        return (
          <group key={i}>
            <Bean position={[xm, 0, z]} rotY={Math.PI / 2} pose={t < 1 ? walk(f / 3 + i, 1, true) : { ...BP.point, ra: [1.6 + Math.sin(f / 3 + i) * 0.5, -0.1], lean: 0.15 }} look={MAURYA} />
            <Bean position={[xk + (downK ? 0.4 : 0), 0, z + 0.2]} rotY={-Math.PI / 2} pose={downK ? BP.kneel : t < 1 ? walk(f / 3 + i + 2, 1, true) : { ...BP.point, ra: [1.4 + Math.cos(f / 3 + i) * 0.5, -0.1], lean: 0.1 }} look={KALINGA} />
          </group>
        );
      })}
      <Dust p={[0, 0, 0.5]} f={f} n={12} spread={5} op={0.4 + 0.15 * t} />
      <Elephant p={[-7, 0, -4]} rotY={Math.PI / 2} s={1.2} f={f} cloth="#c8742a" />
      <group position={[0.2, -4.6 * (1 - won), -2.5]} scale={1.5}>
        <Banner p={[0, 0, 0]} c="#e8901a" f={f} emblem />
      </group>
    </>
  );
};

const Pawn: React.FC<{ p: V3; c: string; s: number }> = ({ p, c, s }) =>
  s <= 0 ? null : (
    <group position={p} scale={s}>
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.15, 0.32, 10]} />
        <meshStandardMaterial color={c} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.4, 0]} castShadow>
        <sphereGeometry args={[0.1, 10, 8]} />
        <meshStandardMaterial color={c} roughness={0.6} />
      </mesh>
    </group>
  );

const Cost: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const dead = typeof p.x.deadAt === "string" ? f - p.wf(p.x.deadAt) : -1;
  const cap = typeof p.x.capAt === "string" ? f - p.wf(p.x.capAt) : -1;
  const pop = (d: number, k: number, n: number, len: number) => Math.max(0, Math.min(1, (d - (k / n) * len) / 4));
  return (
    <>
      <Studio top="#d6dde6" horizon="#f2f2ee" floor="#e6e2d8" size={14} />
      {/* the rock edict */}
      <group position={[-4.2, 0, -1]}>
        <mesh position={[0, 1.2, 0]} scale={[1.9, 1.35, 1.2]} castShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#a89474" roughness={0.95} flatShading />
        </mesh>
        <mesh position={[0, 1.25, 1.04]} rotation={[-0.08, 0, 0]}>
          <planeGeometry args={[2.4, 1.5]} />
          <meshStandardMaterial map={EDICT_TEX()} roughness={0.95} />
        </mesh>
      </group>
      {/* 1 pawn = 1000 people */}
      {new Array(100).fill(0).map((_, k) => (
        <Pawn key={k} p={[-2.0 + (k % 10) * 0.45, 0, 0.2 - Math.floor(k / 10) * 0.45]} c="#7a7a82" s={pop(dead, k, 100, 28)} />
      ))}
      {new Array(150).fill(0).map((_, k) => (
        <Pawn key={`c${k}`} p={[-2.0 + (k % 10) * 0.45, 0, -4.9 - Math.floor(k / 10) * 0.45]} c="#2f5fb8" s={pop(cap, k, 150, 22)} />
      ))}
    </>
  );
};

const River: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const red = p.ramp(p.x.redAt, 30);
  const col = new THREE.Color("#3a7ab8").lerp(new THREE.Color("#8a0a0a"), red);
  return (
    <>
      <Studio top="#b8cad8" horizon="#e8ece4" floor="#9aa874" size={18} fogNear={20} fogFar={90} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.5, 0.03, -10]}>
        <planeGeometry args={[5, 60, 1, 1]} />
        <meshStandardMaterial color={col} roughness={0.25} metalness={0.1} />
      </mesh>
      {new Array(10).fill(0).map((_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0.5 + Math.sin(i * 1.7) * 1.6, 0.04, 4 - i * 4 - ((f * 0.03) % 4)]}>
          <planeGeometry args={[0.9, 0.06]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.35} />
        </mesh>
      ))}
      <mesh position={[-11, 2.5, -24]} castShadow>
        <coneGeometry args={[9, 7, 9]} />
        <meshStandardMaterial color="#7a8a5a" flatShading />
      </mesh>
      <Debris seed={11} n={14} R={4} cx={-4.6} cz={0} />
      <Debris seed={13} n={12} R={3.5} cx={5.6} cz={-2} />
      <group position={[-3.2, 0, 1.6]} rotation={[0, 0.6, 0]}>
        <Banner p={[0, 0, 0]} c="#2a5a9a" f={f} fall={1} />
      </group>
    </>
  );
};

const Remorse: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Studio top="#c8704a" horizon="#f6c48a" floor="#a6805a" warm size={14} fogNear={16} fogFar={70} />
    <Bean position={[0, 0, 0]} rotY={0.25} pose={{ ...BP.kneel, la: [0.5, 0.2], ra: [2.2, -0.5], head: [0, 0.5] }} look={ASHOKA} blink={f % 90 < 5} />
    <Debris seed={21} n={22} R={6} cx={0} cz={-2} />
    {[-3.2, 2.6].map((x, i) => (
      <group key={x} position={[x, 0, -1.5 - i]} rotation={[0, i ? 0.5 : -0.4, 0]}>
        <Banner p={[0, 0, 0]} c={i ? "#2a5a9a" : "#e8901a"} f={f} fall={1} />
      </group>
    ))}
    <Dust p={[0, 0, -5]} f={f} n={10} spread={14} op={0.25} c="#d89a6a" />
  </>
);

const Dhamma: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const wheel = p.ramp(p.x.wheelAt, 14);
  const go = typeof p.x.goAt === "string" ? Math.max(0, f - p.wf(p.x.goAt)) : 0;
  return (
    <>
      <Studio top="#c8dcec" horizon="#f6f2e6" floor="#dccfb0" warm size={14} />
      <Stupa p={[0, 0, -4]} />
      {wheel > 0 && <Wheel p={[0, 5.9, -4]} r={0.95 * wheel} glow={wheel} rot={f / 60} />}
      {new Array(8).fill(0).map((_, i) => {
        const a = -Math.PI / 2 + ((i - 3.5) / 8) * Math.PI * 1.6 + Math.PI;
        const r = 4.2 + go * 0.045;
        return <Bean key={i} position={[Math.sin(a) * r, 0, -4 + Math.cos(a) * r]} rotY={a} pose={go > 0 ? walk(f / 5 + i, 0.8) : { ...BP.hold, head: [0, 0.2] }} look={MONK} blink={(f + i * 9) % 80 < 4} />;
      })}
    </>
  );
};

const Edicts: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const puzzled = p.after(p.x.puzzAt);
  return (
    <>
      <Studio top="#d0dae4" horizon="#f4f2ea" floor="#d8d0bc" size={14} />
      <Pillar p={[1.4, 0, -2.4]} />
      <group position={[-1.3, 0, -1.2]}>
        <mesh position={[0, 1.0, 0]} scale={[1.5, 1.15, 1.1]} castShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#a89474" roughness={0.95} flatShading />
        </mesh>
        <mesh position={[0, 1.05, 0.96]} rotation={[-0.08, 0, 0]}>
          <planeGeometry args={[1.9, 1.2]} />
          <meshStandardMaterial map={EDICT_TEX()} roughness={0.95} />
        </mesh>
      </group>
      <Bean position={[0.5, 0, 0.7]} rotY={Math.PI - 0.5} pose={puzzled ? BP.facepalm : { ...BP.idle, head: [0, -0.25] }} look={VILLAGER} blink={f % 70 < 4} />
      <Bean position={[-1.3, 0, 1.3]} rotY={Math.PI + 0.3} pose={puzzled ? { ...BP.shock, head: [0, -0.1] } : { ...BP.point, ra: [1.2, -0.1] }} look={{ ...VILLAGER, hatColor: "#e8c070", body: "#c8a878" }} blink={(f + 20) % 70 < 4} />
    </>
  );
};

const Study: React.FC<{ f: number; p: WP }> = ({ f, p }) => {
  const read = p.ramp(p.x.readAt, 16);
  return (
    <>
      <color attach="background" args={["#120c08"]} />
      <ambientLight intensity={0.5} />
      <hemisphereLight args={["#fff0d8", "#3a2a1a", 0.8]} />
      <directionalLight position={[3, 6, 5]} color="#ffe2b8" intensity={1.2} castShadow />
      <Room wall="#6a5440" floor="#4a3220" w={8} d={7} h={4.2} windowGlow={0.6} />
      <Box p={[0, 0.85, 0]} s={[2.6, 0.1, 1.3]} c="#5a3218" />
      {[-1.2, 1.2].map((x) => (
        <Box key={x} p={[x, 0.42, 0]} s={[0.1, 0.85, 1.2]} c="#4a2a14" />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[-0.75 + i * 0.5, 0.911 + i * 0.001, 0.15 - (i % 2) * 0.12]} rotation={[-Math.PI / 2, 0, (i - 1.5) * 0.12]}>
          <planeGeometry args={[0.42, 0.52]} />
          <meshStandardMaterial map={SHEET_TEX()} />
        </mesh>
      ))}
      {/* oil lamp */}
      <group position={[0.95, 0.9, -0.35]}>
        <mesh position={[0, 0.08, 0]}>
          <sphereGeometry args={[0.1, 12, 8]} />
          <meshStandardMaterial color="#b08a40" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 0.25, 12, 1, true]} />
          <meshStandardMaterial color="#fff2d0" transparent opacity={0.5} emissive="#ffc070" emissiveIntensity={1} />
        </mesh>
        <sprite position={[0, 0.28, 0]} scale={[0.9, 0.9, 1]}>
          <spriteMaterial map={softTexture()} color="#ffb060" transparent opacity={0.7} depthWrite={false} toneMapped={false} />
        </sprite>
        <pointLight position={[0, 0.3, 0.2]} color="#ffb060" intensity={4} distance={6} decay={1.5} />
      </group>
      <Box p={[0, 0.45, -1.0]} s={[0.7, 0.08, 0.6]} c="#3a2214" />
      <Bean position={[0, 0.05, -1.0]} pose={{ ...BP.sit, la: [1.25, 0.3], ra: [read > 0.3 ? 2.4 : 1.25, -0.3], lean: 0.12, head: [0, read > 0.3 ? -0.15 : 0.35] }} look={PRINSEP} blink={f % 70 < 4} />
      {read > 0 && (
        <group position={[0.62, 1.1 + read * 0.7, 0.25]} rotation={[-0.25, -0.2, 0]} scale={0.6 + read * 0.6}>
          <mesh>
            <planeGeometry args={[0.6, 0.75]} />
            <meshBasicMaterial map={READ_TEX()} toneMapped={false} />
          </mesh>
          <sprite position={[0, 0, -0.05]} scale={[1.8, 1.8, 1]}>
            <spriteMaterial map={softTexture()} color="#ffd070" transparent opacity={0.45 * read} depthWrite={false} toneMapped={false} />
          </sprite>
        </group>
      )}
    </>
  );
};

const Twist: React.FC<{ f: number; p: WP }> = ({ f, p }) => (
  <>
    <Studio top="#c6d6e8" horizon="#f4f6f8" floor="#e4e8ec" size={12} />
    <Flag p={[-1.5, 4.9, -0.6]} f={f} glow={p.ramp(p.x.chakraAt, 10) * (0.7 + 0.3 * Math.sin(f / 4))} />
    <LionCapital p={[0, 0, 0.8]} s={1} f={f} />
  </>
);

const CtaSet: React.FC<{ f: number }> = ({ f }) => (
  <>
    <Studio top="#d6dde6" horizon="#f4f2ec" floor="#e2dccc" warm size={14} />
    <Bean position={[0, 0, 0.6]} pose={{ ...BP.idle, head: [0, 0.1] }} look={ASHOKA} scale={1.1} blink={f % 80 < 4} />
    <group position={[-2.8, 0, -1.2]}>
      <Debris seed={31} n={8} R={1.4} />
      <Banner p={[0, 0, 0]} c="#c81818" f={f} />
    </group>
    <Stupa p={[3.2, 0, -2.6]} s={0.45} />
    <Wheel p={[3.2, 3.2, -2.6]} r={0.5} glow={0.6} rot={f / 60} />
  </>
);

const World: React.FC<WP> = (p) => {
  const { f, x } = p;
  switch (x.set) {
    case "map":
      return <MapTent f={f} p={p} />;
    case "war":
      return <War f={f} p={p} />;
    case "cost":
      return <Cost f={f} p={p} />;
    case "river":
      return <River f={f} p={p} />;
    case "remorse":
      return <Remorse f={f} />;
    case "dhamma":
      return <Dhamma f={f} p={p} />;
    case "edicts":
      return <Edicts f={f} p={p} />;
    case "study":
      return <Study f={f} p={p} />;
    case "twist":
      return <Twist f={f} p={p} />;
    case "cta":
      return <CtaSet f={f} />;
    default:
      return <Army f={f} p={p} />;
  }
};

const SLATE = "#22324a";
const PURPLE = "#4a2a6a";
const SAFFRON = "#b85a10";

export const SCENES = makeScenes(World, {
  hook: sh([0.9, 2.15, 6.6], [0.75, 2.05, 6.0], [-0.3, 2.0, -10], [-0.3, 2.1, -10], {
    entry: false,
    fov: 55,
    x: {},
    cut: { at: "aapke", p: [[1.3, 0.75, 1.6], [1.1, 0.7, 0.8]], l: [[-0.4, 2.6, -9], [-0.3, 2.8, -9]], x: { marchAt: "aapke" }, fov: 58 },
    ov: [chip("261 ISA PURV", "kareeb", { bg: SLATE, until: "kalinga" }), tag("AAP: KALINGA KE SIPAHI", "kalinga", { size: 50, until: "aapke" }), stamp("MAURYA SENA!", "maurya", { size: 110 })],
  }),
  king: sh([0.5, 2.9, 3.4], [0.35, 2.8, 2.9], [0, 1.3, -0.7], [0, 1.3, -0.8], {
    x: { set: "map", hiAt: "kalinga", arrowAt: "hamla" },
    ov: [tag("SAMRAT ASHOKA", "samrat", { size: 64, until: "hamla", y: 880 }), stamp("HAMLA!", "hamla", { size: 130, color: "#c81818" })],
  }),
  war: sh([0, 2.3, 9.5], [0, 2.1, 8.2], [0, 1.4, 0], [0, 1.6, 0], {
    fov: 55,
    shake: 0.03,
    x: { set: "war", wonAt: "jeet" },
    ov: [chip("BHAYANAK YUDDH", "bhayanak", { bg: "#7a1a1a", until: "jeet" }), stamp("ASHOKA JEETE!", "jeet", { size: 100, color: SAFFRON })],
  }),
  cost: sh([-2.4, 2.0, 3.6], [-2.8, 1.9, 3.0], [-4.2, 1.3, -1], [-4.2, 1.25, -1], {
    x: { set: "cost", deadAt: "log", capAt: "bandi" },
    cut: { at: "ek", p: [[0.2, 8.6, 5.6], [0.1, 9.4, 5.2]], l: [[0, 0, -3.6], [0, 0, -3.9]] },
    ov: [chip("ASHOKA KA SHILALEKH", "shilalekh", { bg: SLATE, until: "ek" }), chip("1 PUTLA = 1000 LOG", "ek", { bg: "#333", until: "log", y: 560 }), stamp("1 LAKH MAARE GAYE", "log", { size: 80, color: "#c81818", until: "dedh" }), chip("1.5 LAKH BANDI", "dedh", { bg: "#2f5fb8" })],
  }),
  river: sh([3.4, 3.4, 9.5], [3.0, 3.0, 7.5], [-0.5, 0.4, -12], [-0.5, 0.4, -12], {
    x: { set: "river", redAt: "khoon" },
    ov: [chip("LOKKATHA", "lokkatha", { bg: PURPLE, until: "daya" }), tag("DAYA NADI", "daya", { size: 64, until: "khoon" }), stamp("KHOON SE LAAL?", "laal", { size: 100, color: "#c81818" })],
  }),
  remorse: sh([1.0, 1.8, 6.2], [0.55, 1.5, 3.9], [0, 1.4, 0], [0, 1.3, 0], {
    x: { set: "remorse" },
    ov: [chip("JEET KE BAAD...", "jeet", { bg: SLATE, until: "gehra" }), stamp("GEHRA PACHHTAVA", "gehra", { size: 90, color: "#7a1a1a" })],
  }),
  dhamma: sh([0, 2.8, 11.5], [0, 3.1, 9.5], [0, 3.2, -3.5], [0, 3.5, -3.5], {
    x: { set: "dhamma", wheelAt: "dhamma", goAt: "bauddh" },
    ov: [chip("YUDDH CHHODA", "yuddh", { bg: "#7a1a1a", until: "dhamma" }), stamp("DHAMMA", "dhamma", { size: 130, color: SAFFRON, until: "bauddh" }), tag("BAUDDH DHARM", "bauddh", { size: 64, until: "door" }), chip("DOOR DOOR TAK", "door", { bg: SAFFRON })],
  }),
  edicts: sh([0.4, 2.8, 7.0], [0.3, 2.2, 5.6], [1.0, 4.4, -2.2], [-0.2, 1.4, -1.2], {
    x: { set: "edicts", puzzAt: "padh" },
    ov: [chip("PATTHARON PAR LIKHA", "pattharon", { bg: SLATE, until: "sadiyon" }), stamp("KOI PADH NAHI PAYA", "koi", { size: 72, color: "#7a1a1a" })],
  }),
  prinsep: sh([0.5, 2.4, 2.8], [0.35, 2.1, 2.2], [0, 1.15, -0.4], [0, 1.3, -0.4], {
    exp: 1.2,
    x: { set: "study", readAt: "lipi" },
    ov: [date("1837", "SAN", "1837", { until: "james" }), tag("JAMES PRINSEP", "james", { size: 64, until: "lipi" }), chip("BRAHMI LIPI PADH LI!", "lipi", { bg: SAFFRON })],
  }),
  twist: sh([0.3, 5.0, 4.6], [0.2, 4.9, 3.9], [0, 4.9, -0.6], [0, 4.9, -0.6], {
    x: { set: "twist", chakraAt: "chakra" },
    cut: { at: "rashtriya", p: [[0.6, 2.4, 6.2], [0.4, 2.9, 7.6]], l: [[0, 2.6, 0.6], [0, 3.2, 0.4]] },
    ov: [chip("ROZ DEKHTE HO", "roz", { bg: SLATE, until: "tirange" }), tag("TIRANGE KA CHAKRA", "tirange", { size: 56, until: "rashtriya" }), tag("SARNATH KA SHER STAMBH", "rashtriya", { size: 48, until: "dono" }), chip("DONO ASHOKA SE!", "dono", { bg: "#1a2a6a" })],
  }),
  cta: sh([0, 2.2, 7.6], [0, 2.0, 6.6], [0.2, 1.6, -0.5], [0.2, 1.5, -0.5], { x: { set: "cta" }, ov: [cta("JANG", "SHAANTI")] }),
});

const short = makeShort({
  timeline: timelineJson as Timeline,
  scenes: SCENES,
  audio: "kalinga/mix.m4a",
  line1: "AGAR AAP KALINGA KE",
  line2: "SIPAHI HOTE...",
  nudge: "king",
});
export const Kalinga = short.Ep;
export const kalingaFrames = short.total;
