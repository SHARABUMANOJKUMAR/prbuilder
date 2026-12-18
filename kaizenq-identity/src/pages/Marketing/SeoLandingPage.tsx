import React, { useMemo } from 'react'
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'
import { Navbar } from '../../components/layout/Navbar.tsx'
import { Footer } from '../../components/layout/Footer.tsx'
import { Container } from '../../components/ui/Container.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { SeoHead } from '../../components/seo/SeoHead.tsx'
import { Breadcrumbs } from '../../components/seo/Breadcrumbs.tsx'
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationSchema,
  buildSoftwareApplicationSchema,
  type SeoMetadata,
} from '../../lib/seo.ts'
import { useApp } from '../../app/providers/AppContext.ts'
import { MARKETING_PAGES, type MarketingRouteKey } from './landingPagesData.ts'

export interface SeoLandingPageProps {
  pageKey: MarketingRouteKey
  onOpenAuth: (mode?: 'signin' | 'signup') => void
  onOpenBuilder: () => void
}

export const SeoLandingPage: React.FC<SeoLandingPageProps> = ({
  pageKey,
  onOpenAuth,
  onOpenBuilder,
}) => {
  const { setCurrentRoute } = useApp()
  const config = MARKETING_PAGES[pageKey]

  const seoMetadata = useMemo<SeoMetadata>(
    () => ({
      title: config.metaTitle,
      description: config.metaDescription,
      canonicalPath: config.path,
      robots: 'index, follow',
      keywords: config.keywords,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          buildOrganizationSchema(),
          buildSoftwareApplicationSchema(),
          buildBreadcrumbSchema(config.breadcrumbs),
          ...(config.faqs.length > 0 ? [buildFaqSchema(config.faqs)] : []),
        ],
      },
    }),
    [config],
  )

  const navigatePath = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (path === '/privacy' || path === '/terms') return
    e.preventDefault()
    if (path === '/') {
      setCurrentRoute('home')
      return
    }
    setCurrentRoute(path.replace(/^\/+/, ''))
  }

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#111827] flex flex-col">
      <SeoHead metadata={seoMetadata} />
      <Navbar onOpenAuth={onOpenAuth} onOpenBuilder={onOpenBuilder} />

      <main className="flex-1 pt-24 pb-20">
        <Container size="lg">
          <Breadcrumbs items={config.breadcrumbs} />

          {/* Hero */}
          <header className="bg-white rounded-3xl border border-[#E2E8F0] p-8 sm:p-12 shadow-xs mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#2563EB] mb-5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{config.badge}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
              {config.title}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#475569] max-w-3xl leading-relaxed">
              {config.heroSummary}
            </p>

            <p className="mt-3 text-xs font-medium text-[#64748B]">
              PR Builder — A Career Identity &amp; Portfolio Platform by Shaivika Groups
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Button
                variant="primary"
                size="lg"
                onClick={() => setCurrentRoute(config.primaryCtaRoute)}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {config.primaryCtaLabel}
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => setCurrentRoute(config.secondaryCtaRoute)}
              >
                {config.secondaryCtaLabel}
              </Button>
            </div>
          </header>

          {/* Structured Content Sections */}
          <div className="space-y-8">
            {config.sections.map((section) => (
              <section
                key={section.heading}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-10 shadow-2xs"
              >
                <h2 className="text-2xl font-bold text-[#0F172A] tracking-tight">
                  {section.heading}
                </h2>
                {section.subheading && (
                  <h3 className="mt-2 text-base font-medium text-[#2563EB]">
                    {section.subheading}
                  </h3>
                )}
                <div className="mt-4 space-y-4 text-sm sm:text-base text-[#334155] leading-relaxed">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
                    {section.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2.5 text-sm text-[#1E293B] bg-[#F8FAFC] p-3.5 rounded-xl border border-[#E2E8F0]"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* FAQs */}
            {config.faqs.length > 0 && (
              <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-10 shadow-2xs">
                <h2 className="text-2xl font-bold text-[#0F172A] tracking-tight mb-6">
                  Frequently Asked Questions
                </h2>
                <div className="space-y-5">
                  {config.faqs.map((faq) => (
                    <div key={faq.question} className="border-b border-[#E2E8F0] last:border-b-0 pb-4 last:pb-0">
                      <h3 className="text-base font-semibold text-[#0F172A]">{faq.question}</h3>
                      <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Internal Links */}
            {config.relatedLinks.length > 0 && (
              <section className="bg-white rounded-2xl border border-[#E2E8F0] p-6 sm:p-10 shadow-2xs">
                <h2 className="text-xl font-bold text-[#0F172A] mb-5">Explore More on PR Builder</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {config.relatedLinks.map((item) => (
                    <a
                      key={item.path}
                      href={item.path}
                      onClick={(e) => navigatePath(e, item.path)}
                      className="group p-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#2563EB]/50 hover:bg-white transition-all"
                    >
                      <div className="font-semibold text-sm text-[#0F172A] group-hover:text-[#2563EB] flex items-center justify-between">
                        <span>{item.label}</span>
                        <ArrowRight className="w-4 h-4 opacity-70" aria-hidden="true" />
                      </div>
                      <p className="mt-1.5 text-xs text-[#64748B]">{item.description}</p>
                    </a>
                  ))}
                </div>
              </section>
            )}
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  )
}
