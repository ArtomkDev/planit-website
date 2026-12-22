import type { Icon } from "@phosphor-icons/react";
import { useId } from "react";

// A pair of icons tiles the original 38px checkerboard at any card size.
export function SubjectPattern({ icon: SubjectIcon, color = "currentColor", className }: {
  icon: Icon;
  color?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <svg aria-hidden="true" width="100%" height="100%" className={className}>
      <defs>
        <pattern id={id} width="76" height="76" x="-20" y="-20" patternUnits="userSpaceOnUse">
          {[19, 57].map(center => (
            <g key={center} transform={`translate(${center} ${center}) rotate(-12) translate(-9 -9)`}>
              <SubjectIcon size={18} color={color} weight="regular" />
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
