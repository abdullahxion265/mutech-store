import { ShieldCheck, BadgeCheck, CircleCheck } from 'lucide-react'

const CONFIG = {
  New: {
    icon: ShieldCheck,
    classes: 'bg-cobalt-800 text-white',
  },
  Refurbished: {
    icon: BadgeCheck,
    classes: 'bg-cobalt-100 text-cobalt-900 border border-cobalt-200',
  },
  Secondhand: {
    icon: CircleCheck,
    classes: 'bg-white text-slate-700 border border-slate-300',
  },
}

export default function ConditionBadge({ condition, className = '' }) {
  const config = CONFIG[condition] ?? CONFIG.New
  const Icon = config.icon

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold ${config.classes} ${className}`}
    >
      <Icon className="h-3 w-3" strokeWidth={2.25} />
      {condition}
    </span>
  )
}
