import { useState } from "react";
import { AnimatedNumber } from "./animated-number";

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
      <div className={`sval ${tone ?? ""}`}>
        <AnimatedNumber text={value} />
      </div>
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
