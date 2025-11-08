import { motion } from "framer-motion";

const noiseTexture =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E\")";

export function ChatBackdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-night-base via-neutral-800 to-neutral-600" />

      <motion.div
        className="absolute h-[36rem] w-[36rem] rounded-full"
        style={{
          top: "-15%",
          left: "-10%",
          background: "radial-gradient(circle, rgba(239,68,68,0.18), transparent 65%)",
          filter: "blur(50px)"
        }}
        animate={{
          x: ["0%", "20%", "0%"],
          y: ["0%", "12%", "0%"],
          scale: [1, 1.2, 1]
        }}
        transition={{ duration: 28, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="absolute h-[32rem] w-[32rem] rounded-full"
        style={{
          right: "-8%",
          bottom: "-12%",
          background: "radial-gradient(circle, rgba(0,217,255,0.16), transparent 70%)",
          filter: "blur(60px)"
        }}
        animate={{
          x: ["0%", "-15%", "0%"],
          y: ["0%", "-10%", "0%"],
          scale: [1, 1.45, 1],
          opacity: [0.28, 0.58, 0.28]
        }}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="absolute h-[28rem] w-[28rem] rounded-full"
        style={{
          top: "40%",
          left: "45%",
          transform: "translate(-50%, -50%)",
          background: "radial-gradient(circle, rgba(255,95,229,0.12), transparent 65%)",
          filter: "blur(70px)"
        }}
        animate={{
          opacity: [0.3, 0.6, 0.3],
          scale: [0.9, 1.35, 0.9]
        }}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
      />

      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "120px 120px"
        }}
      />

      <div
        className="absolute inset-0 opacity-[0.018]"
        style={{
          backgroundImage: noiseTexture
        }}
      />
    </div>
  );
}
