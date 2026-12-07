"use client";

import React, { useState, KeyboardEvent } from "react";

interface ReactTagInputProps {
  tags: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}

const ReactTagInput: React.FC<ReactTagInputProps> = ({ tags, onChange, placeholder }) => {
  const [inputValue, setInputValue] = useState("");

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim() !== "") {
      e.preventDefault();
      if (!tags.includes(inputValue.trim())) {
        onChange([...tags, inputValue.trim()]);
      }
      setInputValue("");
    } else if (e.key === "Backspace" && inputValue === "" && tags.length > 0) {
      onChange(tags.slice(0, -1));
    }
  };

  const removeTag = (index: number) => {
    onChange(tags.filter((_, i) => i !== index));
  };

  return (
    <div className="border rounded-md p-2 flex flex-wrap gap-2 min-h-[45px] focus-within:ring-2 focus-within:ring-brand-400">
      {tags.map((tag, index) => (
        <div
          key={index}
          className="bg-brand-100 text-brand-800 px-2 py-1 rounded-full flex items-center gap-1"
        >
          <span>{tag}</span>
          <button
            type="button"
            className="bg-transparent text-brand-500 hover:text-brand-800"
            onClick={() => removeTag(index)}
          >
            ✕
          </button>
        </div>
      ))}
      <input
        type="text"
        className="flex-1 outline-none p-1 text-sm min-w-[120px]"
        placeholder={placeholder || "Ajouter..."}
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
      />
    </div>
  );
};

export default ReactTagInput;
