"use client";

import type { ButtonHTMLAttributes } from "react";
import { buttonClass } from "./button-class";
import type { ButtonVariant } from "./button-class";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  small?: boolean;
}

export function Button({ variant, small, className = "", type = "button", ...props }: ButtonProps) {
  return (
    <button type={type} className={`${buttonClass(variant, small)} ${className}`} {...props} />
  );
}
