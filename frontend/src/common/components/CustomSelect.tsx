"use client";

import Select from "react-select";
import { FieldError } from "react-hook-form";
import { selectStyles } from "../config/CustomSelectStyles";
import { FiAlertCircle } from "react-icons/fi";

export const convertToSelectionOption = (
  option: any,
  nameKey: string,
  valueKey: string,
): CustomSelectOption | CustomSelectOption[] => {
  if (!option) return option;
  if (Array.isArray(option)) {
    return option.map((opt) => ({
      label: opt[nameKey],
      value: opt[valueKey],
    }));
  } else {
    return {
      label: option[nameKey],
      value: option[valueKey],
    };
  }
};

export type CustomSelectOption = {
  label: string;
  value: string;
};

type CustomSelectProps = {
  label?: string;
  options: CustomSelectOption[];
  isMulti?: boolean;
  value?: CustomSelectOption | CustomSelectOption[] | null;
  placeholder?: string;
  onChange: (value: CustomSelectOption | CustomSelectOption[] | null) => void;
  onInputChange?: (input: string) => void;
  onMenuScrollToBottom?: () => void;
  isLoading?: boolean;
  isDisabled?: boolean;
  className?: string;
  error?: FieldError | string;
};

export function CustomSelect({
  label,
  options,
  isMulti = false,
  value,
  placeholder = "Select...",
  onChange,
  onInputChange,
  onMenuScrollToBottom,
  isLoading = false,
  isDisabled = false,
  className = "",
  error,
}: Readonly<CustomSelectProps>) {
  const errorMessage = typeof error === "string" ? error : error?.message;

  return (
    <div className={`custom-select-wrapper ${className}`}>
      {label && <label className="custom-select-label">{label}</label>}

      <Select
        isMulti={isMulti}
        options={options}
        value={value}
        placeholder={placeholder}
        isDisabled={isDisabled}
        isLoading={isLoading}
        onChange={(val) =>
          onChange(val as CustomSelectOption | CustomSelectOption[] | null)
        }
        onInputChange={(input) => onInputChange?.(input)}
        onMenuScrollToBottom={onMenuScrollToBottom}
        classNamePrefix="react-select"
        aria-invalid={!!error}
        styles={{
          ...selectStyles,
          control: (base, state) => {
            let borderColor;
            if (state.isFocused) {
              borderColor = error ? "#ef4444" : "#6366f1";
            } else {
              borderColor = error ? "#ef4444" : "#e2e8f0";
            }

            let boxShadow;
            if (state.isFocused) {
              boxShadow = error
                ? "0 0 0 3px rgba(239,68,68,0.12)"
                : "0 0 0 3px rgba(99,102,241,0.12)";
            } else {
              boxShadow = "0 1px 3px rgba(0,0,0,0.04)";
            }

            return {
              ...selectStyles.control!(base, state),
              borderColor,
              boxShadow,
            };
          },
        }}
      />

      {errorMessage && (
        <span className="custom-select-error">
          <FiAlertCircle className="w-3.25 h-3.25 text-red-500" />
          {errorMessage}
        </span>
      )}
    </div>
  );
}
