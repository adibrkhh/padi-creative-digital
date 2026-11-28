import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ContactForm } from '@/components/contact/contact-form'
import { ContactIcon } from '@/components/site/contact-icon'
import { homepageContent } from '@/content/homepage'
import { siteContent } from '@/content/site'
import { contactCopy } from '@/lib/i18n/contact'
import { isLocale } from '@/lib/i18n/locales'
import { pageAlternates } from '@/lib/seo'

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  return { title: `${contactCopy[locale].metaTitle} · PAdi Creative Digital`, alternates: pageAlternates(locale, '/contact') }
}

// P04 contact page (PRD 11/13): the approved contact copy, the lead form,
// and direct contact methods once approved in site settings.
export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const text = contactCopy[locale]
  const [cta, expertise, footer] = await Promise.all([
    homepageContent.getContactCta(locale),
    homepageContent.getExpertiseSection(locale),
    siteContent.getFooter(locale),
  ])
  const services = [...expertise.pillars.map((pillar) => ({ key: pillar.key, title: pillar.title })), { key: 'other', title: text.other }]

  return (
    <main id="main-content" className="contact-page">
      <div className="site-container contact-layout">
        <header className="contact-intro">
          <p className="editorial-kicker">{cta.kicker}</p>
          <h1 className="contact-title">{cta.heading}</h1>
          <p className="contact-lead">{cta.body}</p>
          <div className="contact-direct">
            <h2 className="contact-direct-title">{text.directHeading}</h2>
            {footer.contactMethods.length ? (
              <ul>
                {footer.contactMethods.map((method) => (
                  <li key={method.key}>
                    <a className="contact-direct-link" href={method.href} {...(method.key === 'whatsapp' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                      <ContactIcon name={method.key} />
                      <span className="sr-only">{method.label} </span>
                      <span className="footer-contact-text" title={method.value}>{method.value}</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="contact-hint">{text.directPending}</p>
            )}
          </div>
        </header>
        <section className="contact-card" aria-labelledby="contact-form-heading">
          <h2 className="contact-form-title" id="contact-form-heading">{text.formHeading}</h2>
          <ContactForm locale={locale} services={services} />
        </section>
      </div>
    </main>
  )
}
