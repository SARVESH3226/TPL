"use client";

import React from "react";

export const LaserBeams: React.FC = () => {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-0">
      {/* Blue Stadium Spotlight Beam - Left */}
      <div 
        className="absolute top-0 left-[-5%] w-[300px] h-[120vh] origin-top opacity-30 mix-blend-screen"
        style={{
          background: "linear-gradient(105deg, rgba(0, 82, 255, 0.4) 0%, rgba(0, 82, 255, 0.05) 50%, rgba(0, 0, 0, 0) 100%)",
          clipPath: "polygon(45% 0, 55% 0, 100% 100%, 0 100%)",
          animation: "stadiumSweep 12s ease-in-out infinite alternate",
        }}
      />

      {/* Gold Stadium Spotlight Beam - Right */}
      <div 
        className="absolute top-0 right-[-5%] w-[300px] h-[120vh] origin-top opacity-35 mix-blend-screen"
        style={{
          background: "linear-gradient(-105deg, rgba(212, 175, 55, 0.4) 0%, rgba(212, 175, 55, 0.05) 50%, rgba(0, 0, 0, 0) 100%)",
          clipPath: "polygon(45% 0, 55% 0, 100% 100%, 0 100%)",
          animation: "stadiumSweep 15s ease-in-out infinite alternate-reverse",
        }}
      />

      {/* Moving Horizon Glow Laser */}
      <div 
        className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyber-cyan to-transparent opacity-40 blur-[1px]"
        style={{
          animation: "pulseGlow 3s ease-in-out infinite",
        }}
      />
      <div 
        className="absolute bottom-0 left-0 w-full h-[100px] bg-gradient-to-t from-cyber-blue/5 to-transparent pointer-events-none"
      />
    </div>
  );
};
