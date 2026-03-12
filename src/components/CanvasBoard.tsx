import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import type { ComponentId } from "../data/components";
import { componentById, getComponentById } from "../data/components";
import {
  addNode,
  autoLayoutGraph,
  connectNodes,
  createStarterGraph,
  getNodeCenter,
  moveNode,
  NODE_HEIGHT,
  NODE_WIDTH,
  type GraphModel,
} from "../engine/graphEngine";
import ConnectionLine from "./ConnectionLine";
import NodeCard from "./NodeCard";
import NodePalette from "./NodePalette";
import Toolbar from "./Toolbar";

type CanvasMode = "select" | "connect" | "pan";

type DragState =
  | {
      kind: "node";
      nodeId: string;
      startClientX: number;
      startClientY: number;
      startX: number;
      startY: number;
    }
  | {
      kind: "pan";
      startClientX: number;
      startClientY: number;
      startOffsetX: number;
      startOffsetY: number;
    }
  | null;

export default function CanvasBoard() {
  const [graph, setGraph] = useState<GraphModel>(() => createStarterGraph());
  const [mode, setMode] = useState<CanvasMode>("select");
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [draftPoint, setDraftPoint] = useState<{ x: number; y: number } | null>(null);
  const [status, setStatus] = useState("Drag components from the palette to begin.");

  const boardRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<DragState>(null);

  const nodeById = useMemo(() => {
    return Object.fromEntries(graph.nodes.map((node) => [node.id, node]));
  }, [graph.nodes]);

  const toWorldPoint = useCallback(
    (clientX: number, clientY: number) => {
      const rect = boardRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };

      return {
        x: (clientX - rect.left - offset.x) / zoom,
        y: (clientY - rect.top - offset.y) / zoom,
      };
    },
    [offset.x, offset.y, zoom]
  );

  const handleAddNode = useCallback(
    (componentId: ComponentId) => {
      const rect = boardRef.current?.getBoundingClientRect();
      const x = rect ? (rect.width / 2 - offset.x) / zoom : 120;
      const y = rect ? (rect.height / 2 - offset.y) / zoom : 120;

      setGraph((prev) => addNode(prev, componentId, { x, y }));
      setStatus(`${componentById[componentId].name} added.`);
    },
    [offset.x, offset.y, zoom]
  );

  const handleNodePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLElement>, nodeId: string) => {
      event.preventDefault();
      event.stopPropagation();
      setSelectedNodeId(nodeId);

      if (mode === "connect") {
        if (!connectFromId) {
          setConnectFromId(nodeId);
          setStatus("Select a destination node to create a connection.");
          return;
        }

        if (connectFromId === nodeId) {
          setConnectFromId(null);
          setDraftPoint(null);
          setStatus("Connection cancelled.");
          return;
        }

        setGraph((prev) => {
          try {
            const next = connectNodes(prev, connectFromId, nodeId);
            const source = prev.nodes.find((node) => node.id === connectFromId);
            const destination = prev.nodes.find((node) => node.id === nodeId);
            if (source && destination) {
              setStatus(`${source.componentId} -> ${destination.componentId} created.`);
            }
            return next;
          } catch (error) {
            const message = error instanceof Error ? error.message : "Invalid connection.";
            setStatus(message);
            return prev;
          }
        });

        setConnectFromId(null);
        setDraftPoint(null);
        return;
      }

      if (mode === "pan") return;

      const node = nodeById[nodeId];
      if (!node) return;

      dragRef.current = {
        kind: "node",
        nodeId,
        startClientX: event.clientX,
        startClientY: event.clientY,
        startX: node.x,
        startY: node.y,
      };
    },
    [connectFromId, mode, nodeById]
  );

  const handleBoardPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (mode === "pan") {
        dragRef.current = {
          kind: "pan",
          startClientX: event.clientX,
          startClientY: event.clientY,
          startOffsetX: offset.x,
          startOffsetY: offset.y,
        };
        return;
      }

      if (mode !== "connect") {
        setSelectedNodeId(null);
      }
    },
    [mode, offset.x, offset.y]
  );

  const handleDrop = useCallback(
    (event: ReactDragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const componentId = event.dataTransfer.getData("application/x-component-id");
      const definition = getComponentById(componentId);
      if (!definition) return;

      const point = toWorldPoint(event.clientX, event.clientY);
      setGraph((prev) => addNode(prev, definition.id, point));
      setStatus(`${definition.name} dropped onto canvas.`);
    },
    [toWorldPoint]
  );

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      const drag = dragRef.current;

      if (drag?.kind === "node") {
        const dx = (event.clientX - drag.startClientX) / zoom;
        const dy = (event.clientY - drag.startClientY) / zoom;
        setGraph((prev) => moveNode(prev, drag.nodeId, drag.startX + dx, drag.startY + dy));
        return;
      }

      if (drag?.kind === "pan") {
        const dx = event.clientX - drag.startClientX;
        const dy = event.clientY - drag.startClientY;
        setOffset({ x: drag.startOffsetX + dx, y: drag.startOffsetY + dy });
      }

      if (mode === "connect" && connectFromId) {
        setDraftPoint(toWorldPoint(event.clientX, event.clientY));
      }
    };

    const handlePointerUp = () => {
      dragRef.current = null;
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [connectFromId, mode, toWorldPoint, zoom]);

  const handleWheel = useCallback((event: ReactWheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    const nextZoom = Math.min(2.2, Math.max(0.45, zoom + (event.deltaY < 0 ? 0.08 : -0.08)));
    setZoom(nextZoom);
  }, [zoom]);

  const connections = graph.edges
    .map((edge) => {
      const fromNode = nodeById[edge.from];
      const toNode = nodeById[edge.to];
      if (!fromNode || !toNode) return null;
      const source = getNodeCenter(fromNode);
      const target = getNodeCenter(toNode);
      return { id: edge.id, x1: source.x, y1: source.y, x2: target.x, y2: target.y };
    })
    .filter(Boolean) as Array<{ id: string; x1: number; y1: number; x2: number; y2: number }>;

  const draftConnection =
    connectFromId && draftPoint && nodeById[connectFromId]
      ? (() => {
          const source = getNodeCenter(nodeById[connectFromId]);
          return {
            x1: source.x,
            y1: source.y,
            x2: draftPoint.x,
            y2: draftPoint.y,
          };
        })()
      : null;

  return (
    <div className="canvas-layout">
      <NodePalette onAddNode={handleAddNode} />

      <section className="board-shell">
        <Toolbar
          zoom={zoom}
          mode={mode}
          onModeChange={(nextMode) => {
            setMode(nextMode);
            setConnectFromId(null);
            setDraftPoint(null);
          }}
          onZoomIn={() => setZoom((prev) => Math.min(2.2, prev + 0.1))}
          onZoomOut={() => setZoom((prev) => Math.max(0.45, prev - 0.1))}
          onResetView={() => {
            setZoom(1);
            setOffset({ x: 0, y: 0 });
          }}
          onAutoLayout={() => setGraph((prev) => autoLayoutGraph(prev))}
        />

        <div className="board-status">{status}</div>

        <div
          className="canvas-board"
          ref={boardRef}
          onPointerDown={handleBoardPointerDown}
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
          onWheel={handleWheel}
        >
          <div
            className="board-world"
            style={{
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
            }}
          >
            <svg className="connections-layer" width="3200" height="2200">
              <defs>
                <marker
                  id="arrowhead"
                  markerWidth="10"
                  markerHeight="7"
                  refX="9"
                  refY="3.5"
                  orient="auto"
                >
                  <polygon points="0 0, 10 3.5, 0 7" fill="#334155" />
                </marker>
              </defs>

              {connections.map((connection) => (
                <ConnectionLine key={connection.id} {...connection} />
              ))}

              {draftConnection ? <ConnectionLine {...draftConnection} dashed /> : null}
            </svg>

            {graph.nodes.map((node) => {
              const definition = componentById[node.componentId];
              return (
                <NodeCard
                  key={node.id}
                  node={node}
                  definition={definition}
                  selected={selectedNodeId === node.id}
                  connectSource={connectFromId === node.id}
                  onPointerDown={handleNodePointerDown}
                />
              );
            })}
          </div>
        </div>

        <div className="board-help">
          <span>Mode: {mode}</span>
          <span>Nodes: {graph.nodes.length}</span>
          <span>Connections: {graph.edges.length}</span>
          <span>Node size: {NODE_WIDTH}x{NODE_HEIGHT}</span>
        </div>
      </section>
    </div>
  );
}

