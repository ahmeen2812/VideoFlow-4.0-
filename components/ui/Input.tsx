import React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  label?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", error, label, id, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label htmlFor={id} className="block text-xs font-semibold uppercase tracking-wider text-[#737373]">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={`w-full h-10 px-3 py-2 bg-[#FFFFFF] border rounded text-sm text-[#171717] placeholder-[#737373] transition-colors focus:outline-none focus:ring-1 focus:ring-[#171717] focus:border-[#171717] disabled:opacity-50 ${
            error ? "border-[#B91C1C]" : "border-[#E5E5E5]"
          } ${className}`}
          {...props}
        />
        {error && <p className="text-xs text-[#B91C1C]">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
