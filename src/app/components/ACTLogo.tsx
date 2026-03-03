export function ACTLogo({ className = "h-16 w-auto" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 800 280" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* ACT Text */}
      <text
        x="30"
        y="180"
        fontFamily="Bookman, Georgia, serif"
        fontSize="140"
        fontWeight="600"
        fontStyle="italic"
        fill="white"
        letterSpacing="8"
      >
        ACT
      </text>
      
      {/* INTERNATIONAL EDUCATIONAL FOUNDATION */}
      <text
        x="10"
        y="245"
        fontFamily="Arial, sans-serif"
        fontSize="12"
        fontWeight="600"
        fill="white"
        letterSpacing="2"
      >
        INTERNATIONAL EDUCATIONAL FOUNDATION
      </text>
      
      {/* Vertical divider */}
      <line x1="480" y1="40" x2="480" y2="240" stroke="white" strokeWidth="4" />
      
      {/* SENIOR HIGH SCHOOL */}
      <text
        x="520"
        y="100"
        fontFamily="Arial, sans-serif"
        fontSize="64"
        fontWeight="bold"
        fill="white"
        letterSpacing="3"
      >
        SENIOR
      </text>
      <text
        x="520"
        y="170"
        fontFamily="Arial, sans-serif"
        fontSize="64"
        fontWeight="bold"
        fill="white"
        letterSpacing="3"
      >
        HIGH
      </text>
      <text
        x="520"
        y="240"
        fontFamily="Arial, sans-serif"
        fontSize="64"
        fontWeight="bold"
        fill="white"
        letterSpacing="3"
      >
        SCHOOL
      </text>
    </svg>
  );
}