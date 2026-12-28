import React from "react";

export function AvaiCrest({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-label="Avaí FC"
      className="shrink-0"
    >
      <path
        d="M4.5 3.5H23.5V14.2C23.5 19.9 19.2 23.7 14 25.5C8.8 23.7 4.5 19.9 4.5 14.2V3.5Z"
        fill="#0B5ED7"
        stroke="#F1F5F9"
        strokeWidth="1.5"
      />
      <path
        d="M9.6 4.4V23.2M14 4.4V24.6M18.4 4.4V23.2"
        stroke="#F1F5F9"
        strokeWidth="2.5"
      />
      <path d="M5.2 3.5H22.8V8.4H5.2V3.5Z" fill="#0B5ED7" />
      <text
        x="14"
        y="7.1"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="4.3"
        fontWeight="800"
      >
        AVAÍ
      </text>
    </svg>
  );
}

export function RivalCrest({
  name,
  size = 20,
}: {
  name: string;
  size?: number;
}) {
  const abbr = name
    .replace(/FC|EC|SC/gi, "")
    .trim()
    .slice(0, 3)
    .toUpperCase();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-label={name}
      className="shrink-0"
    >
      <path
        d="M4.5 3.5H23.5V14.2C23.5 19.9 19.2 23.7 14 25.5C8.8 23.7 4.5 19.9 4.5 14.2V3.5Z"
        fill="#192130"
        stroke="#64748B"
        strokeWidth="1.4"
      />
      <text
        x="14"
        y="16.5"
        textAnchor="middle"
        fill="#CBD5E1"
        fontSize="6.5"
        fontWeight="700"
      >
        {abbr}
      </text>
    </svg>
  );
}
