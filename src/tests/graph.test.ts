import { describe, expect, it } from "vitest";
import { addNode, connectNodes, createGraph } from "../engine/graphEngine";

describe("graphEngine", () => {
  it("creates a graph with nodes and edges", () => {
    const withClient = addNode(createGraph(), "client", { x: 10, y: 10 });
    const withCdn = addNode(withClient, "cdn", { x: 220, y: 10 });
    const graph = connectNodes(withCdn, "n1", "n2");

    expect(graph.nodes).toHaveLength(2);
    expect(graph.edges).toHaveLength(1);
    expect(graph.edges[0]).toMatchObject({ from: "n1", to: "n2" });
  });

  it("allows valid connections (Client -> CDN)", () => {
    const graph = addNode(addNode(createGraph(), "client", { x: 0, y: 0 }), "cdn", { x: 200, y: 0 });
    const connected = connectNodes(graph, "n1", "n2");

    expect(connected.edges).toHaveLength(1);
  });

  it("rejects invalid connections (Queue -> CDN)", () => {
    const graph = addNode(addNode(createGraph(), "queue", { x: 0, y: 0 }), "cdn", { x: 200, y: 0 });

    expect(() => connectNodes(graph, "n1", "n2")).toThrow("queue cannot connect to cdn.");
  });
});
