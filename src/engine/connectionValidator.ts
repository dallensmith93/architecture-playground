import type { ComponentId } from "../data/components";
import { getComponentById } from "../data/components";

export type Connection = {
  from: ComponentId | string;
  to: ComponentId | string;
};

export function isConnectionAllowed(from: string, to: string): boolean {
  const source = getComponentById(from);
  if (!source) return false;
  return source.allowedConnections.includes(to as ComponentId);
}

export function connectionValidator(connection: Connection): boolean {
  if (!connection.from || !connection.to) return false;
  if (connection.from === connection.to) return false;
  return isConnectionAllowed(connection.from, connection.to);
}
