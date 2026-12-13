// src/instrumentation-client.ts
// Runs before the app becomes interactive. Only starts crash reporting, which
// is two listeners until the browser is idle (see src/lib/error-reporting.ts).
import { startErrorReporting } from "@/lib/error-reporting";

try {
  startErrorReporting();
} catch {
  // Crash reporting must never stop the app from starting.
}
