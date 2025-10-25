import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { MomentTensor } from "@shared/types";

interface StressAxesProps {
  momentTensor: MomentTensor;
  position: [number, number, number];
}

export function StressAxes({ momentTensor, position }: StressAxesProps) {
  const tAxisRef = useRef<THREE.Group>(null);
  const pAxisRef = useRef<THREE.Group>(null);
  const nAxisRef = useRef<THREE.Group>(null);

  // Calculate axis directions from azimuth and plunge
  const getAxisDirection = (azimuth: number, plunge: number) => {
    const azRad = (azimuth * Math.PI) / 180;
    const plungeRad = (plunge * Math.PI) / 180;
    
    return new THREE.Vector3(
      Math.cos(plungeRad) * Math.sin(azRad),
      -Math.sin(plungeRad),
      Math.cos(plungeRad) * Math.cos(azRad)
    );
  };

  const tAxisDir = getAxisDirection(momentTensor.tAxis.azimuth, momentTensor.tAxis.plunge);
  const pAxisDir = getAxisDirection(momentTensor.pAxis.azimuth, momentTensor.pAxis.plunge);
  const nAxisDir = getAxisDirection(momentTensor.nAxis.azimuth, momentTensor.nAxis.plunge);

  // Animate axes with pulsing effect
  useFrame((state) => {
    const pulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
    
    if (tAxisRef.current) {
      tAxisRef.current.scale.setScalar(pulse);
    }
    if (pAxisRef.current) {
      pAxisRef.current.scale.setScalar(pulse);
    }
  });

  const axisLength = 12;
  const coneSize = 1.5;

  return (
    <group position={position}>
      {/* T-Axis (Tension) - Red */}
      <group ref={tAxisRef}>
        <arrowHelper
          args={[
            tAxisDir,
            new THREE.Vector3(0, 0, 0),
            axisLength,
            0xff3333,
            coneSize,
            coneSize * 0.6
          ]}
        />
        <arrowHelper
          args={[
            tAxisDir.clone().negate(),
            new THREE.Vector3(0, 0, 0),
            axisLength,
            0xff3333,
            coneSize,
            coneSize * 0.6
          ]}
        />
      </group>

      {/* P-Axis (Pressure/Compression) - Blue */}
      <group ref={pAxisRef}>
        <arrowHelper
          args={[
            pAxisDir,
            new THREE.Vector3(0, 0, 0),
            axisLength,
            0x3333ff,
            coneSize,
            coneSize * 0.6
          ]}
        />
        <arrowHelper
          args={[
            pAxisDir.clone().negate(),
            new THREE.Vector3(0, 0, 0),
            axisLength,
            0x3333ff,
            coneSize,
            coneSize * 0.6
          ]}
        />
      </group>

      {/* N-Axis (Null) - Green */}
      <group ref={nAxisRef}>
        <arrowHelper
          args={[
            nAxisDir,
            new THREE.Vector3(0, 0, 0),
            axisLength * 0.8,
            0x33ff33,
            coneSize * 0.8,
            coneSize * 0.5
          ]}
        />
        <arrowHelper
          args={[
            nAxisDir.clone().negate(),
            new THREE.Vector3(0, 0, 0),
            axisLength * 0.8,
            0x33ff33,
            coneSize * 0.8,
            coneSize * 0.5
          ]}
        />
      </group>

      {/* Transparent sphere to show axis context */}
      <mesh>
        <sphereGeometry args={[axisLength * 0.9, 32, 32]} />
        <meshBasicMaterial
          color="#ffffff"
          transparent
          opacity={0.05}
          wireframe
        />
      </mesh>
    </group>
  );
}
