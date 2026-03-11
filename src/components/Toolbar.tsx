type CanvasMode = "select" | "connect" | "pan";

type ToolbarProps = {
  zoom: number;
  mode: CanvasMode;
  onModeChange: (mode: CanvasMode) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
  onAutoLayout: () => void;
};

export default function Toolbar({
  zoom,
  mode,
  onModeChange,
  onZoomIn,
  onZoomOut,
  onResetView,
  onAutoLayout,
}: ToolbarProps) {
  return (
    <header className="toolbar">
      <div className="toolbar-group">
        <strong>Architecture Playground</strong>
      </div>
      <div className="toolbar-group">
        <button type="button" onClick={() => onModeChange("select")} className={mode === "select" ? "active" : ""}>
          Select
        </button>
        <button type="button" onClick={() => onModeChange("connect")} className={mode === "connect" ? "active" : ""}>
          Connect
        </button>
        <button type="button" onClick={() => onModeChange("pan")} className={mode === "pan" ? "active" : ""}>
          Pan
        </button>
      </div>
      <div className="toolbar-group">
        <button type="button" onClick={onZoomOut}>-</button>
        <span className="zoom-pill">{Math.round(zoom * 100)}%</span>
        <button type="button" onClick={onZoomIn}>+</button>
        <button type="button" onClick={onResetView}>Reset View</button>
        <button type="button" onClick={onAutoLayout}>Auto Layout</button>
      </div>
    </header>
  );
}
