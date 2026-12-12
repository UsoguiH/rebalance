// A plain text field: a small label above a soft grey rounded box, which turns white with a
// dark ring while you type. Red ring and red text under it for errors, grey help text otherwise.
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { FONT } from "./kit";

type MdTextField = HTMLInputElement | HTMLTextAreaElement;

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
  fill,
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
  /** Icon at the start of the box. */
  leading?: ReactNode;
  onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
  /** Box colour at rest (default soft grey). */
  fill?: string;
  /** Corner radius in px. */
  shape?: number;
}) {
  const ref = useRef<MdTextField | null>(null);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (inputRef) inputRef.current = ref.current;
    if (autoFocus) requestAnimationFrame(() => ref.current?.focus());
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ring = error ? "0 0 0 1.5px #d93025" : focus ? "0 0 0 1.5px #111" : "none";
  const text: React.CSSProperties = {
    flex: 1,
    minWidth: 0,
    border: "none",
    outline: "none",
    background: "none",
    padding: multiline ? "14px 0" : 0,
    height: multiline ? undefined : 52,
    resize: "vertical",
    fontFamily: mono ? "'JetBrains Mono', ui-monospace, monospace" : FONT,
    fontSize: mono ? 14 : 16,
    lineHeight: mono ? 1.55 : 1.4,
    color: "#111",
    caretColor: "#111",
  };
  const common = {
    value,
    "aria-label": label,
    "aria-invalid": !!error,
    spellCheck: false,
    onChange: (e: React.ChangeEvent<MdTextField>) => onChange(e.target.value),
    onFocus: () => setFocus(true),
    onBlur: () => setFocus(false),
    onKeyDown,
  };
  return (
    <label style={{ display: "block", width: "100%", fontFamily: FONT }}>
      <span style={{ display: "block", fontSize: 14, fontWeight: 500, color: error ? "#d93025" : "#55555a", margin: "0 0 8px 4px" }}>{label}</span>
      <span
        style={{
          display: "flex",
          alignItems: multiline ? "flex-start" : "center",
          gap: 10,
          padding: "0 16px",
          borderRadius: shape,
          background: focus || error ? "#fff" : (fill ?? "#f3f3f3"),
          boxShadow: ring,
          transition: "background .12s ease, box-shadow .12s ease",
        }}
      >
        {leading && <span style={{ display: "grid", color: "#55555a", paddingTop: multiline ? 15 : 0 }}>{leading}</span>}
        {multiline ? (
          <textarea ref={(el) => void (ref.current = el)} rows={rows} {...common} style={text} />
        ) : (
          <input ref={(el) => void (ref.current = el)} type="text" autoComplete="off" {...common} style={text} />
        )}
      </span>
      {(error || hint) && <span style={{ display: "block", margin: "7px 0 0 4px", fontSize: 13, lineHeight: 1.4, color: error ? "#d93025" : "#8e8e93" }}>{error || hint}</span>}
    </label>
  );
}
export type { MdTextField };
