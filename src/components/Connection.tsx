type ConnectionProps = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  active?: boolean;
};

export default function Connection({ x1, y1, x2, y2, active = false }: ConnectionProps) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={active ? "#1d4ed8" : "#334155"}
      strokeWidth={3}
      markerEnd="url(#arrowhead)"
    />
  );
}