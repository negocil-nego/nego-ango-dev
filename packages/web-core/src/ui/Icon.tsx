const paths = {
  copy: "M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1ZM4 15V4a1 1 0 0 1 1-1h11",
  "copy-all": "M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1ZM4 15V4a1 1 0 0 1 1-1h11M11 13h6M11 17h6",
  check: "m5 12.5 4.5 4.5L19 7.5",
  rotate: "M20 5v5h-5M4 19v-5h5M19.4 10A8 8 0 0 0 5.6 7M4.6 14a8 8 0 0 0 13.8 3",
  block: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM5.7 5.7l12.6 12.6",
  power: "M12 3v9M6.3 6.8a8 8 0 1 0 11.4 0",
  close: "M6 6l12 12M18 6 6 18",
  edit: "M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4",
  restore: "M4 5v5h5M4.6 10a8 8 0 1 1-.4 4",
  delete: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5",
  document: "M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6M9 16h6",
  "document-check": "M6 3h8l4 4v14H6ZM14 3v4h4m-9 7 2 2 4-4",
  upload: "M12 16V4M7 9l5-5 5 5M4 16v4h16v-4",
  open: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  expand: "m6 9 6 6 6-6",
  "expand-all": "m7 9 5-5 5 5M7 15l5 5 5-5",
  "collapse-all": "m7 4 5 5 5-5M7 20l5-5 5 5",
  minimize: "M6 12h12",
  code: "m8 7-5 5 5 5M16 7l5 5-5 5",
};

export type IconName = keyof typeof paths;

/** Ícones de linha, com a cor do texto. O nome da acção fica no botão que os usa. */
export function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className={`shrink-0 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.75] ${className}`}
    >
      <path d={paths[name]} />
    </svg>
  );
}
