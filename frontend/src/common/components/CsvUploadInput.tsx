"use client";

import { useRef } from "react";
import { FiUploadCloud } from "react-icons/fi";
import { MdClose } from "react-icons/md";

import { Input } from "@/common/components/Input";

interface Props {
  file: File | null;
  setFile: (file: File | null) => void;
  error?: any;
}

export default function CsvUploadInput({
  file,
  setFile,
  error,
}: Readonly<Props>) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="w-full flex flex-col gap-2">
      {/* Hidden actual input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        onChange={(e) => {
          const selectedFile = e.target.files?.[0];

          if (selectedFile) {
            setFile(selectedFile);
          }
        }}
      />

      {/* Visible UI */}
      <button
        onClick={() => fileInputRef.current?.click()}
        className="
          cursor-pointer rounded-xl border border-dashed
          transition-all duration-200
          hover:border-indigo-300 hover:bg-indigo-50/40
        "
      >
        <div className="pointer-events-none">
          <Input
            readOnly
            label=""
            value={file ? file.name : ""}
            placeholder=""
            className="hidden!"
            error={error}
          />
        </div>

        {/* Upload overlay */}
        <div className="flex items-center justify-center gap-2 pb-3 text-sm text-slate-500">
          <FiUploadCloud size={18} />
          <span>{file ? "Click to replace file" : "Upload CSV file"}</span>
        </div>
      </button>

      {/* Selected file preview */}
      {file && (
        <div
          className="
            flex items-center justify-between
            px-3 py-2 rounded-lg
            bg-green-50 border border-green-200
            animate-in fade-in slide-in-from-top-1 duration-200
          "
        >
          <div className="flex items-center gap-2 text-sm text-green-700">
            <FiUploadCloud size={16} />
            <span className="truncate max-w-72">{file.name}</span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setFile(null);

              if (fileInputRef.current) {
                fileInputRef.current.value = "";
              }
            }}
            className="
              text-green-600 hover:text-red-500
              transition-colors
            "
          >
            <MdClose size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
