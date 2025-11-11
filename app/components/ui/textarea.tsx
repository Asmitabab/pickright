"use client";
import React, { FC, ChangeEvent } from "react";

interface TextAreaProps {
  id: string;
  placeholder: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  label: string;
  rows?: number;
}

const TextArea: FC<TextAreaProps> = ({
  id,
  placeholder,
  value,
  onChange,
  label,
  rows = 4,
}) => (
  <div className="mb-4">
    <label htmlFor={id} className="block text-gray-700 text-sm font-bold mb-2">
      {label}
    </label>
    <textarea
      id={id}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      rows={rows}
      className="w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition duration-200"
    ></textarea>
  </div>
);

export default TextArea;

