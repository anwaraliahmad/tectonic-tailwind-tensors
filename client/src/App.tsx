import { Canvas } from "@react-three/fiber";
import { Suspense, useState, useEffect } from "react";
import { OrbitControls, Environment, PerspectiveCamera } from "@react-three/drei";
import "@fontsource/inter";
import { Scene } from "./components/Scene";
import { EarthquakeSelector } from "./components/EarthquakeSelector";
import { InfoPanel } from "./components/InfoPanel";
import { LoadingScreen } from "./components/LoadingScreen";
import type { Earthquake, EarthquakeDetail } from "@shared/types";

function App() {
  const [earthquakes, setEarthquakes] = useState<Earthquake[]>([]);
  const [selectedEarthquake, setSelectedEarthquake] = useState<Earthquake | null>(null);
  const [earthquakeDetail, setEarthquakeDetail] = useState<EarthquakeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);

  // Fetch recent earthquakes on mount
  useEffect(() => {
    fetchEarthquakes();
  }, []);

  const fetchEarthquakes = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/earthquakes/recent?minmag=5.5&limit=20");
      const data = await response.json();
      
      const parsedEarthquakes: Earthquake[] = data.earthquakes.map((eq: any) => ({
        id: eq.id,
        magnitude: eq.properties.mag,
        place: eq.properties.place,
        time: eq.properties.time,
        longitude: eq.geometry.coordinates[0],
        latitude: eq.geometry.coordinates[1],
        depth: eq.geometry.coordinates[2],
        url: eq.properties.url,
        type: eq.properties.type,
      }));
      
      setEarthquakes(parsedEarthquakes);
      
      // Auto-select the most recent earthquake
      if (parsedEarthquakes.length > 0) {
        selectEarthquake(parsedEarthquakes[0]);
      }
      
      setLoading(false);
    } catch (error) {
      console.error("Error fetching earthquakes:", error);
      setLoading(false);
    }
  };

  const selectEarthquake = async (earthquake: Earthquake) => {
    setSelectedEarthquake(earthquake);
    setDetailLoading(true);
    
    try {
      const response = await fetch(`/api/earthquakes/${earthquake.id}`);
      const data: EarthquakeDetail = await response.json();
      setEarthquakeDetail(data);
      setDetailLoading(false);
    } catch (error) {
      console.error("Error fetching earthquake details:", error);
      setDetailLoading(false);
    }
  };

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <div className="w-screen h-screen relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-800">
      {/* 3D Canvas */}
      <Canvas
        shadows
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        }}
      >
        <PerspectiveCamera makeDefault position={[0, 50, 100]} fov={60} />
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          minDistance={20}
          maxDistance={300}
          maxPolarAngle={Math.PI / 2}
        />
        
        <Suspense fallback={null}>
          <Scene
            earthquake={selectedEarthquake}
            earthquakeDetail={earthquakeDetail}
            detailLoading={detailLoading}
          />
        </Suspense>
        
        <Environment preset="night" />
      </Canvas>

      {/* UI Overlays */}
      <EarthquakeSelector
        earthquakes={earthquakes}
        selectedEarthquake={selectedEarthquake}
        onSelect={selectEarthquake}
      />
      
      {selectedEarthquake && (
        <InfoPanel
          earthquake={selectedEarthquake}
          earthquakeDetail={earthquakeDetail}
          loading={detailLoading}
        />
      )}
    </div>
  );
}

export default App;
