"use client";

import * as React from "react";
import { memo, useEffect, useRef, useState, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Center, Float, useGLTF } from "@react-three/drei";
import { EnvironmentWrapper } from "./dithering-shader/environment";
import * as THREE from "three";
import { Leva } from "leva";
import { PostProcessing } from "./dithering-shader/post-processing";

// Pre-loading the model to avoid blocking the main thread later
useGLTF.preload("/assets/logo-model-transformed.glb");

/**
 * 3D Logo model component
 */
interface LogoModelProps {
  [key: string]: any;
}

const LogoModel = memo(function LogoModel(
  props: LogoModelProps,
): React.JSX.Element {
  const { scene } = useGLTF("/assets/logo-model-transformed.glb") as any;

  // The model contains several meshes (mesh_0..mesh_6) nested under groups
  // with their own matrix transforms, so render the whole scene graph rather
  // than referencing individual nodes by name. Clone it to avoid mutating the
  // cached materials when applying our roughness override.
  const model = React.useMemo(() => {
    const cloned: THREE.Object3D = scene.clone(true);
    cloned.traverse((obj: any) => {
      if (obj.isMesh && obj.material) {
        obj.material = obj.material.clone();
        obj.material.roughness = 0.5;
      }
    });
    return cloned;
  }, [scene]);

  return <primitive object={model} {...props} dispose={null} />;
});
LogoModel.displayName = "LogoModel";

/**
 * Post-processing effects wrapper component
 * Memoized to prevent unnecessary re-renders
 */
const Effects = memo(({ darkColor }: { darkColor: string }) => (
  <PostProcessing darkColor={darkColor} />
));
Effects.displayName = "Effects";

/**
 * The animated, dithered 3D logo scene.
 *
 * Renders only the `<Canvas>` (and Leva controls); the caller is responsible
 * for providing a positioned/sized wrapper so the same scene can be reused in
 * the home page card and on a standalone full-screen page.
 */
export function LogoScene() {
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const [modelScale, setModelScale] = useState(1.5);

  // Settings
  const intensity = 3;
  const highlight = "#066aff";
  const bgColor = "#0a0a0a";

  // Responsive adjustment handler for model scale
  const handleResize = useCallback(() => {
    setModelScale(1.5);
  }, []);

  // Set up resize handling
  useEffect(() => {
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [handleResize]);

  return (
    <>
      <Leva collapsed />
      <Canvas
        camera={{ position: [0, 0, 240], fov: 55 }}
        dpr={[1, 1.5]}
        performance={{ min: 0.5 }}
        gl={{
          alpha: false,
          antialias: false,
          powerPreference: "high-performance",
          stencil: false,
          depth: true,
        }}
        onCreated={({ gl }) => {
          rendererRef.current = gl;
          gl.setClearColor(new THREE.Color(bgColor));
        }}
        style={{
          width: "100%",
          height: "100%",
        }}
      >
        <group position={[0, 0, 0]}>
          <Float floatIntensity={8} rotationIntensity={0} speed={3}>
            <Center
              scale={modelScale}
              position={[0, 0, 0]}
              rotation={[0, 5.15, 0]}
            >
              <LogoModel />
            </Center>
          </Float>
        </group>
        <OrbitControls enableZoom={true} enablePan={true} />
        <EnvironmentWrapper intensity={intensity} highlight={highlight} />
        <Effects darkColor="#000000" />
      </Canvas>
    </>
  );
}
