"use client";

import { useId, type InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helperText?: string;
}

export function Input({
  label,
  error,
  helperText,
  id,
  className = "",
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const messageId = `${inputId}-message`;
  const message = error ?? helperText;

  return (
    <div>
      <label htmlFor={inputId} className="text-sm font-semibold text-primary">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={`mt-1.5 h-10 w-full rounded-lg border bg-background px-3 text-base text-primary placeholder:text-text-muted focus:outline-2 focus:outline-offset-1 focus:outline-primary disabled:cursor-not-allowed disabled:opacity-50 ${
          error ? "border-danger" : "border-border"
        } ${className}`}
        {...props}
      />
      {message ? (
        <p
          id={messageId}
          className={`mt-1.5 text-xs ${error ? "text-danger" : "text-text-muted"}`}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
