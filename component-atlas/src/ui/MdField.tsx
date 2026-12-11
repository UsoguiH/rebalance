// Google's Material Design 3 text field (@material/web, Apache-2.0), wrapped for React.
// The label sits inside the box and floats up when you type or focus.
import { useEffect, useRef } from "react";
import "@material/web/textfield/filled-text-field.js";
import { FONT } from "./kit";

type MdTextField = HTMLElement & { value: string; error: boolean; errorText: string; focus(): void };

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "md-filled-text-field": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & Record<string, unknown>;
    }
  }
}

/** Our look on Material's field: soft grey, rounded, black when focused, large type. */
const look = {
  width: "100%",
  "--md-sys-color-primary": "#111111",
  "--md-filled-text-field-container-color": "#f2f2f3",
  "--md-filled-text-field-container-shape-start-start": "18px",
  "--md-filled-text-field-container-shape-start-end": "18px",
  "--md-filled-text-field-container-shape-end-start": "6px",
  "--md-filled-text-field-container-shape-end-end": "6px",
  "--md-filled-text-field-active-indicator-color": "transparent",
  "--md-filled-text-field-hover-active-indicator-color": "#c7c7cc",
  "--md-filled-text-field-focus-active-indicator-color": "#111111",
  "--md-filled-text-field-focus-active-indicator-height": "3px",
  "--md-filled-text-field-hover-state-layer-color": "#000",
  "--md-filled-text-field-hover-state-layer-opacity": "0.03",
  "--md-filled-text-field-label-text-color": "#6e6e73",
  "--md-filled-text-field-focus-label-text-color": "#111111",
  "--md-filled-text-field-input-text-color": "#111111",
  "--md-filled-text-field-caret-color": "#111111",
  "--md-filled-text-field-focus-caret-color": "#111111",
  "--md-filled-text-field-label-text-font": FONT,
  "--md-filled-text-field-input-text-font": FONT,
  "--md-filled-text-field-supporting-text-font": FONT,
  "--md-filled-text-field-label-text-size": "18px",
  "--md-filled-text-field-label-text-populated-size": "13px",
  "--md-filled-text-field-input-text-size": "18px",
  "--md-filled-text-field-supporting-text-size": "15px",
  "--md-filled-text-field-leading-space": "20px",
  "--md-filled-text-field-trailing-space": "20px",
  "--md-filled-text-field-top-space": "18px",
  "--md-filled-text-field-bottom-space": "18px",
  "--md-filled-text-field-with-label-top-space": "12px",
  "--md-filled-text-field-with-label-bottom-space": "12px",
  "--md-filled-text-field-error-active-indicator-color": "#d93025",
  "--md-filled-text-field-error-focus-active-indicator-color": "#d93025",
  "--md-filled-text-field-error-label-text-color": "#d93025",
  "--md-filled-text-field-error-focus-label-text-color": "#d93025",
  "--md-filled-text-field-error-supporting-text-color": "#d93025",
  "--md-filled-text-field-error-focus-supporting-text-color": "#d93025",
  "--md-filled-text-field-error-focus-caret-color": "#d93025",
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
      style={{ ...look, ...(mono ? ({ "--md-filled-text-field-input-text-font": "'JetBrains Mono', ui-monospace, monospace", "--md-filled-text-field-input-text-size": "14px" } as React.CSSProperties) : null) }}
    />
  );
}
export type { MdTextField };
