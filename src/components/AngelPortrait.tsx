export function AngelPortrait({
  src,
  alt,
  size = "md",
}: {
  src: string;
  alt: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <div className={`angel-portrait angel-portrait-${size}`}>
      <div className="angel-halo" aria-hidden="true" />
      <svg className="angel-wing angel-wing-left" viewBox="0 0 140 110" aria-hidden="true">
        <path
          d="M132 62c-22-4-38-18-46-40-4 14-14 24-28 30 10 4 18 12 22 24 4-8 12-14 24-16 10-2 20 0 28 2z"
          fill="#fff8e8"
          stroke="#e0c98a"
          strokeWidth="2"
        />
        <path
          d="M118 70c-20 2-34-6-44-22-2 12-10 20-22 26 12 2 20 10 24 22 6-10 16-16 28-18 6-1 10-4 14-8z"
          fill="#f4ead0"
          stroke="#e0c98a"
          strokeWidth="2"
        />
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="angel-photo" />
      <svg className="angel-wing angel-wing-right" viewBox="0 0 140 110" aria-hidden="true">
        <path
          d="M8 62c22-4 38-18 46-40 4 14 14 24 28 30-10 4-18 12-22 24-4-8-12-14-24-16-10-2-20 0-28-2z"
          fill="#fff8e8"
          stroke="#e0c98a"
          strokeWidth="2"
        />
        <path
          d="M22 70c20 2 34-6 44-22 2 12 10 20 22 26-12 2-20 10-24 22-6-10-16-16-28-18-6-1-10-4-14-8z"
          fill="#f4ead0"
          stroke="#e0c98a"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}
