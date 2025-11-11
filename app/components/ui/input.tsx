"use client";
import React, { FC, ChangeEvent } from "react";

interface InputProps {
  id: string;
  type: string;
  placeholder: string;
  value: string | number;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  label: string;
  className?: string;
}

const Input: FC<InputProps> = ({
  id,
  type,
  placeholder,
  value,
  onChange,
  label,
  className = "",
}) => (
  <div className={`mb-4 ${className}`}>
    <label htmlFor={id} className="block text-gray-700 text-sm font-bold mb-2">
      {label}
    </label>
    <input
      id={id}
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full px-4 py-2 border rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition duration-200"
    />
  </div>
);

export default Input;

