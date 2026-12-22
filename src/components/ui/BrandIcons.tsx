import { useId, type ComponentPropsWithoutRef } from "react";
import { SiAndroid } from "react-icons/si";

type BrandIconProps = ComponentPropsWithoutRef<"svg"> & {
  title?: string;
};

export function AndroidRobotLogo({ title, ...props }: BrandIconProps) {
  return (
    <SiAndroid
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      title={title}
      {...props}
    />
  );
}

export function AppleBrandLogo({ title, ...props }: BrandIconProps) {
  return (
    <svg
      viewBox="0 0 384 512"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      fill="currentColor"
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5c0 26.2 4.8 53.3 14.4 81.2 12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61-90-61.7-91.9zM262.1 104.5c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
    </svg>
  );
}

export function OrbitBrandLogo({ title, ...props }: BrandIconProps) {
  const gradientId = useId();
  return (
    <svg
      viewBox="0 -7 120 120"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <linearGradient id={gradientId} x1="-36" y1="-28" x2="36" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#9555FA" />
          <stop offset="0.5" stopColor="#655FFF" />
          <stop offset="1" stopColor="#339CFF" />
        </linearGradient>
      </defs>
      <g transform="translate(60 53) rotate(-27)" fill={`url(#${gradientId})`}>
        <path fillRule="evenodd" d="M-39 0A39 39 0 1 1 39 0Q0 10 -39 0Z
          M4 -29Q-1 -17 7 -8Q-6 -12 -16 -2Q-11 -14 -20 -23Q-7 -19 4 -29Z
          M-30 25Q0 33 30 25A39 39 0 0 1 -30 25Z" />
        <path d="M-43 -11C-90 3 -35 23 0 23S90 3 43 -11C69 4 24 11 0 11S-69 4 -43 -11Z" />
      </g>
    </svg>
  );
}
