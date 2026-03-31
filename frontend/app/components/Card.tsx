import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`bg-gray-900 rounded-xl border border-gray-800 ${className}`}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  icon?: IconDefinition;
  title: string;
  subtitle?: string;
}

export function CardHeader({ icon, title, subtitle }: CardHeaderProps) {
  return (
    <div className="p-8 border-b border-gray-800 flex items-start gap-4">
      {icon && (
        <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <FontAwesomeIcon icon={icon} className="w-5 h-5 text-white" />
        </div>
      )}
      <div>
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}
