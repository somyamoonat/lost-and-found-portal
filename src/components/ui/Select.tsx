import React from "react";
import * as RadixSelect from "@radix-ui/react-select";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
}

interface SelectProps {
  label?: string;
  ariaLabel?: string;
  value: string;
  onValueChange: (val: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  variant?: "default" | "inline";
  align?: "start" | "center" | "end";
  className?: string;
  triggerClassName?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  ariaLabel,
  value,
  onValueChange,
  options,
  placeholder = "Select an option",
  disabled = false,
  variant = "default",
  align = "start",
  className,
  triggerClassName,
}) => {
  return (
    <div className={cn(variant === "default" ? "w-full space-y-1.5" : "inline-block", className)}>
      {label && (
        <label className="block text-[14px] font-medium text-ink leading-tight select-none">
          {label}
        </label>
      )}

      <RadixSelect.Root
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
      >
        <RadixSelect.Trigger
          aria-label={ariaLabel || label || placeholder}
          className={cn(
            "group inline-flex items-center justify-between gap-2 outline-none transition-colors cursor-pointer select-none",
            variant === "default"
              ? "w-full h-10 px-3 py-2 text-[13px] font-medium bg-paper text-ink rounded-[4px] border border-line hover:border-ink/40 focus-visible:border-campus-green focus-visible:ring-2 focus-visible:ring-campus-green focus-visible:ring-offset-2"
              : "h-10 px-3 text-[13px] font-medium text-ink bg-transparent hover:text-campus-green rounded-[4px] focus-visible:ring-2 focus-visible:ring-campus-green",
            disabled && "bg-[#F5F3EE] text-ink-muted/60 cursor-not-allowed opacity-75 shadow-none",
            triggerClassName
          )}
        >
          <span className="truncate">
            <RadixSelect.Value placeholder={placeholder} />
          </span>
          <RadixSelect.Icon asChild>
            <ChevronDown
              className="w-3.5 h-3.5 text-ink-muted shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180 group-hover:text-ink"
              strokeWidth={1.5}
            />
          </RadixSelect.Icon>
        </RadixSelect.Trigger>

        <RadixSelect.Portal>
          <RadixSelect.Content
            position="popper"
            align={align}
            sideOffset={8}
            className={cn(
              "z-50 min-w-[210px] max-w-[300px] overflow-hidden bg-surface text-ink rounded-[6px] border border-line shadow-elevated",
              "animate-in fade-in-0 zoom-in-95 duration-150"
            )}
          >
            <RadixSelect.Viewport className="p-1.5 max-h-72 overflow-y-auto space-y-0.5">
              {options.map((opt) => (
                <RadixSelect.Item
                  key={opt.value}
                  value={opt.value}
                  className={cn(
                    "relative flex w-full cursor-pointer select-none items-center rounded-[4px] py-2 pl-8 pr-3 text-[13px] outline-none transition-colors",
                    "text-ink hover:bg-paper focus:bg-paper data-[state=checked]:bg-paper data-[state=checked]:font-semibold",
                    "data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
                  )}
                >
                  <span className="absolute left-2.5 flex h-3.5 w-3.5 items-center justify-center text-campus-green">
                    <RadixSelect.ItemIndicator>
                      <Check className="h-3.5 w-3.5" strokeWidth={2} />
                    </RadixSelect.ItemIndicator>
                  </span>
                  <div className="flex flex-col min-w-0">
                    <RadixSelect.ItemText>{opt.label}</RadixSelect.ItemText>
                    {opt.description && (
                      <span className="text-[11px] text-ink-muted truncate">{opt.description}</span>
                    )}
                  </div>
                </RadixSelect.Item>
              ))}
            </RadixSelect.Viewport>
          </RadixSelect.Content>
        </RadixSelect.Portal>
      </RadixSelect.Root>
    </div>
  );
};
