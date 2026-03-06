import * as React from 'react';

export const CymbalLogo = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 174 40"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    {...props}
  >
    <defs>
      <linearGradient id="logoGradient" x1="0%" y1="50%" x2="100%" y2="50%">
        <stop offset="0%" stopColor="#95C8B8" />
        <stop offset="100%" stopColor="#F5E5A8" />
      </linearGradient>
    </defs>
    <path
      d="M26.913 2.134c-4.733 0-8.586 3.854-8.586 8.587v15.45c0 4.733 3.853 8.587 8.586 8.587h15.451c4.733 0 8.586-3.854 8.586-8.587V10.72c0-4.733-3.853-8.587-8.586-8.587H26.913zM10.72 18.327c-4.733 0-8.587 3.854-8.587 8.586v2.862c0 4.733 3.854 8.587 8.587 8.587h2.862c4.733 0 8.587-3.854 8.587-8.587v-2.862c0-4.732-3.854-8.586-8.587-8.586h-2.862z"
      fill="url(#logoGradient)"
    />
    <text
      x="58"
      y="31"
      fontFamily="Space Grotesk, sans-serif"
      fontSize="30"
      fontWeight="500"
      fill="url(#logoGradient)"
    >
      Cymbal
    </text>
  </svg>
);
