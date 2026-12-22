import Image from "next/image";

type Props = {
  src: string;
  version?: number;
  alt: string;
  width: number;
  height: number;
  className: string;
  fetchPriority?: "high";
};

export function CharacterScene({ src, version = 2, alt, width, height, className, fetchPriority }: Props) {
  // Separate URLs let browsers switch cached SVGs when the motion preference changes.
  return (
    <picture className={`block overflow-hidden ${className}`}>
      <source media="(prefers-reduced-motion: no-preference)" srcSet={`${src}?motion=${version}#play`} />
      <Image
        src={`${src}?v=${version}#still`}
        alt={alt}
        width={width}
        height={height}
        fetchPriority={fetchPriority}
        unoptimized
        className="block h-auto w-full"
      />
    </picture>
  );
}
