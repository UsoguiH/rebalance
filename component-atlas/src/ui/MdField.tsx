// Google's Material Design 3 outlined text field (@material/web, Apache-2.0), wrapped for React.
// The label sits inside the box and floats up into the outline when you type or focus.
import { useEffect, useRef } from "react";
import "@material/web/textfield/outlined-text-field.js";

type MdTextField = HTMLElement & { value: string; error: boolean; errorText: string; focus(): void };

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "md-outlined-text-field": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & Record<string, unknown>;
    }
  }
}

/**
 * Material 3's outlined text field exactly as Google ships it (its sizes, Roboto type,
 * error red and label motion), with two changes: soft round corners instead of 4px,
 * and a neutral ink in place of the default purple so it sits in our black-and-white UI.
 */
const look = {
  width: "100%",
  "--md-outlined-text-field-container-shape": "16px",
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
    <md-outlined-text-field
      ref={ref}
      label={label}
      supporting-text={hint ?? ""}
      type={multiline ? "textarea" : "text"}
      rows={multiline ? String(rows) : undefined}
      spellcheck="false"
      style={{ ...look, ...(mono ? ({ "--md-outlined-text-field-input-text-font": "'JetBrains Mono', ui-monospace, monospace", "--md-outlined-text-field-input-text-size": "14px" } as React.CSSProperties) : null) }}
    />
  );
}
export type { MdTextField };
