import type { ComponentId } from "../data/components";
import { connectionValidator } from "./connectionValidator";
import { layoutEngine } from "./layoutEngine";

export const NODE_WIDTH = 170;
export const NODE_HEIGHT = 92;

export type GraphNode = {
  id: string;
  componentId: ComponentId;
  x: number;
  y: number;
};

export type GraphEdge = {
  id: string;
  from: string;
  to: string;
};

export type GraphModel = {
  nodes: GraphNode[];
  edges: GraphEdge[];
};

export function createGraph(initial?: Partial<GraphModel>): GraphModel {
  return {
    nodes: initial?.nodes ? [...initial.nodes] : [],
    edges: initial?.edges ? [...initial.edges] : [],
  };
}

export function createStarterGraph(): GraphModel {
  const graph = createGraph();

  const client = addNode(graph, "client", { x: 80, y: 140 });
  const cdn = addNode(client, "cdn", { x: 350, y: 140 });
  const api = addNode(cdn, "api", { x: 620, y: 140 });
  const worker = addNode(api, "worker", { x: 890, y: 140 });
  const database = addNode(worker, "database", { x: 1160, y: 140 });

  return connectNodes(
    connectNodes(connectNodes(connectNodes(database, "n1", "n2"), "n2", "n3"), "n3", "n4"),
    "n4",
    "n5"
  );
}

export function addNode(
  graph: GraphModel,
  componentId: ComponentId,
  position: { x: number; y: number }
): GraphModel {
  const id = nextNodeId(graph.nodes);
  return {
    ...graph,
    nodes: [...graph.nodes, { id, componentId, x: position.x, y: position.y }],
  };
}

export function moveNode(graph: GraphModel, nodeId: string, x: number, y: number): GraphModel {
  return {
    ...graph,
    nodes: graph.nodes.map((node) => (node.id === nodeId ? { ...node, x, y } : node)),
  };
}

export function connectNodes(graph: GraphModel, fromNodeId: string, toNodeId: string): GraphModel {
  const validation = validateNodeConnection(graph, fromNodeId, toNodeId);
  if (!validation.ok) {
    throw new Error(validation.reason ?? "Invalid connection");
  }

  const edgeId = `e${graph.edges.length + 1}`;
  return {
    ...graph,
    edges: [...graph.edges, { id: edgeId, from: fromNodeId, to: toNodeId }],
  };
}

export function validateNodeConnection(
  graph: GraphModel,
  fromNodeId: string,
  toNodeId: string
): { ok: boolean; reason?: string } {
  if (fromNodeId === toNodeId) {
    return { ok: false, reason: "A node cannot connect to itself." };
  }

  const fromNode = graph.nodes.find((node) => node.id === fromNodeId);
  const toNode = graph.nodes.find((node) => node.id === toNodeId);

  if (!fromNode || !toNode) {
    return { ok: false, reason: "One or both nodes do not exist." };
  }

  const duplicate = graph.edges.some((edge) => edge.from === fromNodeId && edge.to === toNodeId);
  if (duplicate) {
    return { ok: false, reason: "Connection already exists." };
  }

  const allowed = connectionValidator({ from: fromNode.componentId, to: toNode.componentId });
  if (!allowed) {
    return {
      ok: false,
      reason: `${fromNode.componentId} cannot connect to ${toNode.componentId}.`,
    };
  }

  return { ok: true };
}

export function autoLayoutGraph(graph: GraphModel): GraphModel {
  const laidOut = layoutEngine(graph.nodes);
  return {
    ...graph,
    nodes: graph.nodes.map((node) => {
      const match = laidOut.find((item) => item.id === node.id);
      return match ? { ...node, x: match.x, y: match.y } : node;
    }),
  };
}

export function getNodeCenter(node: GraphNode): { x: number; y: number } {
  return {
    x: node.x + NODE_WIDTH / 2,
    y: node.y + NODE_HEIGHT / 2,
  };
}

function nextNodeId(nodes: GraphNode[]): string {
  let index = nodes.length + 1;
  while (nodes.some((node) => node.id === `n${index}`)) {
    index += 1;
  }
  return `n${index}`;
}
