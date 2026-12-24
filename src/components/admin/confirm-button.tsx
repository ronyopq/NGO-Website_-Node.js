"use client";

import { btnDanger, btnGhost, btnPrimary } from "@/components/admin/kit";

export function ConfirmButton({
  children,
  message,
  danger,
  name,
  value,
  className,
}: {
  children: React.ReactNode;
  message: string;
  danger?: boolean;
  name?: string;
  value?: string;
  className?: string;
}) {
  return (
    <button
      type="submit"
      name={name}
      value={value}
      className={`${danger ? btnDanger : btnGhost} ${className ?? ""}`}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

export function SubmitButton({
  children,
  className,
  submitClass,
}: {
  children?: React.ReactNode;
  className?: string;
  submitClass?: string;
}) {
  return (
    <button type="submit" className={submitClass ?? className ?? btnPrimary}>
      {children}
    </button>
  );
}
