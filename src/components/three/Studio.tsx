/* Clean "explainer" studio look: gradient void that melts into the floor, soft 3-point light with crisp shadows. */
import React from "react";
import { SkyDome } from "./World";

export const Studio: React.FC<{ top?: string; horizon?: string; floor?: string; key?: string; warm?: boolean; size?: number; fogNear?: number; fogFar?: number }> = ({
  top = "#cfd8e2",
  horizon = "#eef1f4",
  floor = "#e2e6ea",
  warm = false,
  size = 14,
  fogNear = 24,
  fogFar = 90,
}) => (
  <>
    <fog attach="fog" args={[horizon, fogNear, fogFar]} />
    <SkyDome top={top} horizon={horizon} bottom={horizon} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[600, 600]} />
      <meshStandardMaterial color={floor} roughness={0.95} />
    </mesh>
    <ambientLight intensity={0.55} />
    <hemisphereLight args={[warm ? "#fff0dc" : "#f4f8ff", floor, 0.75]} />
    <directionalLight
      position={[size * 0.7, size * 1.4, size]}
      intensity={2.2}
      color={warm ? "#fff2e0" : "#ffffff"}
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-size}
      shadow-camera-right={size}
      shadow-camera-top={size}
      shadow-camera-bottom={-size}
      shadow-camera-far={size * 6}
      shadow-bias={-0.0004}
    />
    <directionalLight position={[-size, size * 0.6, size * 0.4]} intensity={0.6} color={warm ? "#ffe0c0" : "#dce8ff"} />
    <directionalLight position={[0, size * 0.8, -size * 1.2]} intensity={0.9} color="#ffffff" />
  </>
);
