"use client";

interface PermissionBoxProps {
  label: string;
  checked: boolean;
  disabled: boolean;
  onToggle: () => void;
}

/** Uma caixa de selecção do Material Design, com uma área de toque de 40 px. */
export function PermissionBox({ label, checked, disabled, onToggle }: PermissionBoxProps) {
  return (
    <label
      title={label}
      className={`inline-flex size-10 items-center justify-center rounded-full ${disabled ? "opacity-50" : "cursor-pointer hover:bg-accent-soft"}`}
    >
      <input
        type="checkbox"
        aria-label={label}
        checked={checked}
        disabled={disabled}
        onChange={onToggle}
        className="size-5 accent-accent"
      />
    </label>
  );
}
