"use client";

import { useEffect, useRef, useState } from "react";
import { FieldError } from "react-hook-form";

export type MultiSelectOptions = {
  label: string;
  value: string;
};

type MultiSelectProps = {
  options: MultiSelectOptions[];
  selected: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  className?: string;
  error?: FieldError | string;
  heading: string;
};

export default function MultiSelect({
  options,
  selected,
  onChange,
  placeholder = "Select options",
  className = "",
  error = "",
  heading,
}: Readonly<MultiSelectProps>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleOption = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((item) => item !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const removeItem = (value: string) => {
    onChange(selected.filter((item) => item !== value));
  };

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const selectedOptions = options.filter((option) =>
    selected.includes(option.value),
  );

  return (
    <div className={`relative w-full ${className}`} ref={containerRef}>
      {/* Input Box */}
      <label className="text-sm font-medium text-gray-700">{heading}</label>
      <button
        onClick={() => setOpen(!open)}
        className="min-h-[44px] w-full rounded-lg border border-gray-300 bg-white px-3 py-2 flex flex-wrap gap-2 items-center cursor-pointer focus-within:ring-2 focus-within:ring-blue-500"
      >
        {selectedOptions.length > 0 ? (
          selectedOptions.map((item) => (
            <span
              key={item.value}
              className="flex items-center gap-1 rounded-md bg-blue-100 text-blue-700 px-2 py-1 text-sm"
            >
              {item.label}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeItem(item.value);
                }}
                className="hover:text-red-500"
              >
                ×
              </button>
            </span>
          ))
        ) : (
          <span className="text-gray-400 text-sm">{placeholder}</span>
        )}
      </button>

      {error && (
        <p className="mt-1 text-sm text-red-500">
          {typeof error === "string" ? error : error?.message}
        </p>
      )}

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 mt-2 max-h-60 w-full overflow-auto rounded-lg border border-gray-200 bg-white shadow-lg">
          {options.map((option) => {
            const isSelected = selected.includes(option.value);

            return (
              <button
                key={option.value}
                onClick={() => toggleOption(option.value)}
                className={`px-4 py-2 cursor-pointer text-sm flex items-center justify-between hover:bg-gray-100 ${
                  isSelected ? "bg-blue-50 text-blue-700" : ""
                }`}
              >
                <span>{option.label}</span>
                {isSelected && <span>✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
