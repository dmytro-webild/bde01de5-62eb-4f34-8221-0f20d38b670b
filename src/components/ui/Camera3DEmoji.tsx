"use client";

import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "motion/react";

function Camera3DScene({ isHovered, isClicked }: { isHovered: boolean; isClicked: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const flashRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();

    // Mouse tilt tracking
    const targetX = state.pointer.y * 0.45;
    const targetY = state.pointer.x * 0.65;

    // Gentle float rot
    const idleY = Math.sin(t * 1.8) * 0.18;
    const idleX = Math.cos(t * 1.4) * 0.1;

    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX + idleX, 0.12);
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY + idleY, 0.12);

    const targetScale = isHovered ? 1.12 : 1.0;
    groupRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);

    if (flashRef.current) {
      flashRef.current.intensity = THREE.MathUtils.lerp(flashRef.current.intensity, isClicked ? 20 : isHovered ? 4 : 0.5, 0.2);
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.05, 0]}>
      {/* Ambient & Key Lighting for Camera */}
      <ambientLight intensity={1.2} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#ffffff" />
      <directionalLight position={[-3, -2, -2]} intensity={0.8} color="#d4c8ff" />
      <pointLight ref={flashRef} position={[-0.4, 0.3, 0.5]} color="#f4f0ff" distance={3} />

      {/* Main Body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.35, 0.85, 0.48]} />
        <meshStandardMaterial color="#18181b" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Textured Front Grip */}
      <mesh position={[0, -0.04, 0.01]}>
        <boxGeometry args={[1.33, 0.68, 0.49]} />
        <meshStandardMaterial color="#27272a" roughness={0.8} metalness={0.2} />
      </mesh>

      {/* Metallic Top Plate */}
      <mesh position={[0, 0.41, 0]}>
        <boxGeometry args={[1.37, 0.14, 0.5]} />
        <meshStandardMaterial color="#e4e4e7" roughness={0.2} metalness={0.9} />
      </mesh>

      {/* Viewfinder Prism Box */}
      <mesh position={[0, 0.52, 0]}>
        <boxGeometry args={[0.42, 0.14, 0.42]} />
        <meshStandardMaterial color="#3f3f46" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Shutter Button */}
      <mesh position={[-0.42, 0.51, 0]}>
        <cylinderGeometry args={[0.075, 0.075, 0.09, 16]} />
        <meshStandardMaterial color="#f4f4f5" roughness={0.15} metalness={0.95} />
      </mesh>

      {/* Mode Dial */}
      <mesh position={[0.42, 0.51, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.08, 16]} />
        <meshStandardMaterial color="#71717a" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Main Lens Barrel */}
      <mesh position={[0, -0.02, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.4, 0.4, 0.32, 32]} />
        <meshStandardMaterial color="#09090b" roughness={0.25} metalness={0.85} />
      </mesh>

      {/* Silver Lens Ring */}
      <mesh position={[0, -0.02, 0.49]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.39, 0.025, 16, 32]} />
        <meshStandardMaterial color="#f4f4f5" roughness={0.1} metalness={0.95} />
      </mesh>

      {/* Front Optical Glass Lens Element */}
      <mesh position={[0, -0.02, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.33, 0.33, 0.03, 32]} />
        <meshPhysicalMaterial
          color="#6d28d9"
          roughness={0.05}
          metalness={0.15}
          transmission={0.75}
          thickness={0.4}
          clearcoat={1}
          clearcoatRoughness={0.05}
        />
      </mesh>

      {/* Lens Aperture Violet Glint */}
      <mesh position={[0, -0.02, 0.51]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.16, 0.3, 32]} />
        <meshBasicMaterial color="#d4c8ff" transparent opacity={0.65} />
      </mesh>

      {/* Red Camera Accent Emblem */}
      <mesh position={[0.46, 0.22, 0.25]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.065, 0.065, 0.02, 16]} />
        <meshBasicMaterial color="#ef4444" />
      </mesh>

      {/* Viewfinder Glass / Flash Window */}
      <mesh position={[-0.38, 0.26, 0.25]}>
        <boxGeometry args={[0.18, 0.11, 0.02]} />
        <meshBasicMaterial color={isClicked ? "#ffffff" : isHovered ? "#d4c8ff" : "#a69bbd"} />
      </mesh>
    </group>
  );
}

export type Camera3DEmojiProps = {
  className?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
};

export default function Camera3DEmoji({ className = "", size = "md", label }: Camera3DEmojiProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);

  const dim = size === "sm" ? "w-8 h-8" : size === "lg" ? "w-14 h-14" : "w-10 h-10";

  const triggerFlash = () => {
    setIsClicked(true);
    setTimeout(() => setIsClicked(false), 300);
  };

  return (
    <motion.div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={triggerFlash}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      className={`relative inline-flex items-center gap-1.5 cursor-pointer select-none group ${className}`}
      title="Interactive 3D Camera"
    >
      {/* Glowing Backdrop Aura */}
      <div
        className={`absolute inset-0 rounded-full bg-gradient-to-r from-purple-600/30 via-[var(--accent)]/20 to-indigo-500/30 blur-md transition-opacity duration-300 ${
          isHovered ? "opacity-100 scale-125" : "opacity-40"
        }`}
      />

      {/* Shutter Flash Light Ring Overlay */}
      {isClicked && (
        <motion.div
          initial={{ scale: 0.5, opacity: 1 }}
          animate={{ scale: 2.5, opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0 pointer-events-none z-30 rounded-full bg-[var(--accent)]/80 blur-xs"
        />
      )}

      {/* 3D Canvas Box */}
      <div className={`relative ${dim} z-10 flex items-center justify-center overflow-hidden rounded-lg bg-[var(--card)]/70 backdrop-blur-xs border border-[var(--border)] shadow-md shadow-black/50`}>
        <Canvas
          camera={{ position: [0, 0, 3.2], fov: 40 }}
          gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
          style={{ width: "100%", height: "100%", pointerEvents: "none" }}
        >
          <Camera3DScene isHovered={isHovered} isClicked={isClicked} />
        </Canvas>

        {/* Floating 3D Emoji Overlay Accent */}
        <span
          className={`absolute bottom-0 right-0 text-[10px] leading-none transition-transform duration-300 ${
            isHovered ? "scale-125 rotate-12" : "scale-100"
          }`}
          style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.8))" }}
          aria-hidden="true"
        >
          📷
        </span>
      </div>

      {/* Optional Badge Label */}
      {label && (
        <span className="font-label text-[10px] font-bold tracking-widest uppercase px-1.5 py-0.5 rounded-md bg-[var(--card)] text-[var(--accent)] border border-[var(--border)] group-hover:border-[var(--accent)]/40 group-hover:bg-[var(--accent)]/15 transition-all duration-300">
          {label}
        </span>
      )}
    </motion.div>
  );
}
