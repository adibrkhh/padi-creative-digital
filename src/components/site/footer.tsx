import Link from 'next/link'
import type { SiteBranding } from '@/content/contracts/site'
import { BrandMark } from './brand-mark'
import { ContactIcon } from './contact-icon'
import type { SiteFooterContent } from '@/content/contracts/site'
import { interfaceCopy } from '@/lib/i18n/content'
import type { Locale } from '@/lib/i18n/locales'

// PRD 11 Complete Studio Footer. Only approved contact methods and verified
// social accounts render as links; PENDING items are plain text and are
// withheld from Production by the content adapter.
export function Footer({ content, locale, branding }: { content: SiteFooterContent; locale: Locale; branding?: SiteBranding }) {
  const copy = interfaceCopy[locale]
  const home = `/${locale}`
  const explore = [
    [copy.work, `${home}/work`],
    [copy.expertise, `${home}#expertise`],
    [copy.studio, `${home}#studio`],
    [copy.pricing, `${home}/pricing`],
    [copy.insights, `${home}/insights`],
  ] as const
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="footer-top">
          <div className="footer-brand">
            <BrandMark branding={branding} locale={locale} />
            <p className="footer-description">{content.description}</p>
          </div>

          <nav className="footer-columns" aria-label={content.navigationLabel}>
            <div>
              <h2 className="footer-heading">{content.exploreHeading}</h2>
              <ul>{explore.map(([label, href]) => (
                <li key={href}><Link href={href} prefetch={href.includes('#') ? undefined : false}>{label}</Link></li>
              ))}</ul>
            </div>
            <div>
              <h2 className="footer-heading">{content.servicesHeading}</h2>
              <ul>{content.services.map((service) => (
                <li key={service.key}><Link href={`${home}/pricing#${service.key}`} prefetch={false}>{service.title}</Link></li>
              ))}</ul>
            </div>
            <div className="footer-contact-column">
              <h2 className="footer-heading">{content.contactHeading}</h2>
              <ul>
                <li><Link href={`${home}/contact`} prefetch={false}>{content.contactPageLabel}</Link></li>
                {content.contactMethods.map((method) => (
                  <li key={method.key}>
                    {/* C05: icon + value; the method name stays for screen readers. */}
                    <a className="footer-contact-link" href={method.href} {...(method.key === 'whatsapp' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                      <ContactIcon name={method.key} />
                      <span className="sr-only">{method.label} </span>
                      <span className="footer-contact-text" title={method.value}>{method.value}</span>
                    </a>
                  </li>
                ))}
                {content.pendingContact.map((item) => <li key={item} className="footer-pending">{item}</li>)}
              </ul>
            </div>
            {content.socialAccounts.length + content.pendingSocial.length > 0 ? (
              <div>
                <h2 className="footer-heading">{content.socialHeading}</h2>
                <ul>
                  {content.socialAccounts.map((account) => (
                    <li key={account.key}>
                      <a className="footer-contact-link" href={account.href} target="_blank" rel="noopener noreferrer">
                        <ContactIcon name={account.platform ?? ''} />
                        {account.handle ? <><span className="sr-only">{account.label} </span>{account.handle}</> : account.label}
                      </a>
                    </li>
                  ))}
                  {content.pendingSocial.map((item) => <li key={item} className="footer-pending">{item}</li>)}
                </ul>
              </div>
            ) : null}
          </nav>
        </div>

        <div className="footer-bottom">
          <p className="footer-copyright">{content.copyright.replace('{year}', String(year))}</p>
          <ul className="footer-legal">
            <li><Link href={`${home}/privacy`} prefetch={false}>{content.privacyLabel}</Link></li>
            <li><Link href={`${home}/terms`} prefetch={false}>{content.termsLabel}</Link></li>
          </ul>
          <a className="editorial-link footer-top-link" href="#top">
            <span className="header-cta-label">{content.backToTopLabel}</span>
            <span className="header-cta-arrow" aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
