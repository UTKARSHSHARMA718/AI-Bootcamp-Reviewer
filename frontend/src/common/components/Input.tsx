"use client";

import React, { useState, useId } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { MdErrorOutline } from "react-icons/md";
import { FieldError } from "react-hook-form";
import clsx from "clsx";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: FieldError;
  className?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  type,
  error,
  className,
  ...rest
}) => {
  const [show, setShow] = useState(false);
  const id = useId();
  const isPassword = type === "password";

  function getInputType() {
    if (isPassword) {
      return show ? "text" : "password";
    }
    return type;
  }

  const inputType = getInputType();

  return (
    <div className="flex flex-col gap-1 w-full group">
      {/* Label */}
      <label
        htmlFor={id}
        className={clsx(
          "text-xs font-semibold tracking-wide uppercase transition-colors duration-200",
          error
            ? "text-rose-500"
            : "text-slate-500 group-focus-within:text-indigo-600",
        )}
      >
        {label}
      </label>

      {/* Input wrapper */}
      <div className="relative">
        <input
          id={id}
          type={inputType}
          {...rest}
          className={clsx(
            "w-full px-3.5 py-2.5 text-sm rounded-lg",
            "bg-white text-slate-800",
            "border transition-all duration-200",
            "placeholder:text-slate-300",
            "focus:outline-none focus:ring-2",
            isPassword && "pr-10",
            error
              ? [
                  "border-rose-300 bg-rose-50/40",
                  "focus:ring-rose-200 focus:border-rose-400",
                ]
              : [
                  "border-slate-200",
                  "focus:ring-indigo-100 focus:border-indigo-400",
                  "hover:border-slate-300",
                ],
            className,
          )}
        />

        {/* Password toggle */}
        {isPassword && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setShow((prev) => !prev)}
            className={clsx(
              "absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-150",
              error
                ? "text-rose-400 hover:text-rose-600"
                : "text-slate-400 hover:text-indigo-500",
            )}
          >
            {show ? <FaEye size={15} /> : <FaEyeSlash size={15} />}
          </button>
        )}
      </div>

      {/* Error message */}
      {error && (
        <p className="flex items-center gap-1 text-xs text-rose-500 mt-0.5 animate-in fade-in slide-in-from-top-1 duration-150">
          <MdErrorOutline size={13} className="flex-shrink-0" />
          {error.message}
        </p>
      )}
    </div>
  );
};
