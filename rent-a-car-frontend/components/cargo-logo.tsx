import React from 'react'

interface CarGoLogoProps {
  className?: string
  size?: number
}

export function CarGoLogo({ className = "", size = 32 }: CarGoLogoProps) {
  return (
    <div className={`relative ${className}`} style={{ width: size, height: size * 0.6 }}>
      <svg
        viewBox="0 0 200 120"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Fondo del óvalo con gradiente */}
        <defs>
          <radialGradient id="ovalGradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
          <linearGradient id="carGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge> 
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {/* Óvalo exterior con glow */}
        <ellipse
          cx="100"
          cy="60"
          rx="95"
          ry="55"
          fill="url(#ovalGradient)"
          stroke="#3b82f6"
          strokeWidth="2"
          filter="url(#glow)"
        />
        
        {/* Carro principal */}
        <g filter="url(#glow)">
          {/* Cuerpo del carro */}
          <path
            d="M 50 75 L 150 75 L 150 85 L 140 85 L 140 95 L 110 95 L 110 85 L 90 85 L 90 95 L 60 95 L 60 85 L 50 85 Z"
            fill="url(#carGradient)"
            stroke="#3b82f6"
            strokeWidth="1"
          />
          
          {/* Ventanas del carro */}
          <rect x="70" y="75" width="60" height="10" fill="#1e40af" opacity="0.8" />
          
          {/* Ruedas */}
          <circle cx="70" cy="95" r="8" fill="#1e40af" />
          <circle cx="130" cy="95" r="8" fill="#1e40af" />
          
          {/* Detalles de las ruedas */}
          <circle cx="70" cy="95" r="5" fill="#3b82f6" />
          <circle cx="130" cy="95" r="5" fill="#3b82f6" />
        </g>
        
        {/* Carretera */}
        <g filter="url(#glow)">
          <path
            d="M 30 105 Q 100 95 170 105"
            fill="none"
            stroke="#1e40af"
            strokeWidth="6"
          />
          {/* Líneas de la carretera */}
          <path
            d="M 40 102 Q 100 92 160 102"
            fill="none"
            stroke="#ffffff"
            strokeWidth="1"
            strokeDasharray="5,5"
          />
        </g>
      </svg>
    </div>
  )
}
