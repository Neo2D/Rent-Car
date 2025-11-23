import React from 'react';

interface CarGoLogoProps {
  size?: number;
  color?: string;
}

export function CarGoLogoNew({ size = 32, color = '#374151' }: CarGoLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Map Pin Background */}
      <path
        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
        fill={color}
      />
      
      {/* Car inside the pin */}
      <g transform="translate(6, 4) scale(0.5)">
        {/* Car body */}
        <path
          d="M3 8h18c1.1 0 2 .9 2 2v6c0 1.1-.9 2-2 2h-1v1c0 1.1-.9 2-2 2h-1c-1.1 0-2-.9-2-2v-1H9v1c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2v-1H3c-1.1 0-2-.9-2-2v-6c0-1.1.9-2 2-2z"
          fill="white"
        />
        
        {/* Car roof/windshield */}
        <path
          d="M7 8h10v4H7z"
          fill="white"
        />
        
        {/* Headlights */}
        <circle cx="6" cy="12" r="1" fill="white" />
        <circle cx="18" cy="12" r="1" fill="white" />
        
        {/* Car grill */}
        <rect x="8" y="10" width="8" height="1" fill="white" />
      </g>
      
      {/* Pin point */}
      <circle cx="12" cy="20" r="2" fill={color} />
    </svg>
  );
}
