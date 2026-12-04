import type { ReactNode } from "react";

type EyebrowProps = { index?: string; light?: boolean; center?: boolean; children: ReactNode };

export function Eyebrow({ index, light = false, center = false, children }: EyebrowProps) {
  const classes = ["eyebrow", light && "eyebrow--light", center && "eyebrow--center"].filter(Boolean).join(" ");
  return (
    <p className={classes}>
      {index && (
        <span className="eyebrow__index" aria-hidden="true">
          {index}
        </span>
      )}
      {children}
    </p>
  );
}
