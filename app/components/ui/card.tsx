"use client";
import React, { FC, ReactNode } from "react";

interface CardProps {
  children?: ReactNode; // <-- FIX: Added '?' to make children optional
  className?: string;
}

const Card: FC<CardProps> = ({ children, className = "" }) => (
  <div className={`bg-white shadow-2xl rounded-2xl p-8 w-full ${className}`}>
    {children}
  </div>
);

export default Card;