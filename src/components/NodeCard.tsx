import type { PointerEvent as ReactPointerEvent } from "react";
import type { ComponentDefinition } from "../data/components";
import type { GraphNode } from "../engine/graphEngine";

type NodeCardProps = {
  node: GraphNode;
  definition: ComponentDefinition;
  selected: boolean;
  connectSource: boolean;
  onPointerDown: (event: ReactPointerEvent<HTMLDivElement>, nodeId: string) => void;
};

export default function NodeCard({
  node,
  definition,
  selected,
  connectSource,
  onPointerDown,
}: NodeCardProps) {
  return (
    <article
      className={`node-card${selected ? " selected" : ""}${connectSource ? " connect-source" : ""}`}
      style={{
        left: `${node.x}px`,
        top: `${node.y}px`,
        borderColor: definition.typeColor,
      }}
      onPointerDown={(event) => onPointerDown(event, node.id)}
      role="button"
      tabIndex={0}
    >
      <header className="node-header">
        <span className="node-icon" aria-hidden="true">
          {definition.icon}
        </span>
        <strong>{definition.name}</strong>
      </header>
      <div className="node-meta">
        <span className="type-dot" style={{ backgroundColor: definition.typeColor }} />
        <span>{definition.type}</span>
      </div>
    </article>
  );
}
