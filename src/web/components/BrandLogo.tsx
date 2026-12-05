interface BrandLogoProps {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  darkText?: boolean;
  className?: string;
}

export function BrandLogo({
  size = "sm",
  showWordmark = true,
  darkText = false,
  className = "",
}: BrandLogoProps) {
  const px = size === "lg" ? 44 : size === "md" ? 36 : 32;
  const textClass =
    size === "lg"
      ? "text-[20px]"
      : size === "md"
        ? "text-[17px]"
        : "text-[16px]";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <picture className="shrink-0">
        <source
          type="image/webp"
          srcSet="/logo-256.webp 1x, /logo-512.webp 2x"
        />
        <img
          src="/logo-128.png"
          srcSet="/logo-64.png 64w, /logo-128.png 128w, /logo-256.png 256w"
          sizes={`${px}px`}
          width={px}
          height={px}
          alt="BeverlyFlow"
          className="rounded-xl object-contain block"
          decoding="async"
        />
      </picture>
      {showWordmark && (
        <span
          className={`${textClass} font-bold tracking-[-0.02em] ${
            darkText ? "text-[#0d0d0d]" : "text-white"
          }`}
        >
          BeverlyFlow
        </span>
      )}
    </span>
  );
}
