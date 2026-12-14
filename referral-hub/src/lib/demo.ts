// The public demo runs against a read-only API with fictional patients.
// Set NEXT_PUBLIC_DEMO_MODE=true at build time to turn on demo behaviour.
export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
