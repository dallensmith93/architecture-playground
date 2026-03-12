import type { ComponentId } from "../data/components";

const ALLOWED_CONNECTIONS = new Set<string>([
  "client->cdn",
  "cdn->api",
  "api->database",
]);

export function isConnectionAllowed(from: ComponentId, to: ComponentId): boolean {
  return ALLOWED_CONNECTIONS.has(`${from}->${to}`);
}