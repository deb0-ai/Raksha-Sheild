import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Shield, Home, ArrowLeft } from "lucide-react";

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#081120] flex items-center justify-center px-6 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 cyber-grid opacity-30" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accent-cyan/3 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 text-center max-w-lg"
      >
        {/* 404 Display */}
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="mb-8"
        >
          <p className="font-heading font-bold text-[140px] leading-none bg-gradient-to-b from-accent-cyan/40 via-accent-cyan/20 to-transparent bg-clip-text text-transparent select-none">
            404
          </p>
        </motion.div>

        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-red-400/20 to-accent-purple/20 border border-red-400/20 flex items-center justify-center mx-auto mb-6">
          <Shield size={28} className="text-red-400" />
        </div>

        <h1 className="font-heading font-bold text-2xl text-white mb-3">
          Access Point Not Found
        </h1>
        <p className="text-slate-400 text-base leading-relaxed mb-8">
          This intelligence route does not exist in the Raksha Shield command network.
          You may have followed an expired link or mistyped the URL.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 glass-panel border border-white/10 hover:border-accent-cyan/30 text-white font-heading font-semibold px-6 py-3 rounded-xl text-sm transition-all"
          >
            <ArrowLeft size={16} />
            Go Back
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(0,240,255,0.2)" }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate("/")}
            className="flex items-center gap-2 bg-gradient-to-r from-accent-cyan to-accent-blue text-[#081120] font-heading font-bold px-6 py-3 rounded-xl text-sm"
          >
            <Home size={16} />
            Home Base
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFoundPage;
