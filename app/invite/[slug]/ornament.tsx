export function Ornament({
  motif,
  accentColor,
  primaryColor,
}: {
  motif: "laurel" | "floral" | "geometric" | "none";
  accentColor: string;
  primaryColor: string;
}) {
  if (motif === "none") return null;

  if (motif === "laurel") {
    return (
      <svg aria-hidden="true" viewBox="0 0 220 60" className="w-[220px] h-[60px]">
        <path d="M110 55 L110 10" stroke={accentColor} strokeWidth="1.5" fill="none" />
        <path d="M110 48 C95 44, 82 34, 78 18 C92 22, 104 30, 110 40" fill={primaryColor} opacity="0.85" />
        <path d="M110 38 C96 33, 84 24, 80 10 C94 13, 105 20, 110 29" fill={primaryColor} opacity="0.7" />
        <path d="M110 48 C125 44, 138 34, 142 18 C128 22, 116 30, 110 40" fill={primaryColor} opacity="0.85" />
        <path d="M110 38 C124 33, 136 24, 140 10 C126 13, 115 20, 110 29" fill={primaryColor} opacity="0.7" />
        <circle cx="110" cy="8" r="4" fill={accentColor} />
      </svg>
    );
  }

  if (motif === "floral") {
    return (
      <svg aria-hidden="true" viewBox="0 0 220 60" className="w-[220px] h-[60px]">
        <path d="M110 55 L110 25" stroke={accentColor} strokeWidth="1.5" fill="none" />
        <circle cx="110" cy="18" r="9" fill={primaryColor} opacity="0.85" />
        <circle cx="96" cy="24" r="7" fill={primaryColor} opacity="0.6" />
        <circle cx="124" cy="24" r="7" fill={primaryColor} opacity="0.6" />
        <circle cx="88" cy="34" r="5" fill={accentColor} opacity="0.8" />
        <circle cx="132" cy="34" r="5" fill={accentColor} opacity="0.8" />
        <circle cx="110" cy="18" r="3" fill={accentColor} />
      </svg>
    );
  }

  return (
    <svg aria-hidden="true" viewBox="0 0 220 40" className="w-[220px] h-[40px]">
      <path d="M50 30 L75 10 L100 30 L125 10 L150 30" stroke={accentColor} strokeWidth="1.5" fill="none" />
      <rect x="100" y="20" width="12" height="12" transform="rotate(45 106 26)" fill={primaryColor} />
    </svg>
  );
}

export function Divider({ color }: { color: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 200 20" className="w-40 h-5">
      <path d="M0 10 L85 10" stroke={color} strokeWidth="1" />
      <rect x="95" y="5" width="10" height="10" transform="rotate(45 100 10)" fill={color} />
      <path d="M115 10 L200 10" stroke={color} strokeWidth="1" />
    </svg>
  );
}
