// Google's Material Design 3 outlined text field (@material/web, Apache-2.0), wrapped for React.
// The label sits inside the box and, on focus or once there's text, rises onto the box's top edge.
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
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
 * Material 3's outlined text field as Google ships it (sizes, Roboto type, the label's rise
 * onto the top edge, error state), made borderless: the outline is invisible in every state
 * and the box gets our soft grey fill (painted inside its shadow root, see `fillSheet`).
 */
const look = {
  width: "100%",
  "--md-outlined-text-field-outline-width": "0px",
  "--md-outlined-text-field-hover-outline-width": "0px",
  "--md-outlined-text-field-focus-outline-width": "0px",
  "--md-outlined-text-field-outline-color": "transparent",
  "--md-outlined-text-field-hover-outline-color": "transparent",
  "--md-outlined-text-field-focus-outline-color": "transparent",
  "--md-outlined-text-field-error-outline-color": "transparent",
  "--md-outlined-text-field-error-hover-outline-color": "transparent",
  "--md-outlined-text-field-error-focus-outline-color": "transparent",
  "--md-outlined-text-field-disabled-outline-color": "transparent",
  "--md-sys-color-primary": "#1d1b20",
  "--md-ref-typeface-plain": "Roboto, system-ui, sans-serif",
  "--md-ref-typeface-brand": "Roboto, system-ui, sans-serif",
} as React.CSSProperties;

// The outlined field has no fill token; this paints one behind the box (not the help text).
let fillSheet: CSSStyleSheet | null = null;
async function paintFill(el: HTMLElement) {
  await (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete;
  const field = el.shadowRoot?.querySelector("md-outlined-field") as (HTMLElement & { updateComplete?: Promise<unknown> }) | null;
  if (!field?.shadowRoot) return;
  await field.updateComplete;
  if (!fillSheet) {
    fillSheet = new CSSStyleSheet();
    fillSheet.replaceSync(".container-overflow{background:var(--atlas-field-fill,#f2f2f3)}");
  }
  const root = field.shadowRoot;
  if (!root.adoptedStyleSheets.includes(fillSheet)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, fillSheet];
}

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
    void paintFill(el);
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
      onKeyDown={onKeyDown}
      style={{ ...look, "--atlas-field-fill": fill, "--md-outlined-text-field-container-shape": `${shape}px`, ...(mono ? ({ "--md-outlined-text-field-input-text-font": "'JetBrains Mono', ui-monospace, monospace", "--md-outlined-text-field-input-text-size": "14px" } as React.CSSProperties) : null) } as React.CSSProperties}
    >
      {leading && <span slot="leading-icon" style={{ display: "grid", color: "#3a3a3c" }}>{leading}</span>}
    </md-outlined-text-field>
  );
}
export type { MdTextField };
