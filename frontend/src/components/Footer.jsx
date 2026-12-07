import { MessageCircle, Mail } from 'lucide-react'
import { categories } from '../data/categories'
import { BRAND } from '../lib/brand'
import { whatsappLinkGeneral } from '../lib/whatsapp'
import Logo from './Logo'

function FooterHeading({ children }) {
  return <p className="text-sm font-semibold text-white">{children}</p>
}

const linkClass = 'text-sm text-cobalt-200 transition hover:text-white'

export default function Footer({ onSelectCategory, onOpenSellModal }) {
  const year = new Date().getFullYear()
  const shopCategories = categories.filter((c) => c.id !== 'all')

  return (
    <footer className="bg-cobalt-800 text-cobalt-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr]">
          <div className="col-span-2 lg:col-span-1">
            <Logo tone="light" size="lg" />
            <p className="mt-4 max-w-[34ch] text-sm italic leading-relaxed text-cobalt-300">
              {BRAND.tagline}.
            </p>
          </div>

          <div>
            <FooterHeading>Shop</FooterHeading>
            <ul className="mt-3 flex flex-col gap-2.5">
              {shopCategories.map((category) => (
                <li key={category.id}>
                  <button type="button" onClick={() => onSelectCategory(category.id)} className={linkClass}>
                    {category.label}
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={onOpenSellModal} className="text-sm font-semibold text-white underline decoration-cobalt-300 underline-offset-4 transition hover:decoration-white">
                  Sell your device
                </button>
              </li>
            </ul>
          </div>

          <div>
            <FooterHeading>Contact us</FooterHeading>
            <ul className="mt-3 flex flex-col gap-2.5">
              <li>
                <a
                  href={whatsappLinkGeneral(`Hi ${BRAND.short}, I have a question.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${linkClass} flex items-center gap-2`}
                >
                  <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  {BRAND.whatsapp.display}
                </a>
              </li>
              <li>
                <a href={`mailto:${BRAND.email}`} className={`${linkClass} flex items-center gap-2 break-all`}>
                  <Mail className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  {BRAND.email}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <FooterHeading>Follow us</FooterHeading>
            <ul className="mt-3 flex flex-col gap-2.5">
              <li>
                <a href={BRAND.social.facebook.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Facebook {BRAND.social.facebook.handle}
                </a>
              </li>
              <li>
                <a href={BRAND.social.instagram.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  Instagram {BRAND.social.instagram.handle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-cobalt-300">&copy; {year} {BRAND.name}. All rights reserved.</p>
          <p className="text-xs text-cobalt-300">Orders are confirmed with us on WhatsApp.</p>
        </div>
      </div>
    </footer>
  )
}
