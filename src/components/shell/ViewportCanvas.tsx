"use client";

import { useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrthographicCamera, PerspectiveCamera } from "@react-three/drei";
import type { OrthographicCamera as ThreeOrthographicCamera } from "three";
import { WORKSHOP_TOKENS } from "@/config/design-harness.config";
import { BlueprintGrid } from "./BlueprintGrid";
import { OptionalPhysics } from "./OptionalPhysics";
import type { CameraPreset, WorldBounds2D } from "./shell.types";

export interface ViewportCanvasProps {
  camera: CameraPreset;
  worldBounds?: WorldBounds2D;
  physics?: boolean;
  children: React.ReactNode;
}

const DEFAULT_WORLD_BOUNDS: WorldBounds2D = {
  xMin: -1.5,
  xMax: 13.5,
  yMin: -75,
  yMax: 105,
};

function OrthographicBoundsController({ bounds }: { bounds: WorldBounds2D }) {
  const camRef = useRef<ThreeOrthographicCamera | null>(null);
  const { size, invalidate } = useThree();

  useEffect(() => {
    const cam = camRef.current;
    if (!cam) return;
    cam.left = bounds.xMin;
    cam.right = bounds.xMax;
    cam.top = bounds.yMax;
    cam.bottom = bounds.yMin;
    cam.near = -100;
    cam.far = 100;
    cam.position.set(0, 0, 10);
    cam.zoom = 1;
    cam.updateProjectionMatrix();
    invalidate();
  }, [bounds.xMax, bounds.xMin, bounds.yMax, bounds.yMin, size.width, size.height, invalidate]);

  return <OrthographicCamera ref={camRef} makeDefault manual />;
}

function FrameTelemetryCounter({
  wrapperRef,
}: {
  wrapperRef: React.RefObject<HTMLDivElement | null>;
}) {
  const frameCountRef = useRef(0);

  useFrame(() => {
    frameCountRef.current += 1;
    if (wrapperRef.current) {
      wrapperRef.current.dataset.frames = String(frameCountRef.current);
    }
  });

  return null;
}

export default function ViewportCanvas({
  camera,
  worldBounds = DEFAULT_WORLD_BOUNDS,
  physics = false,
  children,
}: ViewportCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  return (
    <div
      ref={wrapperRef}
      data-testid="viewport-canvas-wrapper"
      data-frames="0"
      className="relative w-full h-full select-none"
    >
      <Canvas
        dpr={[1, 1.75]}
        frameloop="demand"
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[WORKSHOP_TOKENS.colors.blueprint]} />
        <ambientLight intensity={0.85} />
        <directionalLight position={[8, 14, 12]} intensity={1.1} />

        {camera === "orthographic-2d" ? (
          <OrthographicBoundsController bounds={worldBounds} />
        ) : (
          <PerspectiveCamera makeDefault position={[0, 3, 9]} fov={42} />
        )}

        <BlueprintGrid bounds={worldBounds} />
        <OptionalPhysics physics={physics}>{children}</OptionalPhysics>
        <FrameTelemetryCounter wrapperRef={wrapperRef} />
      </Canvas>
    </div>
  );
}
