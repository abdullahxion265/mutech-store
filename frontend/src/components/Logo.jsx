import { BRAND } from '../lib/brand'

// Text rebuild of the logo lockup: MUTECH, then the bar with STORE sitting at its end.
// Built from type (not the JPG) so it stays sharp at any size and works on either background.
const SIZES = {
  sm: { word: 'text-[21px]', store: 'text-[9px]', bar: 'h-[4px]', gap: 'mt-[3px]' },
  md: { word: 'text-[26px]', store: 'text-[11px]', bar: 'h-[5px]', gap: 'mt-1' },
  lg: { word: 'text-[34px]', store: 'text-[14px]', bar: 'h-[7px]', gap: 'mt-1.5' },
}

export default function Logo({ tone = 'dark', size = 'md', className = '' }) {
  const s = SIZES[size]
  const color = tone === 'light' ? 'text-white' : 'text-cobalt-800'
  const barColor = tone === 'light' ? 'bg-white' : 'bg-cobalt-800'

  return (
    <span
      role="img"
      aria-label={BRAND.name}
      className={`inline-flex select-none flex-col leading-none ${color} ${className}`}
    >
      <span aria-hidden="true" className={`${s.word} font-extrabold tracking-[-0.03em]`}>
        MUTECH
      </span>
      <span aria-hidden="true" className={`flex items-center justify-between ${s.gap}`}>
        <span className={`${s.bar} w-[54%] ${barColor}`} />
        <span className={`${s.store} font-semibold tracking-[0.02em]`}>STORE</span>
      </span>
    </span>
  )
}
