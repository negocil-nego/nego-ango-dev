export type Tech = "React" | "React Native" | "Flutter";

/** O logótipo de cada tecnologia. O do React Native é oficialmente o mesmo do React. */
export function TechIcon({ name, className = "size-4" }: { name: Tech; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 128 128" className={`shrink-0 ${className}`}>
      {name === "Flutter" ? <FlutterShape /> : <ReactShape />}
    </svg>
  );
}

function ReactShape() {
  return (
    <g className="fill-none stroke-(--react) stroke-[6]">
      <circle cx="64" cy="64" r="11.4" className="fill-(--react) stroke-none" />
      {[0, 60, 120].map((angle) => (
        <ellipse key={angle} cx="64" cy="64" rx="59" ry="22.5" transform={`rotate(${angle} 64 64)`} />
      ))}
    </g>
  );
}

function FlutterShape() {
  return (
    <>
      <path
        fill="#3fb6d3"
        d="M12.3 64.2 76.3 0h39.4L32.1 83.6zM76.3 128h39.4L81.6 93.9l34.1-34.8H76.3L42.2 93.5z"
      />
      <path fill="#27aacd" d="m81.6 93.9-20-20-19.4 19.6 19.4 19.6z" />
      <path fill="#19599a" d="M115.7 128 81.6 93.9l-20 19.2L76.3 128z" />
      <path fill="#1a5497" d="m61.6 113.1 30.8-8.4-10.8-10.8z" />
    </>
  );
}
