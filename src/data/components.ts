export type ComponentId =
  | "client"
  | "cdn"
  | "api"
  | "cache"
  | "worker"
  | "queue"
  | "database"
  | "auth";

export type InfraComponent = {
  id: ComponentId;
  name: string;
  icon: string;
};

export const components: InfraComponent[] = [
  { id: "client", name: "Client", icon: "CL" },
  { id: "cdn", name: "CDN", icon: "CD" },
  { id: "api", name: "API", icon: "AP" },
  { id: "cache", name: "Cache", icon: "CA" },
  { id: "worker", name: "Worker", icon: "WK" },
  { id: "queue", name: "Queue", icon: "QU" },
  { id: "database", name: "Database", icon: "DB" },
  { id: "auth", name: "Auth", icon: "AU" },
];

export const componentsById = Object.fromEntries(
  components.map((component) => [component.id, component])
) as Record<ComponentId, InfraComponent>;