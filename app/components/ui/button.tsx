"use client";
import React, { FC, ReactNode, ButtonHTMLAttributes } from "react";

// --- FIX: Extend native React button attributes ---
// This automatically gives you 'onClick', 'type', 'disabled', 'title', etc.
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger" | "success";
  fullWidth?: boolean;
}

const Button: FC<ButtonProps> = ({
  children,
  onClick,
  type = "button",
  variant = "primary",
  fullWidth = true,
  className = "",
  disabled = false,
  ...rest // <-- NEW: Capture all other props (like 'title')
}) => {
  const baseClasses = `font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition-all duration-300 transform ${
    fullWidth ? "w-full" : ""
  } ${disabled ? "opacity-50 cursor-not-allowed" : "hover:-translate-y-0.5 hover:scale-105"}`;
  
  const variantClasses = {
    primary:
      "bg-slate-800 hover:bg-slate-900 text-white shadow-md hover:shadow-lg",
    secondary:
      "bg-gray-200 hover:bg-gray-300 text-gray-800 border border-gray-300",
    danger: "bg-red-500 hover:bg-red-600 text-white shadow-md hover:shadow-lg",
    success:
      "bg-green-500 hover:bg-green-600 text-white shadow-md hover:shadow-lg",
  };
  
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      {...rest} // <-- FIX: Spread the rest of the props here
    >
      {children}
    </button>
  );
};

export default Button;