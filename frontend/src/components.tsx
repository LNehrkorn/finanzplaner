import { useState } from "react";

// ── Formatierung ─────────────────────────────────────────────────────────────

export function fmt(n: number): string {
  if (n >= 1e6)
    return (n / 1e6).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " Mio. €";
  if (n >= 1e3) return Math.round(n).toLocaleString("de-DE") + " €";
  return n.toLocaleString("de-DE", { maximumFractionDigits: 0 }) + " €";
}

export function fmtFull(n: number): string {
  return Math.round(n).toLocaleString("de-DE") + " €";
}

export function pctOf(a: number, b: number): string {
  return b > 0 ? ((a / b) * 100).toFixed(1).replace(".", ",") + " %" : "—";
}

export const MONTH_NAMES = ["Jan", "Feb", "Mär", "Apr", "Mai", "Jun", "Jul", "Aug", "Sep", "Okt", "Nov", "Dez"];

/** Label für eine Chart-Zeile: bei Monats-/Quartalsschritten Monatsangabe. */
export function rowLabel(month: number, stepMonths: number): string {
  if (month === 0) return "Start";
  if (stepMonths >= 12) return `Jahr ${month / 12}`;
  const y = Math.floor(month / 12);
  const m = month % 12;
  if (m === 0) return `Jahr ${y}`;
  return y > 0 ? `J${y} M${m}` : `Monat ${m}`;
}

// ── Kleine Bausteine ─────────────────────────────────────────────────────────

interface NumFieldProps {
  label?: string;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
  step?: number;
  min?: number;
  max?: number;
  hint?: React.ReactNode;
}

export function NumField({ label, value, onChange, suffix, step, min, max, hint }: NumFieldProps) {
  return (
    <div className="field">
      {label && <label>{label}</label>}
      <div className="input-wrap">
        <input
          type="number"
          value={Number.isFinite(value) ? value : 0}
          step={step}
          min={min}
          max={max}
          onChange={(e) => onChange(Number(e.target.value) || 0)}
        />
        {suffix && <span className="sfx">{suffix}</span>}
      </div>
      {hint && <div className="hint">{hint}</div>}
    </div>
  );
}

interface RangeFieldProps {
  label?: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  display: string;
}

export function RangeField({ label, value, onChange, min, max, step, display }: RangeFieldProps) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div className="field">
      {label && <label>{label}</label>}
      <div className="range-wrap">
        <input
          type="range"
          min={min}
          max={max}
          step={step ?? 1}
          value={value}
          style={{ ["--fill" as string]: `${fill}%` }}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        <span className="range-val">{display}</span>
      </div>
    </div>
  );
}

export function Check({ label, checked, onChange }: { label: React.ReactNode; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

interface ToggleProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}

export function Toggle<T extends string>({ options, value, onChange }: ToggleProps<T>) {
  return (
    <div className="tg">
      {options.map((o) => (
        <button key={o.value} type="button" className={value === o.value ? "on" : ""} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Collapsible({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={`panel ${open ? "sec-open" : ""}`}>
      <div className="sec-title sec-collapsible" onClick={() => setOpen(!open)}>
        {title} <span className="sec-chevron">▸</span>
      </div>
      {open && <div className="sec-body">{children}</div>}
    </section>
  );
}

export function Stat({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="stat">
      <div className="slbl">{label}</div>
      <div className={`sval ${tone ?? ""}`}>{value}</div>
    </div>
  );
}

export function RiskDots({ level }: { level: number }) {
  return (
    <span className="risk-dots" title={`Risiko ${level}/5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <i key={i} className={i <= level ? "on" : ""} />
      ))}
    </span>
  );
}
