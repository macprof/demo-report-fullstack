import React from "react";

interface InputProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  placeholder?: string;
}

export function Input({
  placeholder = "Enter your question...",
  className = "",
  ...props
}: InputProps) {
  return (
    <textarea
      placeholder={placeholder}
      className={`w-full px-3 py-3 rounded-lg border border-gray-700 bg-gray-950 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent resize-none cursor-text text-sm ${className}`}
      style={{ pointerEvents: "auto" }}
      {...props}
    />
  );
}
