import { useId } from "react";

/** A white broom on a neel circle. The same drawing as app/icon.svg. */
export function Logo() {
  const circle = useId();
  return (
    <>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <clipPath id={circle}>
          <circle cx="32" cy="32" r="30" />
        </clipPath>
        <circle cx="32" cy="32" r="30" fill="#12275f" />
        <g clipPath={`url(#${circle})`} fill="#ffffff">
          <g transform="rotate(40 32 32)">
            <path d="M29.3 -8h5.4v30.2h-5.4z" />
            <path d="M22.4 32.7v-3.4c0-3.6 2.9-6.4 6.4-6.4h6.4c3.5 0 6.4 2.8 6.4 6.4v3.4A22 22 0 0 1 22.4 32.7z" />
            <path d="M22.14 33.22A22.5 22.5 0 0 0 25.73 34.61L21.07 54.79A43.2 43.2 0 0 1 13.06 51.83z" />
            <path d="M28.16 35.17A22.5 22.5 0 0 0 30.75 35.47L30.75 56.18A43.2 43.2 0 0 1 23.50 55.36z" />
            <path d="M33.25 35.47A22.5 22.5 0 0 0 35.84 35.17L40.50 55.36A43.2 43.2 0 0 1 33.25 56.18z" />
            <path d="M38.27 34.61A22.5 22.5 0 0 0 41.86 33.22L50.94 51.83A43.2 43.2 0 0 1 42.93 54.79z" />
          </g>
        </g>
      </svg>
      SaafProof
    </>
  );
}
