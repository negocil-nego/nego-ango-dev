const paths = {
  copy: "M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1ZM4 15V4a1 1 0 0 1 1-1h11",
  "copy-all": "M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1ZM4 15V4a1 1 0 0 1 1-1h11M11 13h6M11 17h6",
  check: "m5 12.5 4.5 4.5L19 7.5",
  rotate: "M20 5v5h-5M4 19v-5h5M19.4 10A8 8 0 0 0 5.6 7M4.6 14a8 8 0 0 0 13.8 3",
  block: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM5.7 5.7l12.6 12.6",
  power: "M12 3v9M6.3 6.8a8 8 0 1 0 11.4 0",
  close: "M6 6l12 12M18 6 6 18",
  add: "M12 5v14M5 12h14",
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
  dashboard: "M4 4h7v9H4ZM13 4h7v5h-7ZM13 11h7v9h-7ZM4 15h7v5H4Z",
  projects: "M4 4h4.5v16H4ZM10 4h4.5v10H10ZM16 4h4v13h-4Z",
  users: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8",
  services: "M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z",
  groups: "m12 3 9 5-9 5-9-5ZM3 12.5l9 5 9-5M3 16.5l9 5 9-5",
  forms: "M4 5h16v5H4ZM4 14h16v5H4ZM7 7.5h4M7 16.5h4",
  reviews: "M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6ZM9 12l2 2 4-4",
  deliveries: "M21 3 10 14M21 3l-7 18-4-7-7-4Z",
  audit: "M12 7v5l3.5 2M4 5v5h5M4.6 10a8 8 0 1 1-.4 4",
  menu: "M4 7h16M4 12h16M4 17h16",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16 16l4.5 4.5",
  "arrow-out": "M7 17 17 7M9 7h8v8",
  back: "M19 12H5M11 6l-6 6 6 6",
  table: "M4 5h16v14H4ZM4 10h16M4 14.5h16M10 10v9",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1",
  code: "m8 7-5 5 5 5M16 7l5 5-5 5",
  user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM5 20v-1a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v1",
  key: "M8 11a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9ZM11.2 12.3 20 3.5M16 7.5l3 3",
  inbox: "M3 13h5l1.5 3h5L16 13h5M6 5h12l3 8v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5Z",
  settings:
    "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM10.3 3h3.4l.5 2.6 1.9 1.1 2.5-.9 1.7 3-2 1.7v2.2l2 1.7-1.7 3-2.5-.9-1.9 1.1-.5 2.6h-3.4l-.5-2.6-1.9-1.1-2.5.9-1.7-3 2-1.7v-2.2l-2-1.7 1.7-3 2.5.9 1.9-1.1Z",
  plug: "M9 3v5M15 3v5M6 8h12v3a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5ZM12 16v5",
  home: "M4 10.5 12 4l8 6.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2ZM9.5 16h5",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z",
  logout: "M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12H9",
  folder: "M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z",
  "folder-add":
    "M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM12 10.5v5M9.5 13h5",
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
