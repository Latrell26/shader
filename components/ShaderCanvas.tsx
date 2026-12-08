"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { fragmentShader, vertexShader } from "@/lib/aurora-shader";

const STATIC_TIME = 3.0;

interface AuroraPlaneProps {
  reducedMotion: boolean;
}

function AuroraPlane({ reducedMotion }: AuroraPlaneProps) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const { size, viewport, invalidate } = useThree();

  const uniforms = useMemo(
    () => ({
      u_time: { value: STATIC_TIME },
      u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
      u_resolution: { value: new THREE.Vector2(1, 1) },
    }),
    [],
  );

  useEffect(() => {
    const material = materialRef.current;
    if (!material) return;

    material.uniforms.u_resolution.value.set(
      size.width * viewport.dpr,
      size.height * viewport.dpr,
    );

    if (reducedMotion) {
      material.uniforms.u_time.value = STATIC_TIME;
      material.uniforms.u_mouse.value.set(0.5, 0.5);
      invalidate();
    }
  }, [size.width, size.height, viewport.dpr, reducedMotion, invalidate]);

  useFrame((state, delta) => {
    if (reducedMotion) return;

    const material = materialRef.current;
    if (!material) return;

    material.uniforms.u_time.value += Math.min(delta, 0.1);

    const targetX = (state.pointer.x + 1) * 0.5;
    const targetY = (state.pointer.y + 1) * 0.5;
    const mouse = material.uniforms.u_mouse.value as THREE.Vector2;
    const lerpFactor = 1 - Math.exp(-4 * Math.min(delta, 0.1));
    mouse.x += (targetX - mouse.x) * lerpFactor;
    mouse.y += (targetY - mouse.y) * lerpFactor;
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}

export default function ShaderCanvas() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(mediaQuery.matches);
    updateMotion();

    mediaQuery.addEventListener("change", updateMotion);
    return () => mediaQuery.removeEventListener("change", updateMotion);
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      setIsHidden(document.visibilityState === "hidden");
    };
    handleVisibility();

    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const frameloop = reducedMotion
    ? "demand"
    : isHidden
      ? "never"
      : "always";

  return (
    <div className="fixed inset-0 z-0 bg-[#050b1a]" aria-hidden="true">
      <Canvas
        dpr={[1, 2]}
        frameloop={frameloop}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <AuroraPlane reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
