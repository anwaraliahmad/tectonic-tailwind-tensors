import { useState } from "react";
import { motion } from "framer-motion";
import type { Earthquake, EarthquakeDetail } from "@shared/types";
import { getFaultType, getTectonicContext } from "@shared/types";
import { MapPin, Layers, TrendingUp, Activity, Compass, X } from "lucide-react";

interface InfoPanelProps {
  earthquake: Earthquake;
  earthquakeDetail: EarthquakeDetail | null;
  loading: boolean;
}

export function InfoPanel({ earthquake, earthquakeDetail, loading }: InfoPanelProps) {
  const [isVisible, setIsVisible] = useState(true);
  const hasMomentTensor = earthquakeDetail?.momentTensor !== null;
  const faultType = hasMomentTensor && earthquakeDetail?.momentTensor
    ? getFaultType(earthquakeDetail.momentTensor)
    : "Unknown";
  const tectonicContext = getTectonicContext(earthquake.latitude, earthquake.longitude);

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="absolute top-4 right-4 md:top-6 md:right-6 z-10 p-3 backdrop-blur-xl bg-slate-900/70 border border-slate-700/50 rounded-xl shadow-2xl hover:bg-slate-800/70 transition-colors"
      >
        <Activity className="w-5 h-5 text-blue-400" />
      </button>
    );
  }

  return (
    <div className="absolute top-4 right-4 md:top-6 md:right-6 z-10 w-[calc(100vw-2rem)] sm:w-96 max-h-[80vh] overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="backdrop-blur-xl bg-slate-900/70 border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 md:p-5 bg-gradient-to-br from-blue-600/20 to-purple-600/20 border-b border-slate-700/30">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/30 rounded-lg">
                <Activity className="w-5 h-5 md:w-6 md:h-6 text-blue-300" />
              </div>
              <h2 className="text-lg md:text-xl font-bold text-white">
                Earthquake Details
              </h2>
            </div>
            <button
              onClick={() => setIsVisible(false)}
              className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors md:hidden"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl md:text-4xl font-bold text-white">
              M{earthquake.magnitude.toFixed(1)}
            </span>
            <span className="text-sm text-slate-300">
              {earthquake.depth.toFixed(1)} km depth
            </span>
          </div>
        </div>

        {/* Location */}
        <div className="p-4 md:p-5 border-b border-slate-700/30">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-slate-400 mt-1" />
            <div>
              <p className="text-sm font-medium text-white mb-1">Location</p>
              <p className="text-sm text-slate-300 mb-2">{earthquake.place}</p>
              <div className="flex gap-4 text-xs text-slate-400">
                <span>{earthquake.latitude.toFixed(3)}°N</span>
                <span>{earthquake.longitude.toFixed(3)}°E</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tectonic Context */}
        <div className="p-4 md:p-5 border-b border-slate-700/30">
          <div className="flex items-start gap-3">
            <Layers className="w-5 h-5 text-slate-400 mt-1" />
            <div>
              <p className="text-sm font-medium text-white mb-1">
                Tectonic Setting
              </p>
              <p className="text-sm text-slate-300">{tectonicContext}</p>
            </div>
          </div>
        </div>

        {/* Fault Mechanism */}
        {loading ? (
          <div className="p-4 md:p-5 border-b border-slate-700/30">
            <div className="animate-pulse">
              <div className="h-4 bg-slate-700 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-slate-700 rounded w-1/2"></div>
            </div>
          </div>
        ) : hasMomentTensor && earthquakeDetail?.momentTensor ? (
          <>
            <div className="p-4 md:p-5 border-b border-slate-700/30">
              <div className="flex items-start gap-3">
                <TrendingUp className="w-5 h-5 text-slate-400 mt-1" />
                <div>
                  <p className="text-sm font-medium text-white mb-1">
                    Fault Type
                  </p>
                  <p className="text-sm text-blue-300 font-semibold">
                    {faultType}
                  </p>
                </div>
              </div>
            </div>

            {/* Focal Mechanism Data */}
            <div className="p-4 md:p-5 border-b border-slate-700/30">
              <div className="flex items-start gap-3 mb-3">
                <Compass className="w-5 h-5 text-slate-400 mt-1" />
                <p className="text-sm font-medium text-white">
                  Focal Mechanism
                </p>
              </div>
              
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-red-500/20 p-2 rounded">
                    <p className="text-red-300 font-semibold mb-1">T-Axis</p>
                    <p className="text-slate-300">
                      Az: {earthquakeDetail.momentTensor.tAxis.azimuth.toFixed(0)}°
                    </p>
                    <p className="text-slate-300">
                      Pl: {earthquakeDetail.momentTensor.tAxis.plunge.toFixed(0)}°
                    </p>
                  </div>
                  
                  <div className="bg-blue-500/20 p-2 rounded">
                    <p className="text-blue-300 font-semibold mb-1">P-Axis</p>
                    <p className="text-slate-300">
                      Az: {earthquakeDetail.momentTensor.pAxis.azimuth.toFixed(0)}°
                    </p>
                    <p className="text-slate-300">
                      Pl: {earthquakeDetail.momentTensor.pAxis.plunge.toFixed(0)}°
                    </p>
                  </div>
                  
                  <div className="bg-green-500/20 p-2 rounded">
                    <p className="text-green-300 font-semibold mb-1">N-Axis</p>
                    <p className="text-slate-300">
                      Az: {earthquakeDetail.momentTensor.nAxis.azimuth.toFixed(0)}°
                    </p>
                    <p className="text-slate-300">
                      Pl: {earthquakeDetail.momentTensor.nAxis.plunge.toFixed(0)}°
                    </p>
                  </div>
                </div>

                <div className="bg-slate-800/50 p-3 rounded">
                  <p className="text-slate-400 font-semibold mb-2">Nodal Plane 1</p>
                  <div className="grid grid-cols-3 gap-2 text-slate-300">
                    <div>
                      <span className="text-slate-500">Strike:</span>{" "}
                      {earthquakeDetail.momentTensor.nodalPlane1.strike.toFixed(0)}°
                    </div>
                    <div>
                      <span className="text-slate-500">Dip:</span>{" "}
                      {earthquakeDetail.momentTensor.nodalPlane1.dip.toFixed(0)}°
                    </div>
                    <div>
                      <span className="text-slate-500">Rake:</span>{" "}
                      {earthquakeDetail.momentTensor.nodalPlane1.rake.toFixed(0)}°
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Legend */}
            <div className="p-4 md:p-5 bg-slate-800/30">
              <p className="text-xs font-semibold text-slate-400 mb-2">Legend</p>
              <div className="space-y-1 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-400 rounded"></div>
                  <span>T-Axis: Maximum tension</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-400 rounded"></div>
                  <span>P-Axis: Maximum compression</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-400 rounded"></div>
                  <span>N-Axis: Null axis</span>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="p-4 md:p-5 bg-amber-500/10 border-b border-amber-500/20">
            <p className="text-sm text-amber-300">
              Moment tensor data not available for this earthquake.
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
