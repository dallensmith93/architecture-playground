export type LayoutNode = {
  id: string;
  x: number;
  y: number;
};

export type LayoutOptions = {
  columns?: number;
  xGap?: number;
  yGap?: number;
  startX?: number;
  startY?: number;
};

export function layoutEngine(nodes: LayoutNode[], options: LayoutOptions = {}): LayoutNode[] {
  const columns = options.columns ?? 4;
  const xGap = options.xGap ?? 240;
  const yGap = options.yGap ?? 170;
  const startX = options.startX ?? 80;
  const startY = options.startY ?? 80;

  return nodes.map((node, index) => {
    const col = index % columns;
    const row = Math.floor(index / columns);

    return {
      ...node,
      x: startX + col * xGap,
      y: startY + row * yGap,
    };
  });
}
