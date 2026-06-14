import { useEffect, useRef, useState } from "react";

/** Respektiert die Reduced-Motion-Präferenz des Nutzers. */
function usePrefersReducedMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduce(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduce;
}

/** Tweent eine Zahl von ihrem vorherigen Wert auf das Ziel (Ease-out-Cubic). */
function useCountUp(target: number, duration = 680): number {
  const [val, setVal] = useState(target);
  const fromRef = useRef(0); // Erststart: von 0 hochzählen
  const startedRef = useRef(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const from = startedRef.current ? fromRef.current : 0;
    startedRef.current = true;
    const t0 = performance.now();
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);

    const tick = (now: number) => {
      const p = Math.min((now - t0) / duration, 1);
      const cur = from + (target - from) * ease(p);
      fromRef.current = cur;
      setVal(cur);
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration]);

  return val;
}

interface Parsed {
  value: number;
  decimals: number;
  prefix: string;
  suffix: string;
}

/**
 * Findet die erste Zahl in einem formatierten String und erkennt das Format.
 * Unterscheidet de-DE-Tausenderpunkte ("313.217") von einem Dezimalpunkt aus
 * `toFixed()` ("2.61") — sonst würde aus "2.61×" fälschlich "261×".
 */
function parse(text: string): Parsed | null {
  const m = text.match(/\d[\d.,]*\d|\d/);
  if (!m || m.index === undefined) return null;
  const raw = m[0];
  let value: number;
  let decimals: number;

  if (raw.includes(",")) {
    // de-DE: Punkt = Tausender, Komma = Dezimal ("1.234,56")
    decimals = raw.split(",")[1].length;
    value = parseFloat(raw.replace(/\./g, "").replace(",", "."));
  } else if (raw.includes(".")) {
    const parts = raw.split(".");
    const last = parts[parts.length - 1];
    if (parts.length === 2 && last.length <= 2) {
      // Dezimalpunkt aus toFixed() ("2.61")
      decimals = last.length;
      value = parseFloat(raw);
    } else {
      // de-DE-Tausenderpunkte ("313.217", "1.234.567")
      decimals = 0;
      value = parseFloat(raw.replace(/\./g, ""));
    }
  } else {
    decimals = 0;
    value = parseFloat(raw);
  }

  if (Number.isNaN(value)) return null;
  return {
    value,
    decimals,
    prefix: text.slice(0, m.index),
    suffix: text.slice(m.index + raw.length),
  };
}

function Counter({ value, decimals, prefix, suffix }: Parsed) {
  const reduce = usePrefersReducedMotion();
  const animated = useCountUp(value);
  const shown = reduce ? value : animated;
  const num = shown.toLocaleString("de-DE", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  return (
    <>
      {prefix}
      {num}
      {suffix}
    </>
  );
}

/**
 * Zeigt einen formatierten Wert mit sanftem Hochzähl-Effekt. Nicht-numerische
 * Werte ("—", "Thesaurierend") werden unverändert ausgegeben, sodass der
 * Aufrufer denselben formatierten String wie bisher übergeben kann.
 */
export function AnimatedNumber({ text }: { text: string }) {
  const parsed = parse(text);
  if (!parsed) return <>{text}</>;
  return <Counter {...parsed} />;
}
