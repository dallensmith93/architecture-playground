import { useMemo, useRef, useState } from "react";
import { components, componentsById, type ComponentId } from "../data/components";
import { addNode, connectNodes, createGraph, moveNode, type GraphState } from "../engine/graph";
import Connection from "./Connection";
import Node, { NODE_HEIGHT, NODE_WIDTH } from "./Node";
import Toolbar from "./Toolbar";

type DragState = {
  nodeId: string;
  startClientX: number;
  startClientY: number;
  startX: number;
  startY: number;
} | null;

export default function Canvas() {
  const [graph, setGraph] = useState<GraphState>(() => createGraph());
  const [mode, setMode] = useState<"move" | "connect">("move");
  const [zoom, setZoom] = useState(1);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [status, setStatus] = useState("Add a component to start.");

  const canvasRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState>(null);

  const nodeById = useMemo(
    () => Object.fromEntries(graph.nodes.map((node) => [node.id, node])),
    [graph.nodes]
  );

  const toWorldPoint = (clientX: number, clientY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) {
      return { x: 80, y: 80 };
    }

    return {
      x: (clientX - rect.left) / zoom,
      y: (clientY - rect.top) / zoom,
    };
  };

  const addNodeAtCenter = (componentId: string) => {
    const definition = componentsById[componentId as ComponentId];
    if (!definition) {
      return;
    }

    const rect = canvasRef.current?.getBoundingClientRect();
    const x = rect ? rect.width / (2 * zoom) - NODE_WIDTH / 2 : 100;
    const y = rect ? rect.height / (2 * zoom) - NODE_HEIGHT / 2 : 100;

    setGraph((prev) => addNode(prev, definition.id, { x, y }));
    setStatus(`${definition.name} added.`);
  };

  const handleNodePointerDown = (event: React.PointerEvent<HTMLElement>, nodeId: string) => {
    event.preventDefault();
    event.stopPropagation();

    setSelectedNodeId(nodeId);

    if (mode === "connect") {
      if (!connectFromId) {
        setConnectFromId(nodeId);
        setStatus("Select destination node.");
        return;
      }

      if (connectFromId === nodeId) {
        setConnectFromId(null);
        setStatus("Connection cancelled.");
        return;
      }

      setGraph((prev) => {
        try {
          const next = connectNodes(prev, connectFromId, nodeId);
          setStatus("Connection created.");
          return next;
        } catch (error) {
          const message = error instanceof Error ? error.message : "Invalid connection.";
          setStatus(message);
          return prev;
        }
      });

      setConnectFromId(null);
      return;
    }

    const node = nodeById[nodeId];
    if (!node) {
      return;
    }

    dragRef.current = {
      nodeId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: node.x,
      startY: node.y,
    };

    const movePointer = (moveEvent: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) {
        return;
      }

      const dx = (moveEvent.clientX - drag.startClientX) / zoom;
      const dy = (moveEvent.clientY - drag.startClientY) / zoom;

      setGraph((prev) => moveNode(prev, drag.nodeId, drag.startX + dx, drag.startY + dy));
    };

    const clearPointer = () => {
      dragRef.current = null;
      window.removeEventListener("pointermove", movePointer);
      window.removeEventListener("pointerup", clearPointer);
    };

    window.addEventListener("pointermove", movePointer);
    window.addEventListener("pointerup", clearPointer);
  };

  const connections = graph.connections
    .map((connection) => {
      const from = nodeById[connection.from];
      const to = nodeById[connection.to];
      if (!from || !to) {
        return null;
      }

      return {
        id: connection.id,
        x1: from.x + NODE_WIDTH / 2,
        y1: from.y + NODE_HEIGHT / 2,
        x2: to.x + NODE_WIDTH / 2,
        y2: to.y + NODE_HEIGHT / 2,
      };
    })
    .filter((connection): connection is NonNullable<typeof connection> => Boolean(connection));

  return (
    <section className="workspace">
      <Toolbar
        components={components}
        mode={mode}
        zoom={zoom}
        onModeChange={(nextMode) => {
          setMode(nextMode);
          setConnectFromId(null);
          setStatus(nextMode === "connect" ? "Connect mode enabled." : "Move mode enabled.");
        }}
        onZoomIn={() => setZoom((prev) => Math.min(2, prev + 0.1))}
        onZoomOut={() => setZoom((prev) => Math.max(0.5, prev - 0.1))}
        onResetZoom={() => setZoom(1)}
        onPaletteDragStart={(event, componentId) => {
          event.dataTransfer.setData("application/x-component-id", componentId);
          event.dataTransfer.effectAllowed = "copy";
        }}
        onAddNode={addNodeAtCenter}
      />

      <div className="canvas-shell">
        <div className="canvas-status">{status}</div>

        <div
          ref={canvasRef}
          className="canvas"
          onWheel={(event) => {
            event.preventDefault();
            const delta = event.deltaY < 0 ? 0.08 : -0.08;
            setZoom((prev) => Math.min(2, Math.max(0.5, prev + delta)));
          }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            const componentId = event.dataTransfer.getData("application/x-component-id");
            const definition = componentsById[componentId as ComponentId];
            if (!definition) {
              return;
            }

            const point = toWorldPoint(event.clientX, event.clientY);
            setGraph((prev) => addNode(prev, definition.id, point));
            setStatus(`${definition.name} dropped.`);
          }}
          onPointerDown={() => {
            if (mode === "move") {
              setSelectedNodeId(null);
            }
          }}
        >
          <div className="canvas-world" style={{ transform: `scale(${zoom})` }}>
            <svg className="connection-layer" width="2600" height="1800">
              <defs>
                <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                  <polygon points="0 0, 10 3.5, 0 7" fill="#334155" />
                </marker>
              </defs>

              {connections.map((connection) => (
                <Connection key={connection.id} {...connection} />
              ))}
            </svg>

            {graph.nodes.map((node) => (
              <Node
                key={node.id}
                node={node}
                component={componentsById[node.componentId]}
                selected={selectedNodeId === node.id || connectFromId === node.id}
                onPointerDown={handleNodePointerDown}
              />
            ))}
          </div>
        </div>

        <div className="canvas-meta">
          <span>Nodes: {graph.nodes.length}</span>
          <span>Connections: {graph.connections.length}</span>
        </div>
      </div>
    </section>
  );
}