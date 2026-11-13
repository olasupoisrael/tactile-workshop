"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Mesh } from "three";
import { WORKSHOP_TOKENS } from "@/config/design-harness.config";
import { DeckSection } from "./DeckSection";
import { DeconstructorShell } from "./DeconstructorShell";

function RotatingFlywheelScene() {
  const meshRef = useRef<Mesh | null>(null);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.6;
      meshRef.current.rotation.x += delta * 0.3;
    }
  });

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <torusKnotGeometry args={[1.4, 0.35, 96, 24]} />
      <meshStandardMaterial
        color={WORKSHOP_TOKENS.colors.brass}
        roughness={0.35}
        metalness={0.65}
      />
    </mesh>
  );
}

/**
 * Subject-agnostic verification fixture proving <DeconstructorShell /> can
 * host a 3D Physics module with zero imports from src/components/modules/**.
 */
export function ShellFixtureDemo() {
  return (
    <DeconstructorShell
      subject="physics"
      title="Roadside Mechanic Garage — Flywheel Torque Fixture"
      curriculumRef="SS2 Physics — Rotational Dynamics (WAEC / NERDC)"
      currencySymbol="N·m"
      siteBadge="Shell Decoupling Fixture"
      camera="perspective-3d"
      physics={false}
      scene={<RotatingFlywheelScene />}
      overlay={
        <div
          data-testid="fixture-overlay"
          className="m-4 p-2.5 bg-cast-iron/90 text-paper border border-brass/60 rounded-panel font-mono text-xs max-w-md"
        >
          SHELL DECOUPLING VERIFIED: Hosting 3D Perspective Physics Scene inside
          DeconstructorShell with zero imports from mathematics modules.
        </div>
      }
      deck={
        <DeckSection
          code="FIX-01"
          title="Multi-Subject Shell Probe"
          badge="DECOUPLED"
          badgeTone="patina"
          testId="fixture-deck-section"
        >
          <p className="font-mono text-xs text-cast-iron leading-relaxed">
            This fixture mounts a 3D perspective scene into{" "}
            <code>&lt;DeconstructorShell /&gt;</code> with{" "}
            <code>subject=&quot;physics&quot;</code> to confirm architectural
            decoupling.
          </p>
        </DeckSection>
      }
    />
  );
}
