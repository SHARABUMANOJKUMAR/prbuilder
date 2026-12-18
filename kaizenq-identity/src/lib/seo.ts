export const SEO_BASE_URL = 'https://www.prbuilder.xyz'
export const PARENT_BRAND_NAME = 'Shaivika Groups'
export const PARENT_BRAND_URL = 'https://www.shaivikaittechnologies.in'
export const DEFAULT_OG_IMAGE = 'https://www.prbuilder.xyz/assets/portfolio-mockup-Dv3DcSMQ.png'
export const BRAND_LOGO_URL =
  'https://res.cloudinary.com/dwv8kc9vb/image/upload/PR_Builder_Transparent_Logo_pnq6j8.png'

export interface BreadcrumbItem {
  name: string
  path: string
}

export interface SeoMetadata {
  title: string
  description: string
  canonicalPath: string
  robots?: 'index, follow' | 'noindex, nofollow' | 'noindex, follow'
  ogType?: 'website' | 'article' | 'profile'
  ogImage?: string
  keywords?: string[]
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>
}

export function buildOrganizationSchema(): Record<string, unknown> {
  return {
    '@type': 'Organization',
    '@id': `${SEO_BASE_URL}/#organization`,
    name: PARENT_BRAND_NAME,
    url: PARENT_BRAND_URL,
    logo: BRAND_LOGO_URL,
    description:
      'Shaivika Groups is the parent technology organization behind PR Builder, a global career identity and portfolio platform serving students and developers across India, USA, UK, Canada, Ireland, Australia, and Germany.',
    areaServed: ['IN', 'US', 'GB', 'CA', 'IE', 'AU', 'DE'],
    sameAs: [PARENT_BRAND_URL, SEO_BASE_URL],
  }
}

export function buildWebSiteSchema(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': `${SEO_BASE_URL}/#website`,
    url: `${SEO_BASE_URL}/`,
    name: 'PR Builder',
    description:
      'PR Builder — A Career Identity & Portfolio Platform by Shaivika Groups. Free ATS resume builder, AI career assistant, interactive developer portfolios, and custom domain hosting.',
    publisher: { '@id': `${SEO_BASE_URL}/#organization` },
    inLanguage: 'en',
  }
}

export function buildSoftwareApplicationSchema(): Record<string, unknown> {
  return {
    '@type': 'SoftwareApplication',
    '@id': `${SEO_BASE_URL}/#software`,
    name: 'PR Builder',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: `${SEO_BASE_URL}/`,
    publisher: { '@id': `${SEO_BASE_URL}/#organization` },
    description:
      'PR Builder is an all-in-one career identity platform by Shaivika Groups offering an ATS Resume Studio, Interactive Developer Portfolio Studio, AI Career Assistant, and Custom Domain Hosting.',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'INR',
    },
    featureList: [
      'Free ATS-Compliant Resume Builder',
      'AI Resume Summary & STAR Bullet Generator',
      'Interactive Developer Portfolio Builder',
      'Custom Domain & Subdomain Portfolio Hosting',
      'Standalone Portfolio ZIP Export & A4 PDF Export',
    ],
  }
}

export function buildBreadcrumbSchema(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.path.startsWith('http') ? item.path : `${SEO_BASE_URL}${item.path}`,
    })),
  }
}

