import type { InfraComponent } from "../data/components";

type ToolbarProps = {
  components: InfraComponent[];
  mode: "move" | "connect";
  zoom: number;
  onModeChange: (mode: "move" | "connect") => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onPaletteDragStart: (event: React.DragEvent<HTMLButtonElement>, componentId: string) => void;
  onAddNode: (componentId: string) => void;
};

export default function Toolbar({
  components,
  mode,
  zoom,
  onModeChange,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onPaletteDragStart,
  onAddNode,
}: ToolbarProps) {
  return (
    <aside className="toolbar">
      <section className="toolbar-section">
        <h2>Tools</h2>
        <div className="toolbar-row">
          <button
            type="button"
            className={mode === "move" ? "active" : ""}
            onClick={() => onModeChange("move")}
          >
            Move
          </button>
          <button
            type="button"
            className={mode === "connect" ? "active" : ""}
            onClick={() => onModeChange("connect")}
          >
            Connect
          </button>
        </div>
      </section>

      <section className="toolbar-section">
        <h2>Zoom</h2>
        <div className="toolbar-row">
          <button type="button" onClick={onZoomOut}>-</button>
          <span className="zoom-label">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={onZoomIn}>+</button>
          <button type="button" onClick={onResetZoom}>Reset</button>
        </div>
      </section>

      <section className="toolbar-section">
        <h2>Components</h2>
        <div className="palette-grid">
          {components.map((component) => (
            <button
              key={component.id}
              type="button"
              draggable
              className="palette-item"
              onDragStart={(event) => onPaletteDragStart(event, component.id)}
              onClick={() => onAddNode(component.id)}
            >
              <span className="palette-icon">{component.icon}</span>
              <span>{component.name}</span>
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
}