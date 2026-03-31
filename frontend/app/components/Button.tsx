import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  icon?: IconDefinition;
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  icon,
  children,
  className = "",
  disabled = false,
  ...props
}: ButtonProps) {
  const baseClasses =
    "px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2 justify-center text-sm disabled:opacity-50 disabled:cursor-not-allowed";

  const variantClasses = {
    primary:
      "bg-purple-600 text-white hover:bg-purple-700 active:bg-purple-800 disabled:hover:bg-purple-600",
    secondary:
      "bg-transparent border border-gray-700 text-gray-300 hover:bg-gray-900 active:bg-gray-800 disabled:hover:bg-transparent",
    ghost:
      "bg-transparent text-gray-400 hover:bg-gray-900 active:bg-gray-800 disabled:hover:bg-transparent",
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {icon && <FontAwesomeIcon icon={icon} className="w-3.5 h-3.5" />}
      {children}
    </button>
  );
}
