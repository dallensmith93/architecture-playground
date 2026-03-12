import { describe, expect, it } from "vitest";
import { addNode, connectNodes, createGraph } from "../engine/graph";

describe("graph connections", () => {
  it("allows Client -> CDN", () => {
    const withClient = addNode(createGraph(), "client", { x: 0, y: 0 });
    const withCdn = addNode(withClient, "cdn", { x: 220, y: 0 });

    const graph = connectNodes(withCdn, "n1", "n2");

    expect(graph.connections).toHaveLength(1);
  });

  it("allows CDN -> API", () => {
    const withCdn = addNode(createGraph(), "cdn", { x: 0, y: 0 });
    const withApi = addNode(withCdn, "api", { x: 220, y: 0 });

    const graph = connectNodes(withApi, "n1", "n2");

    expect(graph.connections).toHaveLength(1);
  });

  it("allows API -> Database", () => {
    const withApi = addNode(createGraph(), "api", { x: 0, y: 0 });
    const withDb = addNode(withApi, "database", { x: 220, y: 0 });

    const graph = connectNodes(withDb, "n1", "n2");

    expect(graph.connections).toHaveLength(1);
  });

  it("rejects non-whitelisted connections", () => {
    const withQueue = addNode(createGraph(), "queue", { x: 0, y: 0 });
    const withCdn = addNode(withQueue, "cdn", { x: 220, y: 0 });

    expect(() => connectNodes(withCdn, "n1", "n2")).toThrow("queue -> cdn is not allowed.");
  });
});