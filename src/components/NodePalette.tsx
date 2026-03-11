import { components } from "../data/components";
import type { ComponentId } from "../data/components";

type NodePaletteProps = {
  onAddNode: (componentId: ComponentId) => void;
};

export default function NodePalette({ onAddNode }: NodePaletteProps) {
  return (
    <aside className="palette">
      <h2>Node Palette</h2>
      <p className="palette-help">Drag into canvas or click add.</p>
      <ul>
        {components.map((component) => (
          <li key={component.id}>
            <div
              className="palette-item"
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData("application/x-component-id", component.id);
                event.dataTransfer.effectAllowed = "copy";
              }}
            >
              <span aria-hidden="true">{component.icon}</span>
              <span>{component.name}</span>
              <button type="button" onClick={() => onAddNode(component.id)}>
                Add
              </button>
            </div>
          </li>
        ))}
      </ul>
    </aside>
  );
}
