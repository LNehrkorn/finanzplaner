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
          style={suffix ? { paddingRight: `${suffix.length * 7 + 16}px` } : undefined}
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
