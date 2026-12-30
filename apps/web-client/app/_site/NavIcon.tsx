const paths = {
  home: "M4 10.5 12 4l8 6.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM9.5 16h5",
  steps: "M5 6h.01M5 12h.01M5 18h.01M10 6h9M10 12h9M10 18h9",
  services: "M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z",
  docs: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8ZM14 3v5h5M9 13h6M9 17h4",
};

export type NavIconName = keyof typeof paths;

/** Os ícones de linha da cápsula. Têm a cor do texto. */
export function NavIcon({ name }: { name: NavIconName }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-4 shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.75]"
    >
      <path d={paths[name]} />
    </svg>
  );
}
