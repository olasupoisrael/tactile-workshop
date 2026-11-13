"use client";

import dynamic from "next/dynamic";
import type React from "react";

const LazyRapierPhysics = dynamic(
  () =>
    import("@react-three/rapier").then((mod) => {
      const RapierWrapper = ({ children }: { children: React.ReactNode }) => (
        <mod.Physics>{children}</mod.Physics>
      );
      return RapierWrapper;
    }),
  { ssr: false },
);

interface OptionalPhysicsProps {
  physics?: boolean;
  children: React.ReactNode;
}

/**
 * Conditionally wraps the R3F scene in @react-three/rapier <Physics> only when
 * requested by a Physics module. Mathematics modules keep physics={false} so
 * Rapier WASM is never loaded or stepped.
 */
export function OptionalPhysics({
  physics = false,
  children,
}: OptionalPhysicsProps) {
  if (!physics) {
    return <>{children}</>;
  }
  return <LazyRapierPhysics>{children}</LazyRapierPhysics>;
}
