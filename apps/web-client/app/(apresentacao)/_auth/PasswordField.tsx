"use client";

import { TextField } from "@nego-ango/web-core";
import { useState } from "react";
import type { ComponentProps } from "react";

/** O campo de texto partilhado, com um botão para mostrar a senha. */
export function PasswordField(props: Omit<ComponentProps<typeof TextField>, "type">) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative [&_input]:pr-12">
      <TextField {...props} type={visible ? "text" : "password"} />
      <button
        type="button"
        aria-label="Mostrar a senha"
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
        className="absolute right-1 top-[1.875rem] flex size-10 items-center justify-center rounded-lg text-muted hover:text-ink"
      >
        <svg
          aria-hidden
          viewBox="0 0 24 24"
          className="size-5 fill-none stroke-current [stroke-width:1.75]"
        >
          <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
          <circle cx="12" cy="12" r="3" />
          {visible && <path d="M4 4l16 16" />}
        </svg>
      </button>
    </div>
  );
}
