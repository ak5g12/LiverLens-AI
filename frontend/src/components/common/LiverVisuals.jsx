import React, { useState } from 'react';
import { Activity, ShieldCheck, AlertCircle, Info } from 'lucide-react';

/**
 * Realistic Anatomical Liver Illustration with interactive lobe hotspots.
 */
export const AnatomicalLiver = ({
  status = 'healthy', // 'healthy' | 'risk' | 'neutral'
  className = 'w-full h-auto max-w-sm',
  interactive = true,
}) => {
  const [activePart, setActivePart] = useState(null);

  const parts = {
    rightLobe: {
      name: 'Right Hepatic Lobe',
      desc: 'The largest lobe of the liver, performing bulk carbohydrate metabolism, glycogen storage, and detoxification.',
    },
    leftLobe: {
      name: 'Left Hepatic Lobe',
      desc: 'Extends across the upper epigastrium, actively synthesizing albumin, clotting factors, and processing lipids.',
    },
    gallbladder: {
      name: 'Gallbladder',
      desc: 'Small pouch situated under the liver that stores and concentrates bile produced by hepatic cells.',
    },
    portalVein: {
      name: 'Hepatic Portal Vein & Ducts',
      desc: 'Transports nutrient- and metabolite-rich venous blood directly from the gastrointestinal tract to the liver.',
    },
    falciform: {
      name: 'Falciform Ligament',
      desc: 'Fibrous anatomical fold separating the anatomical right and left lobes and anchoring the liver to the anterior abdominal wall.',
    },
  };

  const isRisk = status === 'risk';
  const isHealthy = status === 'healthy';

  const baseGradientStart = isRisk ? '#b91c1c' : '#991b1b'; // Deeper red-brown
  const baseGradientEnd = isRisk ? '#7f1d1d' : '#78350f';
  const highlightColor = isRisk ? '#ef4444' : '#c2410c';

  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <svg
        viewBox="0 0 500 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full drop-shadow-xl transition-all duration-300"
      >
        <defs>
          <radialGradient id="liverGlow" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor={isRisk ? '#fecaca' : '#ccfbf1'} stopOpacity="0.4" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="liverTissue" x1="50" y1="50" x2="450" y2="320" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={highlightColor} />
            <stop offset="45%" stopColor={baseGradientStart} />
            <stop offset="100%" stopColor={baseGradientEnd} />
          </linearGradient>

          <linearGradient id="leftLobeGrad" x1="280" y1="80" x2="440" y2="280" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isRisk ? '#dc2626' : '#b45309'} />
            <stop offset="100%" stopColor={baseGradientEnd} />
          </linearGradient>

          <linearGradient id="gallbladderGrad" x1="220" y1="210" x2="270" y2="300" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#84cc16" />
            <stop offset="70%" stopColor="#4d7c0f" />
            <stop offset="100%" stopColor="#365314" />
          </linearGradient>

          <linearGradient id="venaCavaGrad" x1="240" y1="30" x2="280" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>

          <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#0f172a" floodOpacity="0.18" />
          </filter>
        </defs>

        {/* Ambient Glow */}
        <ellipse cx="250" cy="180" rx="230" ry="150" fill="url(#liverGlow)" />

        {/* Inferior Vena Cava (Top posterior vessel) */}
        <path
          d="M245 40 C245 25, 275 25, 275 40 L275 110 C275 110, 245 110, 245 110 Z"
          fill="url(#venaCavaGrad)"
          className="cursor-pointer transition-opacity hover:opacity-90"
          onMouseEnter={() => interactive && setActivePart('portalVein')}
          onMouseLeave={() => interactive && setActivePart(null)}
        />
        <text x="260" y="32" fill="#1e40af" fontSize="10" fontWeight="bold" textAnchor="middle">
          IVC
        </text>

        {/* MAIN LIVER BODY (Right Lobe & Central Stroma) */}
        <g filter="url(#softShadow)">
          <path
            d="M80 180 C50 230, 80 290, 160 300 C210 305, 270 290, 310 260 C360 220, 420 180, 435 150 C445 130, 430 100, 380 95 C310 90, 260 85, 210 95 C140 105, 95 140, 80 180 Z"
            fill="url(#liverTissue)"
            stroke={isRisk ? '#7f1d1d' : '#78350f'}
            strokeWidth="2.5"
            className="cursor-pointer transition-all duration-300"
            onMouseEnter={() => interactive && setActivePart('rightLobe')}
            onMouseLeave={() => interactive && setActivePart(null)}
          />

          {/* Left Hepatic Lobe Distinction */}
          <path
            d="M270 95 C330 95, 380 105, 435 150 C445 160, 435 175, 400 195 C350 225, 300 240, 270 250 C280 200, 280 140, 270 95 Z"
            fill="url(#leftLobeGrad)"
            opacity="0.85"
            className="cursor-pointer transition-all duration-300"
            onMouseEnter={() => interactive && setActivePart('leftLobe')}
            onMouseLeave={() => interactive && setActivePart(null)}
          />

          {/* Falciform Ligament dividing fold */}
          <path
            d="M265 92 Q275 170 265 255"
            stroke="#fef08a"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="4 2"
            opacity="0.75"
            className="cursor-pointer"
            onMouseEnter={() => interactive && setActivePart('falciform')}
            onMouseLeave={() => interactive && setActivePart(null)}
          />

          {/* Gallbladder protruding at the inferior border */}
          <path
            d="M230 255 C225 245, 245 235, 255 245 C270 260, 275 285, 265 295 C250 305, 235 295, 230 275 Z"
            fill="url(#gallbladderGrad)"
            stroke="#365314"
            strokeWidth="2"
            className="cursor-pointer transition-transform hover:scale-105"
            onMouseEnter={() => interactive && setActivePart('gallbladder')}
            onMouseLeave={() => interactive && setActivePart(null)}
          />

          {/* Hepatic Portal Vein branch (Red / Blue vascular hilum) */}
          <ellipse cx="280" cy="225" rx="14" ry="10" fill="#dc2626" opacity="0.9" />
          <ellipse cx="295" cy="228" rx="12" ry="8" fill="#2563eb" opacity="0.9" />
          <circle cx="270" cy="235" r="7" fill="#65a30d" opacity="0.9" />
        </g>

        {/* Anatomical Label Pins */}
        <g className="text-xs font-semibold select-none pointer-events-none">
          {/* Right Lobe Label */}
          <circle cx="160" cy="180" r="4" fill="#ffffff" stroke="#991b1b" strokeWidth="2" />
          <line x1="160" y1="180" x2="130" y2="130" stroke="#475569" strokeWidth="1.2" strokeDasharray="2 2" />
          <rect x="55" y="112" width="85" height="20" rx="4" fill="#ffffff" fillOpacity="0.9" stroke="#cbd5e1" strokeWidth="1" />
          <text x="97" y="126" fill="#0f172a" fontSize="10" fontWeight="bold" textAnchor="middle">
            Right Lobe
          </text>

          {/* Left Lobe Label */}
          <circle cx="360" cy="160" r="4" fill="#ffffff" stroke="#991b1b" strokeWidth="2" />
          <line x1="360" y1="160" x2="390" y2="110" stroke="#475569" strokeWidth="1.2" strokeDasharray="2 2" />
          <rect x="360" y="92" width="80" height="20" rx="4" fill="#ffffff" fillOpacity="0.9" stroke="#cbd5e1" strokeWidth="1" />
          <text x="400" y="106" fill="#0f172a" fontSize="10" fontWeight="bold" textAnchor="middle">
            Left Lobe
          </text>

          {/* Gallbladder Label */}
          <circle cx="255" cy="275" r="4" fill="#ffffff" stroke="#365314" strokeWidth="2" />
          <line x1="255" y1="275" x2="220" y2="330" stroke="#475569" strokeWidth="1.2" strokeDasharray="2 2" />
          <rect x="175" y="322" width="90" height="20" rx="4" fill="#ffffff" fillOpacity="0.9" stroke="#cbd5e1" strokeWidth="1" />
          <text x="220" y="336" fill="#15803d" fontSize="10" fontWeight="bold" textAnchor="middle">
            Gallbladder
          </text>
        </g>
      </svg>

      {/* Interactive Tooltip Card */}
      {interactive && (
        <div className="w-full mt-2 min-h-[64px] transition-all duration-200">
          {activePart ? (
            <div className="bg-teal-50 border border-teal-200 rounded-lg p-3 text-xs text-slate-700 shadow-sm animate-fadeIn">
              <span className="font-bold text-teal-900 block mb-0.5">{parts[activePart].name}</span>
              <p>{parts[activePart].desc}</p>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-center text-xs text-slate-500 flex items-center justify-center space-x-1.5">
              <Info className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
              <span>Hover over anatomical regions above to inspect anatomical structures</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * Human Torso Silhouette with the Liver anatomically highlighted in the right upper quadrant.
 */
export const TorsoWithLiver = ({ className = 'w-64 h-auto' }) => {
  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <svg
        viewBox="0 0 300 450"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full drop-shadow-md"
      >
        <defs>
          <linearGradient id="bodySkin" x1="150" y1="30" x2="150" y2="440" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>

          <linearGradient id="liverHighlight" x1="110" y1="170" x2="190" y2="230" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0d9488" />
            <stop offset="100%" stopColor="#0f766e" />
          </linearGradient>

          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Silhouette of upper human body */}
        <path
          d="M150 40 C165 40 178 52 178 72 C178 92 165 105 150 105 C135 105 122 92 122 72 C122 52 135 40 150 40 Z"
          fill="url(#bodySkin)"
          stroke="#cbd5e1"
          strokeWidth="2"
        />
        {/* Neck */}
        <path d="M140 102 L140 125 L160 125 L160 102 Z" fill="#e2e8f0" />
        {/* Torso & Shoulders */}
        <path
          d="M140 125 C115 130 75 145 60 175 C50 195 55 240 60 280 C65 315 70 380 75 420 L225 420 C230 380 235 315 240 280 C245 240 250 195 240 175 C225 145 185 130 160 125 Z"
          fill="url(#bodySkin)"
          stroke="#94a3b8"
          strokeWidth="2"
        />

        {/* Ribcage Outline (subtle dashed guidance) */}
        <path
          d="M95 180 Q150 160 205 180 M90 205 Q150 185 210 205 M88 230 Q150 210 212 230 M88 255 Q150 235 212 255"
          stroke="#cbd5e1"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />

        {/* Anatomical Liver Region (Right Upper Quadrant) */}
        {/* Pulsing focal glow */}
        <ellipse cx="140" cy="225" rx="42" ry="26" fill="#14b8a6" fillOpacity="0.25" filter="url(#glow)" />

        <path
          d="M102 215 C95 235 110 255 138 253 C160 251 182 240 188 226 C192 216 182 205 165 203 C145 201 120 203 108 210 Z"
          fill="url(#liverHighlight)"
          stroke="#042f2e"
          strokeWidth="2"
        />

        {/* Pointer Callout */}
        <line x1="150" y1="225" x2="225" y2="200" stroke="#0d9488" strokeWidth="2" />
        <circle cx="150" cy="225" r="4" fill="#14b8a6" />
        <circle cx="225" cy="200" r="4" fill="#0d9488" />
        <rect x="210" y="172" width="85" height="24" rx="6" fill="#0f766e" />
        <text x="252" y="188" fill="#ffffff" fontSize="10" fontWeight="bold" textAnchor="middle">
          Liver Location
        </text>
        <text x="150" y="440" fill="#64748b" fontSize="10" textAnchor="middle">
          Right Upper Abdominal Quadrant
        </text>
      </svg>
    </div>
  );
};

/**
 * Medical Laboratory LFT Blood Test Visual Component
 */
export const LabTestVisual = ({ className = 'w-full h-auto' }) => {
  return (
    <div className={`p-4 bg-white rounded-xl border border-slate-200 shadow-sm ${className}`}>
      <div className="flex items-center space-x-3 mb-3">
        <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center text-teal-700">
          <Activity className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-900">Comprehensive Hepatic Panel</h4>
          <p className="text-xs text-slate-500">Serum Biomarker Diagnostics & Enzymology</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
          <span className="text-slate-500 block">Aminotransferases</span>
          <span className="font-semibold text-slate-800">ALT (SGPT) & AST (SGOT)</span>
        </div>
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
          <span className="text-slate-500 block">Excretory Function</span>
          <span className="font-semibold text-slate-800">Total & Direct Bilirubin</span>
        </div>
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
          <span className="text-slate-500 block">Biliary Health</span>
          <span className="font-semibold text-slate-800">Alkaline Phosphatase (ALP)</span>
        </div>
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
          <span className="text-slate-500 block">Synthetic Capacity</span>
          <span className="font-semibold text-slate-800">Albumin & Total Protein</span>
        </div>
      </div>
    </div>
  );
};
