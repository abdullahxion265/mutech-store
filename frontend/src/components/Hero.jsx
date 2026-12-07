import { ArrowRight, MessageCircle } from 'lucide-react'
import { BRAND } from '../lib/brand'
import { whatsappLinkGeneral } from '../lib/whatsapp'

// Background photo: put the file at frontend/public/hero.jpg.
// If it's missing, the image hides itself and the hero falls back to the solid brand blue.
const HERO_IMAGE = '/hero.jpg'

export default function Hero({ onShopNow, onBrowsePreOwned }) {
  return (
    <section className="relative isolate flex min-h-[620px] items-end overflow-hidden bg-cobalt-800 lg:min-h-[660px] lg:items-center">
      <img
        src={HERO_IMAGE}
        alt=""
        fetchPriority="high"
        decoding="async"
        onError={(e) => {
          e.currentTarget.style.display = 'none'
        }}
        className="absolute inset-0 -z-20 h-full w-full object-cover object-[68%_center]"
      />

      {/* Keeps the text readable on any photo. Phones: strong at the bottom where the text
          sits, so the top of the photo stays visible. Desktop: strong on the left, clear on the right. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-cobalt-950/95 via-cobalt-900/80 to-cobalt-900/10 lg:bg-linear-to-r lg:from-cobalt-950/90 lg:via-cobalt-900/70 lg:to-transparent"
      />

      <div className="mx-auto w-full max-w-7xl px-4 pb-14 pt-40 sm:px-6 sm:pb-20 lg:px-8 lg:py-32">
        <div className="max-w-xl">
          <p className="flex items-center gap-3 text-sm font-medium text-cobalt-100">
            <span aria-hidden="true" className="h-[5px] w-10 bg-white" />
            Welcome to {BRAND.name}
          </p>

          <h1 className="mt-5 text-[2.6rem] font-extrabold leading-[1.05] tracking-[-0.03em] text-white sm:text-6xl">
            {BRAND.tagline}.
          </h1>

          <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-white/90 sm:text-lg">
            Laptops, MacBooks, iPhones and Androids, new or secondhand. Browse what&rsquo;s in, ask us
            anything on WhatsApp, and order when you&rsquo;re ready.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onShopNow}
              className="group inline-flex items-center gap-2 rounded-md bg-white px-6 py-3 text-sm font-bold text-cobalt-800 transition hover:bg-cobalt-50 active:scale-[0.98]"
            >
              Shop devices
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              onClick={onBrowsePreOwned}
              className="rounded-md border border-white/40 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
            >
              See refurbished
            </button>
          </div>

          <a
            href={whatsappLinkGeneral(`Hi ${BRAND.short}, I have a question about a device.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-cobalt-100 transition hover:text-white"
          >
            <MessageCircle className="h-4 w-4" />
            <span className="whitespace-nowrap">Questions? WhatsApp {BRAND.whatsapp.display}</span>
          </a>
        </div>
      </div>
    </section>
  )
}
