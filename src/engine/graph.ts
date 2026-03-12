import type { ComponentId } from "../data/components";
import { isConnectionAllowed } from "./validator";

export type GraphNode = {
  id: string;
  componentId: ComponentId;
  x: number;
  y: number;
};

export type GraphConnection = {
  id: string;
  from: string;
  to: string;
};

export type GraphState = {
  nodes: GraphNode[];
  connections: GraphConnection[];
};

export function createGraph(): GraphState {
  return {
    nodes: [],
    connections: [],
  };
}

export function addNode(
  graph: GraphState,
  componentId: ComponentId,
  position: { x: number; y: number }
): GraphState {
  const nodeId = `n${graph.nodes.length + 1}`;
  return {
    ...graph,
    nodes: [...graph.nodes, { id: nodeId, componentId, x: position.x, y: position.y }],
  };
}

export function moveNode(graph: GraphState, nodeId: string, x: number, y: number): GraphState {
  return {
    ...graph,
    nodes: graph.nodes.map((node) => (node.id === nodeId ? { ...node, x, y } : node)),
  };
}

export function connectNodes(graph: GraphState, fromNodeId: string, toNodeId: string): GraphState {
  if (fromNodeId === toNodeId) {
    throw new Error("A node cannot connect to itself.");
  }

  const fromNode = graph.nodes.find((node) => node.id === fromNodeId);
  const toNode = graph.nodes.find((node) => node.id === toNodeId);

  if (!fromNode || !toNode) {
    throw new Error("One or both nodes do not exist.");
  }

  const duplicate = graph.connections.some(
    (connection) => connection.from === fromNodeId && connection.to === toNodeId
  );

  if (duplicate) {
    throw new Error("Connection already exists.");
  }

  if (!isConnectionAllowed(fromNode.componentId, toNode.componentId)) {
    throw new Error(`${fromNode.componentId} -> ${toNode.componentId} is not allowed.`);
  }

  const connectionId = `c${graph.connections.length + 1}`;
  return {
    ...graph,
    connections: [...graph.connections, { id: connectionId, from: fromNodeId, to: toNodeId }],
  };
}