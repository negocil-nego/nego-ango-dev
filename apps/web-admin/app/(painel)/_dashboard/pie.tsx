import type { ProjectStatus } from "@nego-ango/web-core";

export interface Slice {
  value: ProjectStatus;
  label: string;
  color: string;
  amount: number;
}

interface PieProps {
  slices: Slice[];
  total: number;
  /** A fatia com o rato em cima, no gráfico ou na legenda. */
  active: ProjectStatus | null;
  onActive: (value: ProjectStatus | null) => void;
}

const RADIUS = 100;

/** Um ponto na borda do círculo. A volta começa no topo e segue os ponteiros do relógio. */
function point(share: number) {
  const angle = share * 2 * Math.PI;
  return `${(Math.sin(angle) * RADIUS).toFixed(3)} ${(-Math.cos(angle) * RADIUS).toFixed(3)}`;
}

function path(from: number, to: number) {
  return `M0 0L${point(from)}A${RADIUS} ${RADIUS} 0 ${to - from > 0.5 ? 1 : 0} 1 ${point(to)}Z`;
}

export function Pie({ slices, total, active, onActive }: PieProps) {
  const drawn = slices
    .filter(({ amount }) => amount > 0)
    .map((slice, index, all) => {
      const before = all.slice(0, index).reduce((sum, { amount }) => sum + amount, 0);
      return { ...slice, from: before / total, to: (before + slice.amount) / total };
    });
  const summary = drawn.map(({ label, amount }) => `${label}: ${amount}`).join(", ");

  return (
    <svg role="img" aria-label={summary} viewBox="-104 -104 208 208" className="size-52 shrink-0">
      {drawn.map(({ value, label, color, amount, from, to }) => {
        const props = {
          fill: color,
          onPointerEnter: () => onActive(value),
          onPointerLeave: () => onActive(null),
          className: `stroke-surface stroke-3 transition-opacity ${active && active !== value ? "opacity-40" : ""}`,
        };
        const title = <title>{`${label}: ${amount}`}</title>;
        // Um arco de volta inteira não se consegue desenhar com um só path.
        return drawn.length === 1 ? (
          <circle key={value} r={RADIUS} {...props}>
            {title}
          </circle>
        ) : (
          <path key={value} d={path(from, to)} {...props}>
            {title}
          </path>
        );
      })}
    </svg>
  );
}
