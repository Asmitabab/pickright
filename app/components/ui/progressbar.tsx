"use client";
import React, { FC } from "react";

interface ProgressBarProps {
  value: number;
  color?: string;
}

const ProgressBar: FC<ProgressBarProps> = ({
  value,
  color = "bg-slate-500",
}) => (
  <div className="w-full bg-gray-200 rounded-full h-2.5">
    <div
      className={`${color} h-2.5 rounded-full`}
      style={{ width: `${value}%` }}
    ></div>
  </div>
);

export default ProgressBar;

