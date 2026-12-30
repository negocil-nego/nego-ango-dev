"use client";

import { useId, useRef } from "react";
import { documentTypes } from "../api/documents";
import type { StoredDocument } from "../api/types";
import { DocumentLink } from "./DocumentLink";
import { IconButton } from "./IconButton";

interface FileFieldProps {
  label: string;
  /** O ficheiro acabado de escolher. */
  file: File | null;
  /** O que já tinha sido enviado, e continua a valer se não se escolher outro. */
  current?: StoredDocument | null;
  error?: string;
  disabled?: boolean;
  onChange: (file: File | null) => void;
}

/** Escolher um documento, no formato dos campos do Material Design. */
export function FileField({ label, file, current, error, disabled, onChange }: FileFieldProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const choose = () => input.current?.click();
  return (
    <div>
      <div
        className={`flex min-h-14 items-center gap-1 rounded-xl border bg-paper py-1.5 pl-4 pr-1.5 ${error ? "border-danger" : "border-line"}`}
      >
        <div className="min-w-0 flex-1">
          <label htmlFor={id} className="block text-xs font-medium text-muted">
            {label}
          </label>
          {!file && current ? (
            <DocumentLink document={current} />
          ) : (
            <button
              type="button"
              disabled={disabled}
              className="block w-full truncate py-0.5 text-left text-sm"
              onClick={choose}
            >
              {file?.name ?? <span className="text-muted">PDF, JPEG ou PNG, até 4 MB</span>}
            </button>
          )}
        </div>
        <IconButton icon="upload" label={`Escolher ${label}`} disabled={disabled} onClick={choose} />
      </div>
      <input
        ref={input}
        id={id}
        type="file"
        accept={documentTypes}
        disabled={disabled}
        className="sr-only"
        tabIndex={-1}
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
      />
      {error && (
        <p role="alert" className="mt-1.5 px-4 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
