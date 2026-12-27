const PAWS = [0, 1, 2, 3, 4];

export function FooterPaws() {
  return (
    <span className="footer-paws" aria-hidden="true">
      {PAWS.map((index) => (
        <svg
          key={index}
          className={`footer-paw footer-paw-${index + 1}`}
          viewBox="0 0 64 64"
          focusable="false"
        >
          <ellipse cx="32" cy="42" rx="15" ry="12.5" />
          <ellipse cx="15.5" cy="25" rx="6.5" ry="8.5" />
          <ellipse cx="27" cy="16.5" rx="6.5" ry="8.5" />
          <ellipse cx="39.5" cy="16.5" rx="6.5" ry="8.5" />
          <ellipse cx="50.5" cy="25" rx="6.5" ry="8.5" />
        </svg>
      ))}
    </span>
  );
}
