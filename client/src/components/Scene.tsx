import { useRef } from "react";
import * as THREE from "three";
import { Terrain } from "./Terrain";
import { BeachBall } from "./BeachBall";
import { SubsurfaceView } from "./SubsurfaceView";
import { StressAxes } from "./StressAxes";
import type { Earthquake, EarthquakeDetail } from "@shared/types";

interface SceneProps {
  earthquake: Earthquake | null;
  earthquakeDetail: EarthquakeDetail | null;
  detailLoading: boolean;
}

export function Scene({ earthquake, earthquakeDetail, detailLoading }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null);

  if (!earthquake) {
    return (
      <>
        {/* Ambient lighting */}
        <ambientLight intensity={0.3} />
        <directionalLight position={[10, 10, 5]} intensity={0.5} />
        
        {/* Placeholder grid */}
        <gridHelper args={[200, 20, 0x444444, 0x222222]} />
      </>
    );
  }

  const hasMomentTensor = earthquakeDetail?.momentTensor !== null && earthquakeDetail?.momentTensor !== undefined;

  return (
    <group ref={groupRef}>
      {/* Sophisticated lighting setup */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[50, 50, 25]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <directionalLight position={[-50, 30, -25]} intensity={0.6} />
      <hemisphereLight args={["#87CEEB", "#654321", 0.5]} />
      
      {/* Point light at epicenter */}
      <pointLight
        position={[0, 5, 0]}
        intensity={2}
        color="#ff4444"
        distance={50}
      />

      {/* Terrain tile at earthquake location */}
      <Terrain
        latitude={earthquake.latitude}
        longitude={earthquake.longitude}
        depth={earthquake.depth}
      />

      {/* Focal mechanism "beach ball" */}
      {hasMomentTensor && earthquakeDetail && earthquakeDetail.momentTensor && (
        <>
          <BeachBall
            momentTensor={earthquakeDetail.momentTensor}
            position={[0, 15, 0]}
            scale={8}
          />
          
          {/* Stress axes visualization */}
          <StressAxes
            momentTensor={earthquakeDetail.momentTensor}
            position={[0, 15, 0]}
          />
        </>
      )}

      {/* Subsurface geological cross-section */}
      <SubsurfaceView
        depth={earthquake.depth}
        position={[0, 0, 0]}
      />

      {/* Epicenter marker */}
      <mesh position={[0, 0.5, 0]}>
        <sphereGeometry args={[0.8, 32, 32]} />
        <meshStandardMaterial
          color="#ff0000"
          emissive="#ff0000"
          emissiveIntensity={0.8}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Vertical line from epicenter to hypocenter */}
      <mesh position={[0, -earthquake.depth / 2, 0]}>
        <cylinderGeometry args={[0.2, 0.2, earthquake.depth, 8]} />
        <meshStandardMaterial
          color="#ffaa00"
          emissive="#ff8800"
          emissiveIntensity={0.3}
          transparent
          opacity={0.6}
        />
      </mesh>

      {/* Hypocenter (focus) marker */}
      <mesh position={[0, -earthquake.depth, 0]}>
        <sphereGeometry args={[1.2, 32, 32]} />
        <meshStandardMaterial
          color="#ffff00"
          emissive="#ffaa00"
          emissiveIntensity={1}
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}
