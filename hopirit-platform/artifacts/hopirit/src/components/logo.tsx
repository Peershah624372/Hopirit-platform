export function HopiritLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dims = size === "lg" ? 56 : size === "md" ? 32 : 22;
  const textSize = size === "lg" ? "text-4xl" : size === "md" ? "text-xl" : "text-base";

  return (
    <div className="flex items-center gap-3">
      <svg
        width={dims}
        height={dims}
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="56" height="56" rx="4" fill="#DC2626" />
        <rect x="16" y="16" width="24" height="24" rx="2" fill="#991B1B" />
        <rect x="22" y="22" width="12" height="12" rx="1" fill="#DC2626" />
      </svg>
      <span
        className={`font-mono font-bold tracking-widest text-white ${textSize}`}
        style={{ fontFamily: "'Space Mono', monospace", letterSpacing: "0.15em" }}
      >
        HOPIRIT
      </span>
    </div>
  );
}
