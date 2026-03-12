import type { GraphNode } from "../engine/graph";
import type { InfraComponent } from "../data/components";

type NodeProps = {
  node: GraphNode;
  component: InfraComponent;
  selected: boolean;
  onPointerDown: (event: React.PointerEvent<HTMLElement>, nodeId: string) => void;
};

export const NODE_WIDTH = 150;
export const NODE_HEIGHT = 82;

export default function Node({ node, component, selected, onPointerDown }: NodeProps) {
  return (
    <article
      className={`node ${selected ? "selected" : ""}`}
      style={{ left: node.x, top: node.y }}
      onPointerDown={(event) => onPointerDown(event, node.id)}
      role="button"
      tabIndex={0}
    >
      <div className="node-title">
        <span className="node-icon">{component.icon}</span>
        <strong>{component.name}</strong>
      </div>
      <span className="node-id">{node.id}</span>
    </article>
  );
}