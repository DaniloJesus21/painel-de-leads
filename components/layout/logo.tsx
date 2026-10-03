export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="40" height="40" rx="10" fill="#4F46E5" />
      <rect x="11" y="19" width="3.5" height="10" rx="1.75" fill="#fff" />
      <rect x="18.25" y="13" width="3.5" height="16" rx="1.75" fill="#fff" />
      <rect x="25.5" y="17" width="3.5" height="12" rx="1.75" fill="#fff" />
      <circle cx="30" cy="11" r="2.5" fill="#F59E0B" />
    </svg>
  );
}
