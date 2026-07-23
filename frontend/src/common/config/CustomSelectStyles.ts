import { GroupBase, StylesConfig } from "react-select";
import { CustomSelectOption } from "../components/CustomSelect";

export const selectStyles: StylesConfig<
  CustomSelectOption,
  boolean,
  GroupBase<CustomSelectOption>
> = {
  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
  menu: (base) => ({
    ...base,
    zIndex: 9999,
    borderRadius: "10px",
    border: "1px solid #e2e8f0",
    boxShadow: "0 8px 24px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)",
    overflow: "hidden",
    padding: "4px",
    marginTop: "6px",
    animation: "menuFadeIn 0.15s ease",
  }),
  menuList: (base) => ({
    ...base,
    padding: 0,
    "::-webkit-scrollbar": { width: "4px" },
    "::-webkit-scrollbar-track": { background: "transparent" },
    "::-webkit-scrollbar-thumb": { background: "#cbd5e1", borderRadius: "2px" },
  }),
  control: (base, state) => ({
    ...base,
    minHeight: "42px",
    borderRadius: "10px",
    borderColor: state.isFocused ? "#6366f1" : "#ef4444",
    backgroundColor: state.isDisabled ? "#f8fafc" : "#ffffff",
    boxShadow: state.isFocused
      ? "0 0 0 3px rgba(99,102,241,0.12)"
      : "0 1px 3px rgba(0,0,0,0.04)",
    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
    "&:hover": {
      borderColor: state.isFocused ? "#6366f1" : "#c7d2fe",
    },
    cursor: state.isDisabled ? "not-allowed" : "pointer",
  }),
  placeholder: (base) => ({
    ...base,
    color: "#94a3b8",
    fontSize: "0.9rem",
    fontWeight: 400,
  }),
  singleValue: (base, state) => ({
    ...base,
    color: state.isDisabled ? "#94a3b8" : "#1e293b",
    fontSize: "0.9rem",
    fontWeight: 500,
  }),
  input: (base) => ({
    ...base,
    color: "#1e293b",
    fontSize: "0.9rem",
  }),
  indicatorSeparator: (base) => ({
    ...base,
    backgroundColor: "#e2e8f0",
    margin: "8px 0",
  }),
  dropdownIndicator: (base, state) => ({
    ...base,
    color: state.isFocused ? "#6366f1" : "#94a3b8",
    transition: "color 0.2s ease, transform 0.2s ease",
    transform: state.selectProps.menuIsOpen ? "rotate(180deg)" : "rotate(0deg)",
    padding: "0 10px",
    "&:hover": { color: "#6366f1" },
  }),
  clearIndicator: (base) => ({
    ...base,
    color: "#94a3b8",
    padding: "0 6px",
    "&:hover": { color: "#ef4444" },
    transition: "color 0.15s ease",
  }),
  loadingIndicator: (base) => ({
    ...base,
    color: "#6366f1",
  }),
  option: (base, state) => ({
    ...base,
    fontSize: "0.9rem",
    fontWeight: state.isSelected ? 500 : 400,
    color: state.isSelected ? "#6366f1" : "#334155",
    backgroundColor: state.isSelected ? "#eef2ff" : "transparent",
    borderRadius: "7px",
    padding: "9px 12px",
    cursor: "pointer",
    transition: "background-color 0.12s ease",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    "&::before": state.isSelected
      ? {
          content: '"✓"',
          fontSize: "0.75rem",
          color: "#6366f1",
          fontWeight: 700,
        }
      : {},
    "&:active": {
      backgroundColor: "#e0e7ff",
    },
  }),
  multiValue: (base) => ({
    ...base,
    backgroundColor: "#eef2ff",
    borderRadius: "6px",
    border: "1px solid #c7d2fe",
    padding: "1px 2px",
  }),
  multiValueLabel: (base) => ({
    ...base,
    color: "#4f46e5",
    fontSize: "0.8rem",
    fontWeight: 500,
    padding: "2px 6px",
  }),
  multiValueRemove: (base) => ({
    ...base,
    color: "#818cf8",
    borderRadius: "0 5px 5px 0",
    cursor: "pointer",
    "&:hover": {
      backgroundColor: "#c7d2fe",
      color: "#4338ca",
    },
    transition: "background-color 0.15s ease",
  }),
  valueContainer: (base) => ({
    ...base,
    padding: "2px 12px",
    gap: "4px",
  }),
  noOptionsMessage: (base) => ({
    ...base,
    color: "#94a3b8",
    fontSize: "0.875rem",
    padding: "12px",
    textAlign: "center",
  }),
  loadingMessage: (base) => ({
    ...base,
    color: "#94a3b8",
    fontSize: "0.875rem",
  }),
};
