import * as React from "react";
import { CalendarDays } from "lucide-react";
import { cn } from "@/utils/cn";
import { dmyToISO, formatDMY, isoToDMY, maskDMY } from "@/utils/date";

interface DateFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "min" | "type"> {
  value?: string;
  onChange: (value: string) => void;
  /** Earliest selectable date. */
  min?: Date;
}

/**
 * Date input that always uses DD/MM/YYYY, regardless of the visitor's browser
 * language. Type the date (slashes are added automatically) or pick it from
 * the calendar button, which opens the device's native date picker.
 */
export const DateField = React.forwardRef<HTMLInputElement, DateFieldProps>(
  ({ value = "", onChange, min, className, disabled, ...props }, ref) => {
    const pickerRef = React.useRef<HTMLInputElement>(null);

    const openPicker = () => {
      const el = pickerRef.current;
      if (!el) return;
      try {
        el.showPicker();
      } catch {
        el.focus();
        el.click();
      }
    };

    return (
      <div className="relative">
        <input
          ref={ref}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="DD/MM/YYYY"
          maxLength={10}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(maskDMY(e.target.value))}
          className={cn(
            "h-11 w-full rounded-xl border border-line bg-ivory pr-12 pl-3.5 text-[0.92rem] text-ink tabular-nums placeholder:text-muted/70 transition-colors focus-visible:border-cocoa focus-visible:ring-2 focus-visible:ring-cocoa/15 focus-visible:outline-none disabled:opacity-60 aria-[invalid=true]:border-danger aria-[invalid=true]:ring-danger/10",
            className,
          )}
          {...props}
        />
        <button
          type="button"
          onClick={openPicker}
          disabled={disabled}
          aria-label="Choose date from calendar"
          className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 place-items-center rounded-full text-cocoa transition hover:bg-blush-soft"
        >
          <CalendarDays className="size-[1.1rem]" aria-hidden />
        </button>
        {/* Hidden native picker, anchored under the calendar button. */}
        <input
          ref={pickerRef}
          type="date"
          tabIndex={-1}
          aria-hidden
          min={min ? dmyToISO(formatDMY(min)) : undefined}
          value={dmyToISO(value)}
          onChange={(e) => e.target.value && onChange(isoToDMY(e.target.value))}
          className="pointer-events-none absolute right-2 bottom-0 h-0 w-8 opacity-0"
        />
      </div>
    );
  },
);
DateField.displayName = "DateField";
