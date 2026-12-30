"use client";

import { Button } from "./Button";

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Páginas" className="mt-4 flex items-center justify-center gap-3 text-sm">
      <Button small disabled={page === 0} onClick={() => onChange(page - 1)}>
        Anterior
      </Button>
      <span>
        {page + 1} de {totalPages}
      </span>
      <Button small disabled={page + 1 >= totalPages} onClick={() => onChange(page + 1)}>
        Seguinte
      </Button>
    </nav>
  );
}
