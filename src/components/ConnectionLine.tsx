type ConnectionLineProps = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  dashed?: boolean;
};

export default function ConnectionLine({ x1, y1, x2, y2, dashed = false }: ConnectionLineProps) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={dashed ? "#1d4ed8" : "#334155"}
      strokeWidth={3}
      strokeDasharray={dashed ? "8 6" : undefined}
      markerEnd="url(#arrowhead)"
    />
  );
}
