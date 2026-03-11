export type ComponentType =
  | "frontend"
  | "network"
  | "backend"
  | "compute"
  | "messaging"
  | "security"
  | "database"
  | "edge";

export type ComponentId =
  | "client"
  | "cdn"
  | "api"
  | "cache"
  | "worker"
  | "queue"
  | "auth"
  | "database"
  | "edge";

export type ComponentDefinition = {
  id: ComponentId;
  name: string;
  icon: string;
  type: ComponentType;
  typeColor: string;
  allowedConnections: ComponentId[];
};

export const components: ComponentDefinition[] = [
  {
    id: "client",
    name: "Client",
    icon: "???",
    type: "frontend",
    typeColor: "#2563eb",
    allowedConnections: ["cdn", "auth", "edge"],
  },
  {
    id: "cdn",
    name: "CDN",
    icon: "??",
    type: "network",
    typeColor: "#0d9488",
    allowedConnections: ["api", "cache", "edge"],
  },
  {
    id: "api",
    name: "API",
    icon: "??",
    type: "backend",
    typeColor: "#7c3aed",
    allowedConnections: ["worker", "database", "cache", "queue", "auth"],
  },
  {
    id: "cache",
    name: "Cache",
    icon: "?",
    type: "database",
    typeColor: "#ea580c",
    allowedConnections: ["api", "worker"],
  },
  {
    id: "worker",
    name: "Worker",
    icon: "??",
    type: "compute",
    typeColor: "#4f46e5",
    allowedConnections: ["database", "queue", "api"],
  },
  {
    id: "queue",
    name: "Queue",
    icon: "??",
    type: "messaging",
    typeColor: "#0891b2",
    allowedConnections: ["worker", "api"],
  },
  {
    id: "auth",
    name: "Auth",
    icon: "??",
    type: "security",
    typeColor: "#dc2626",
    allowedConnections: ["api", "database"],
  },
  {
    id: "database",
    name: "Database",
    icon: "???",
    type: "database",
    typeColor: "#059669",
    allowedConnections: ["worker", "api"],
  },
  {
    id: "edge",
    name: "Edge",
    icon: "??",
    type: "edge",
    typeColor: "#4338ca",
    allowedConnections: ["api", "cache", "worker"],
  },
];

export const componentById = Object.fromEntries(
  components.map((component) => [component.id, component])
) as Record<ComponentId, ComponentDefinition>;

export function getComponentById(id: string): ComponentDefinition | undefined {
  return componentById[id as ComponentId];
}
