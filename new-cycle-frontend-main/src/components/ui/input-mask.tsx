import * as React from "react";
import { IMaskInput } from "react-imask";
import { cn } from "@/lib/utils";

type MaskType = "phone";

interface InputMaskProps
  extends Omit<React.ComponentProps<"input">, "onChange"> {
  maskType: MaskType;
  value?: string;
  onChange?: (value: string) => void;
}

/**
 * Mask configurations for different input types
 */
const getMaskOptions = (maskType: MaskType) => {
  switch (maskType) {
    case "phone":
    default:
      // Dynamic mask that switches between landline and mobile
      return {
        mask: [
          { mask: "(00) 0000-0000" }, // Landline: 10 digits
          { mask: "(00) 00000-0000" }, // Mobile: 11 digits
        ],
      };
  }
};

const InputMask = React.forwardRef<HTMLInputElement, InputMaskProps>(
  ({ maskType, value, onChange, className, disabled, ...props }, ref) => {
    const maskOptions = getMaskOptions(maskType);

    return (
      <IMaskInput
        {...maskOptions}
        value={value || ""}
        unmask={true} // Remove mask characters - send only digits to backend
        onAccept={(value) => {
          if (onChange) {
            onChange(value);
          }
        }}
        inputRef={ref}
        disabled={disabled}
        className={cn(
          "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground dark:bg-input/30 border-input h-10 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
          "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
          className,
        )}
        {...props}
      />
    );
  },
);

InputMask.displayName = "InputMask";

export { InputMask };
export type { InputMaskProps, MaskType };
