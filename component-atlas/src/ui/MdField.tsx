// Google's Material Design 3 filled text field (@material/web, Apache-2.0), wrapped for React.
// The label sits inside the box and floats up when you type or focus.
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import "@material/web/textfield/filled-text-field.js";

type MdTextField = HTMLElement & { value: string; error: boolean; errorText: string; focus(): void };

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "md-filled-text-field": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & Record<string, unknown>;
    }
  }
}

/**
 * Material 3's filled text field as Google ships it (sizes, Roboto type, label motion,
 * error state), made borderless: no outline and no underline in any state, soft round
 * corners, our soft grey fill, and a neutral ink instead of the default purple.
 * Focus and errors still read from the label and the help line under the field.
 */
const look = {
  width: "100%",
  "--md-filled-text-field-container-shape": "16px",
  "--md-filled-text-field-container-color": "#f2f2f3",
  "--md-filled-text-field-active-indicator-height": "0px",
  "--md-filled-text-field-hover-active-indicator-height": "0px",
  "--md-filled-text-field-focus-active-indicator-height": "0px",
  "--md-filled-text-field-disabled-active-indicator-height": "0px",
  "--md-filled-text-field-active-indicator-color": "transparent",
  "--md-filled-text-field-hover-active-indicator-color": "transparent",
  "--md-filled-text-field-focus-active-indicator-color": "transparent",
  "--md-filled-text-field-error-active-indicator-color": "transparent",
  "--md-filled-text-field-error-hover-active-indicator-color": "transparent",
  "--md-filled-text-field-error-focus-active-indicator-color": "transparent",
  "--md-sys-color-primary": "#1d1b20",
  "--md-ref-typeface-plain": "Roboto, system-ui, sans-serif",
  "--md-ref-typeface-brand": "Roboto, system-ui, sans-serif",
} as React.CSSProperties;

export function MdField({
  label,
  value,
  onChange,
  error,
  hint,
  multiline,
  rows = 5,
  autoFocus,
  mono,
  inputRef,
  leading,
  onKeyDown,
  fill = "#f2f2f3",
  shape = 16,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  /** Shown under the field in red; the field turns red too. */
  error?: string | null;
  /** Grey help under the field when there's no error. */
  hint?: string;
  multiline?: boolean;
  rows?: number;
  autoFocus?: boolean;
  mono?: boolean;
  inputRef?: React.MutableRefObject<MdTextField | null>;
  /** Icon at the start of the box (Material's leading-icon slot). */
  leading?: ReactNode;
  onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
  fill?: string;
  /** Corner radius in px. */
  shape?: number;
}) {
  const ref = useRef<MdTextField | null>(null);
  const cb = useRef(onChange);
  cb.current = onChange;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (inputRef) inputRef.current = el;
    const on = () => cb.current(el.value);
    el.addEventListener("input", on);
    if (autoFocus) requestAnimationFrame(() => el.focus());
    return () => el.removeEventListener("input", on);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // keep the element in step with React's value, error and help text
  useEffect(() => {
    const el = ref.current;
    if (el && el.value !== value) el.value = value;
  }, [value]);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.error = !!error;
    el.errorText = error ?? "";
  }, [error]);

  return (
    <md-filled-text-field
      ref={ref}
      label={label}
      supporting-text={hint ?? ""}
      type={multiline ? "textarea" : "text"}
      rows={multiline ? String(rows) : undefined}
      spellcheck="false"
      onKeyDown={onKeyDown}
      style={{ ...look, "--md-filled-text-field-container-color": fill, "--md-filled-text-field-container-shape": `${shape}px`, ...(mono ? ({ "--md-filled-text-field-input-text-font": "'JetBrains Mono', ui-monospace, monospace", "--md-filled-text-field-input-text-size": "14px" } as React.CSSProperties) : null) } as React.CSSProperties}
    >
      {leading && <span slot="leading-icon" style={{ display: "grid", color: "#3a3a3c" }}>{leading}</span>}
    </md-filled-text-field>
  );
}
export type { MdTextField };
