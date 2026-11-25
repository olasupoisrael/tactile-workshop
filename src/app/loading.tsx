// src/app/loading.tsx
// Instant daylight route-loading shell so tapping any route on mobile
// responds in 0ms even on slow connections before prefetch finishes.
export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="min-h-screen bg-canvas text-ink px-3 sm:px-6 py-6 flex flex-col items-center"
    >
      <div className="w-full max-w-3xl flex flex-col gap-4">
        <div className="h-12 rounded-2xl border-2 border-line bg-surface" />
        <div className="h-44 rounded-2xl border-2 border-line bg-surface" />
        <div className="h-64 rounded-2xl border-2 border-line bg-surface" />
      </div>
    </div>
  );
}
