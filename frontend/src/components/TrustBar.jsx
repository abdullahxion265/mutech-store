import { MessageCircle, BadgeCheck, MapPin, UserRound } from 'lucide-react'

const ITEMS = [
  { icon: MessageCircle, label: 'Order directly through WhatsApp' },
  { icon: BadgeCheck, label: 'New, refurbished or secondhand, always labelled' },
  { icon: MapPin, label: 'Item location shown on every listing' },
  { icon: UserRound, label: 'No account needed to order' },
]

export default function TrustBar() {
  return (
    <div className="bg-[#102A83] text-white py-5 shadow-inner">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-4 md:grid-cols-4 lg:divide-x lg:divide-white/10">
          {ITEMS.map(({ icon: Icon, label }, idx) => (
            <div 
              key={label} 
              className={`flex items-start gap-3.5 ${idx > 0 ? 'lg:pl-6' : ''}`}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
                <Icon className="h-4.5 w-4.5" strokeWidth={2} aria-hidden="true" />
              </div>
              <div className="space-y-0.5">
                <span className="block text-[11px] font-bold tracking-widest text-white/50 uppercase">
                  Guarantee {idx + 1}
                </span>
                <span className="block text-[13px] font-medium leading-tight text-white">
                  {label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}