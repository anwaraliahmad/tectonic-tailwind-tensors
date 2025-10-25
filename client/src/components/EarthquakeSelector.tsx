import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Earthquake } from "@shared/types";
import { ChevronDown, ChevronUp, Activity, X } from "lucide-react";

interface EarthquakeSelectorProps {
  earthquakes: Earthquake[];
  selectedEarthquake: Earthquake | null;
  onSelect: (earthquake: Earthquake) => void;
}

export function EarthquakeSelector({
  earthquakes,
  selectedEarthquake,
  onSelect,
}: EarthquakeSelectorProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!isVisible) {
    return (
      <button
        onClick={() => setIsVisible(true)}
        className="absolute top-4 left-4 md:top-6 md:left-6 z-10 p-3 backdrop-blur-xl bg-slate-900/70 border border-slate-700/50 rounded-xl shadow-2xl hover:bg-slate-800/70 transition-colors"
      >
        <Activity className="w-5 h-5 text-red-400" />
      </button>
    );
  }

  return (
    <div className="absolute top-4 left-4 md:top-6 md:left-6 z-10 w-[calc(100vw-2rem)] sm:w-96 max-h-[80vh] overflow-hidden">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="backdrop-blur-xl bg-slate-900/70 border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 md:p-5 flex items-center justify-between border-b border-slate-700/30">
          <div
            className="flex items-center gap-3 flex-1 cursor-pointer"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <div className="p-2 bg-red-500/20 rounded-lg">
              <Activity className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h2 className="text-base md:text-lg font-bold text-white">
                Recent Earthquakes
              </h2>
              <p className="text-xs text-slate-400">
                {earthquakes.length} events • M5.5+
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
            >
              {isExpanded ? (
                <ChevronUp className="w-5 h-5 text-slate-400" />
              ) : (
                <ChevronDown className="w-5 h-5 text-slate-400" />
              )}
            </button>
            <button
              onClick={() => setIsVisible(false)}
              className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors md:hidden"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Selected earthquake preview */}
        {selectedEarthquake && !isExpanded && (
          <div className="px-4 md:px-5 pb-4 md:pb-5 pt-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-2xl font-bold text-white">
                    M{selectedEarthquake.magnitude.toFixed(1)}
                  </span>
                  <span className="text-xs text-slate-400">
                    {selectedEarthquake.depth.toFixed(0)} km deep
                  </span>
                </div>
                <p className="text-sm text-slate-300 line-clamp-2">
                  {selectedEarthquake.place}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {formatDate(selectedEarthquake.time)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Earthquake list */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              className="overflow-hidden"
            >
              <div className="max-h-[60vh] md:max-h-96 overflow-y-auto">
                {earthquakes.map((eq, index) => (
                  <motion.div
                    key={eq.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => {
                      onSelect(eq);
                      setIsExpanded(false);
                    }}
                    className={`p-3 md:p-4 cursor-pointer transition-all border-b border-slate-700/20 last:border-b-0 ${
                      selectedEarthquake?.id === eq.id
                        ? "bg-blue-500/20 hover:bg-blue-500/30"
                        : "hover:bg-slate-800/50"
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-baseline gap-2 mb-1">
                          <span
                            className={`text-lg md:text-xl font-bold ${
                              eq.magnitude >= 7
                                ? "text-red-400"
                                : eq.magnitude >= 6
                                ? "text-orange-400"
                                : "text-yellow-400"
                            }`}
                          >
                            M{eq.magnitude.toFixed(1)}
                          </span>
                          <span className="text-xs text-slate-500">
                            {eq.depth.toFixed(0)} km
                          </span>
                        </div>
                        <p className="text-sm text-slate-300 line-clamp-1 mb-1">
                          {eq.place}
                        </p>
                        <p className="text-xs text-slate-500">
                          {formatDate(eq.time)}
                        </p>
                      </div>
                      {selectedEarthquake?.id === eq.id && (
                        <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
