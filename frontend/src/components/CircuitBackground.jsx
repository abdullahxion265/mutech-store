import { CIRCUIT_VIEWBOX, TRACES } from '../lib/circuitTraces'

// Circuit traces in the style of the logo's background. Purely decorative.
// `animate` draws the traces in once on load (respects prefers-reduced-motion via CSS).
export default function CircuitBackground({ className = '', nodeFill = 'var(--color-cobalt-800)', animate = false }) {
  return (
    <svg
      aria-hidden="true"
      viewBox={CIRCUIT_VIEWBOX}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    >
      <g stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
        {TRACES.map((t, i) => (
          <path
            key={`p${i}`}
            d={t.d}
            pathLength="1"
            className={animate ? 'trace-path' : undefined}
            style={animate ? { animationDelay: `${(i % 9) * 120}ms` } : undefined}
          />
        ))}
      </g>
      <g stroke="currentColor" strokeWidth="1.5" fill={nodeFill}>
        {TRACES.map((t, i) => (
          <circle
            key={`n${i}`}
            cx={t.end[0]}
            cy={t.end[1]}
            r="5"
            className={animate ? 'trace-node' : undefined}
            style={animate ? { animationDelay: `${1400 + (i % 9) * 120}ms` } : undefined}
          />
        ))}
      </g>
    </svg>
  )
}
