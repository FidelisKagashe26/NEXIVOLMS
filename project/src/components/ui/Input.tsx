// src/components/ui/Input.tsx
import React, { forwardRef, useId } from "react";

export type InputVisualSize = "sm" | "md" | "lg";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: string;
  /** Onyesha ujumbe wa kosa chini ya input */
  error?: string;
  /** Maelezo mafupi chini ya input (hint/help) */
  help?: string;
  /** Icon upande wa kushoto wa input */
  leftIcon?: React.ReactNode;
  /** Icon upande wa kulia wa input */
  rightIcon?: React.ReactNode;
  /** Kama unataka label iwe sr-only (kwa screen readers pekee) */
  labelSrOnly?: boolean;
  /** Class ya container yote ya label+input */
  containerClassName?: string;
  /** Ukubwa wa muonekano wa input (si ile ya native) */
  uiSize?: InputVisualSize;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    error,
    help,
    className = "",
    containerClassName = "",
    leftIcon,
    rightIcon,
    labelSrOnly = false,
    uiSize = "md",
    id,
    required,
    ...rest
  },
  ref
) {
  const uid = useId();
  const inputId = id ?? uid;
  const helpId = help ? `${inputId}-help` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;

  // Light/Dark + focus tone (kama tulivyotumia sehemu nyingine)
  const toneInput =
    "bg-white text-gray-900 border-gray-300 placeholder-gray-400 " +
    "dark:bg-[#0f1115] dark:text-gray-100 dark:border-gray-700 dark:placeholder-gray-500 " +
    "focus:outline-none focus:ring-2 focus:ring-offset-0";

  const sizeCls =
    uiSize === "sm"
      ? "text-sm px-3 py-1.5"
      : uiSize === "lg"
      ? "text-base px-4 py-2.5"
      : "text-sm px-3 py-2";

  const withLeftPad = leftIcon ? "pl-9" : "";
  const withRightPad = rightIcon ? "pr-9" : "";

  const invalid = Boolean(error);
  const borderCls = invalid
    ? "border-red-500 focus:ring-red-500"
    : "focus:ring-indigo-500 focus:border-indigo-500";

  return (
    <label className={`block ${containerClassName}`} htmlFor={inputId}>
      {label && (
        <span
          className={labelSrOnly ? "sr-only" : "block mb-1 text-sm text-gray-600"}
        >
          {label}
          {required ? <span className="text-red-600 ml-0.5">*</span> : null}
        </span>
      )}

      <div className="relative">
        {leftIcon && (
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
            {leftIcon}
          </span>
        )}

        <input
          id={inputId}
          ref={ref}
          className={`w-full rounded-lg border ${toneInput} ${borderCls} ${sizeCls} ${withLeftPad} ${withRightPad} ${className}`}
          aria-invalid={invalid || undefined}
          aria-describedby={
            [errorId, helpId].filter(Boolean).join(" ") || undefined
          }
          required={required}
          {...rest}
        />

        {rightIcon && (
          <span className="absolute inset-y-0 right-3 flex items-center">
            {rightIcon}
          </span>
        )}
      </div>

      {error ? (
        <span id={errorId} className="mt-1 block text-sm text-red-600">
          {error}
        </span>
      ) : help ? (
        <span id={helpId} className="mt-1 block text-xs text-gray-500">
          {help}
        </span>
      ) : null}
    </label>
  );
});
