import { useMemo } from "react";
import * as THREE from "three";

interface SubsurfaceViewProps {
  depth: number;
  position: [number, number, number];
}

export function SubsurfaceView({ depth, position }: SubsurfaceViewProps) {
  // Create layered earth materials representing geological strata
  const layers = useMemo(() => {
    const earthLayers = [
      { name: "Soil/Sediment", color: "#8B7355", depth: 0, thickness: Math.min(2, depth * 0.05) },
      { name: "Upper Crust", color: "#A0826D", depth: 2, thickness: Math.min(10, depth * 0.15) },
      { name: "Middle Crust", color: "#8B6F47", depth: 12, thickness: Math.min(20, depth * 0.35) },
      { name: "Lower Crust", color: "#6B5D46", depth: 32, thickness: Math.max(0, depth - 32) },
    ];

    return earthLayers.filter(layer => layer.depth < depth);
  }, [depth]);

  return (
    <group position={position}>
      {/* Render geological layers as a cross-section */}
      {layers.map((layer, index) => {
        const yPosition = -(layer.depth + layer.thickness / 2);
        const layerHeight = layer.thickness;

        if (layerHeight <= 0) return null;

        return (
          <group key={index}>
            {/* Main layer box */}
            <mesh position={[0, yPosition, 0]} receiveShadow castShadow>
              <boxGeometry args={[100, layerHeight, 100]} />
              <meshStandardMaterial
                color={layer.color}
                roughness={0.9}
                metalness={0.1}
                transparent
                opacity={0.7}
              />
            </mesh>

            {/* Layer boundary line */}
            <mesh position={[0, -(layer.depth), 0]}>
              <planeGeometry args={[100, 100]} />
              <meshBasicMaterial
                color="#444444"
                transparent
                opacity={0.2}
                side={THREE.DoubleSide}
                wireframe
              />
            </mesh>
          </group>
        );
      })}

      {/* Vertical grid lines for depth reference */}
      <gridHelper
        args={[100, 20, "#333333", "#222222"]}
        position={[0, -depth - 2, 0]}
        rotation={[0, 0, 0]}
      />
      
      {/* Depth scale markers */}
      {[10, 20, 30, 40, 50].filter(d => d <= depth).map((d) => (
        <mesh key={d} position={[52, -d, 0]}>
          <boxGeometry args={[4, 0.5, 0.5]} />
          <meshBasicMaterial color="#666666" />
        </mesh>
      ))}
    </group>
  );
}
