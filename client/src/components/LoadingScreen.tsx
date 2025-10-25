import { motion } from "framer-motion";
import { Activity } from "lucide-react";

export function LoadingScreen() {
  return (
    <div className="w-screen h-screen flex items-center justify-center bg-gradient-to-b from-slate-950 via-slate-900 to-slate-800">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center"
      >
        <motion.div
          animate={{
            rotate: 360,
            scale: [1, 1.1, 1],
          }}
          transition={{
            rotate: { duration: 2, repeat: Infinity, ease: "linear" },
            scale: { duration: 1, repeat: Infinity, ease: "easeInOut" },
          }}
          className="inline-block mb-6"
        >
          <div className="p-6 bg-blue-500/20 rounded-full">
            <Activity className="w-12 h-12 text-blue-400" />
          </div>
        </motion.div>
        
        <h1 className="text-3xl font-bold text-white mb-2">
          Seismic Visualizer
        </h1>
        <p className="text-slate-400 mb-6">
          Loading earthquake data...
        </p>
        
        <div className="flex gap-2 justify-center">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{
                y: [0, -10, 0],
              }}
              transition={{
                duration: 0.6,
                repeat: Infinity,
                delay: i * 0.2,
              }}
              className="w-2 h-2 bg-blue-400 rounded-full"
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