export function buildFaqSchema(
  faqs: Array<{ question: string; answer: string }>,
): Record<string, unknown> {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

export function buildArticleSchema(params: {
  title: string
  description: string
  path: string
  publishedAt: string
  updatedAt?: string
  authorName?: string
  image?: string
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: params.title,
    description: params.description,
    image: params.image || DEFAULT_OG_IMAGE,
    datePublished: params.publishedAt,
    dateModified: params.updatedAt || params.publishedAt,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SEO_BASE_URL}${params.path}`,
    },
    author: {
      '@type': 'Organization',
      name: params.authorName || 'PR Builder Editorial Team — Shaivika Groups',
      url: SEO_BASE_URL,
    },
    publisher: buildOrganizationSchema(),
  }
}

export function buildProfilePageSchema(params: {
  fullName: string
  headline?: string
  bio?: string
  url: string
  image?: string
}): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: params.fullName,
      jobTitle: params.headline || undefined,
      description: params.bio || undefined,
      url: params.url,
      image: params.image || undefined,
    },
  }
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertCanonical(url: string): void {
  if (typeof document === 'undefined') return
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', url)
}

function upsertHreflang(canonicalUrl: string): void {
  if (typeof document === 'undefined') return
  const locales = ['x-default', 'en', 'en-IN', 'en-US', 'en-GB', 'en-CA', 'en-AU']
  for (const hreflang of locales) {
    let link = document.head.querySelector(
      `link[rel="alternate"][hreflang="${hreflang}"]`,
    ) as HTMLLinkElement | null
    if (!link) {
      link = document.createElement('link')
      link.setAttribute('rel', 'alternate')
      link.setAttribute('hreflang', hreflang)
      document.head.appendChild(link)
    }
    link.setAttribute('href', canonicalUrl)
  }
}

function upsertJsonLd(jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>): void {
  if (typeof document === 'undefined') return
  const existing = document.head.querySelector('script[data-seo-jsonld="true"]')
  if (!jsonLd) {
    if (existing) existing.remove()
    return
  }
  const script = (existing as HTMLScriptElement | null) || document.createElement('script')
  script.setAttribute('type', 'application/ld+json')
  script.setAttribute('data-seo-jsonld', 'true')
  script.textContent = JSON.stringify(jsonLd)
  if (!existing) {
    document.head.appendChild(script)
  }
}

export function applySeoMetadata(meta: SeoMetadata): void {
  if (typeof document === 'undefined') return

  const canonicalUrl = meta.canonicalPath.startsWith('http')
    ? meta.canonicalPath
    : `${SEO_BASE_URL}${meta.canonicalPath.startsWith('/') ? meta.canonicalPath : `/${meta.canonicalPath}`}`
  const robots = meta.robots || 'index, follow'
  const ogImage = meta.ogImage || DEFAULT_OG_IMAGE
  const ogType = meta.ogType || 'website'

  document.title = meta.title
  upsertMeta('name', 'description', meta.description)
  upsertMeta('name', 'robots', robots)
  if (meta.keywords && meta.keywords.length > 0) {
    upsertMeta('name', 'keywords', meta.keywords.join(', '))
  }
  upsertCanonical(canonicalUrl)
  if (robots.startsWith('index')) {
    upsertHreflang(canonicalUrl)
  }

  upsertMeta('property', 'og:type', ogType)
  upsertMeta('property', 'og:site_name', 'PR Builder — Shaivika Groups')
  upsertMeta('property', 'og:url', canonicalUrl)
  upsertMeta('property', 'og:title', meta.title)
  upsertMeta('property', 'og:description', meta.description)
  upsertMeta('property', 'og:image', ogImage)

  upsertMeta('name', 'twitter:card', 'summary_large_image')
  upsertMeta('name', 'twitter:url', canonicalUrl)
  upsertMeta('name', 'twitter:title', meta.title)
  upsertMeta('name', 'twitter:description', meta.description)
  upsertMeta('name', 'twitter:image', ogImage)

  upsertJsonLd(meta.jsonLd)
}

export const HOME_SEO_METADATA: SeoMetadata = {
  title: 'PR Builder — Free ATS Resume Builder & Developer Portfolio Studio | India & Global',
  description:
    'PR Builder — A Career Identity & Portfolio Platform by Shaivika Groups. Build a free ATS-compliant resume, AI STAR bullets, interactive developer portfolio, and custom domain for India, USA, UK, Canada, Ireland, Australia & Germany.',
  canonicalPath: '/',
  robots: 'index, follow',
  keywords: [
    'Free ATS Resume Builder',
    'ATS Resume Builder India',
    'AI Resume Builder',
    'Fresher Resume Maker India',
    'BTech CSE Resume Format',
    'Campus Placement Resume Builder',
    'Developer Portfolio Builder',
    'Software Developer Portfolio',
    'Portfolio Builder for Students',
    'Personal Domain for Developers',
    'ATS Compliant CV Builder UK USA Canada',
    'PR Builder',
    'Shaivika Groups',
  ],
  jsonLd: {
    '@context': 'https://schema.org',
    '@graph': [buildOrganizationSchema(), buildWebSiteSchema(), buildSoftwareApplicationSchema()],
  },
}

export const PRIVATE_ROUTE_SEO: Record<string, SeoMetadata> = {
  auth: {
    title: 'Sign In | PR Builder — Shaivika Groups',
    description: 'Sign in or create your PR Builder account to build ATS resumes and developer portfolios.',
    canonicalPath: '/auth',
    robots: 'noindex, nofollow',
  },
  dashboard: {
    title: 'Workspace Dashboard | PR Builder',
    description: 'Manage your resumes, portfolios, and custom domains in PR Builder.',
    canonicalPath: '/dashboard',
    robots: 'noindex, nofollow',
  },
  builder: {
    title: 'Builder Hub | PR Builder',
    description: 'PR Builder workspace.',
    canonicalPath: '/builder',
    robots: 'noindex, nofollow',
  },
  resume: {
    title: 'ATS Resume Studio | PR Builder',
    description: 'Edit and export your ATS-compliant resume in PR Builder.',
    canonicalPath: '/resume',
    robots: 'noindex, nofollow',
  },
  portfolio: {
    title: 'Portfolio Studio | PR Builder',
    description: 'Edit and publish your developer portfolio in PR Builder.',
    canonicalPath: '/portfolio',
    robots: 'noindex, nofollow',
  },
  publish: {
    title: 'Publish & Custom Domains | PR Builder',
    description: 'Publish your portfolio and configure your custom domain.',
    canonicalPath: '/publish',
    robots: 'noindex, nofollow',
  },
  'portfolio-preview': {
    title: 'Portfolio Preview | PR Builder',
    description: 'Local portfolio draft preview.',
    canonicalPath: '/portfolio-preview',
    robots: 'noindex, nofollow',
  },
  settings: {
    title: 'Account Settings | PR Builder',
    description: 'Manage your PR Builder account preferences.',
    canonicalPath: '/settings',
    robots: 'noindex, nofollow',
  },
  admin: {
    title: 'Admin Console | PR Builder',
    description: 'PR Builder administration console.',
    canonicalPath: '/admin',
    robots: 'noindex, nofollow',
  },
}
