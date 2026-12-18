import React, { useMemo, useState } from 'react'
import { ArrowRight, BookOpen, Clock } from 'lucide-react'
import { Navbar } from '../../components/layout/Navbar.tsx'
import { Footer } from '../../components/layout/Footer.tsx'
import { Container } from '../../components/ui/Container.tsx'
import { SeoHead } from '../../components/seo/SeoHead.tsx'
import { Breadcrumbs } from '../../components/seo/Breadcrumbs.tsx'
import { BLOG_POSTS, type BlogPost } from '../../data/blogPosts.ts'
import { buildBreadcrumbSchema, buildOrganizationSchema } from '../../lib/seo.ts'
import { useApp } from '../../app/providers/AppContext.ts'

export interface BlogIndexPageProps {
  onOpenAuth: (mode?: 'signin' | 'signup') => void
  onOpenBuilder: () => void
}

const CATEGORIES: Array<'All' | BlogPost['category']> = [
  'All',
  'ATS Resumes',
  'AI Career',
  'Developer Portfolios',
  'Custom Domains',
]

export const BlogIndexPage: React.FC<BlogIndexPageProps> = ({ onOpenAuth, onOpenBuilder }) => {
  const { setCurrentRoute } = useApp()
  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogPost['category']>('All')

  const filteredPosts = useMemo(() => {
    if (selectedCategory === 'All') return BLOG_POSTS
    return BLOG_POSTS.filter((p) => p.category === selectedCategory)
  }, [selectedCategory])

  const breadcrumbs = useMemo(
    () => [
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog' },
    ],
    [],
  )

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#111827] flex flex-col">
      <SeoHead
        metadata={{
          title: 'PR Builder Career & Portfolio Blog | Shaivika Groups',
          description:
            'Actionable guides on ATS resume writing, AI career tools, software engineer resume formats, developer portfolios, and custom domain hosting.',
          canonicalPath: '/blog',
          robots: 'index, follow',
          keywords: [
            'ATS resume writing',
            'Developer portfolio guide',
            'STAR method resume examples',
            'PR Builder blog',
          ],
          jsonLd: {
            '@context': 'https://schema.org',
            '@graph': [buildOrganizationSchema(), buildBreadcrumbSchema(breadcrumbs)],
          },
        }}
      />
      <Navbar onOpenAuth={onOpenAuth} onOpenBuilder={onOpenBuilder} />

      <main className="flex-1 pt-24 pb-20">
        <Container size="lg">
          <Breadcrumbs items={breadcrumbs} />

          <header className="bg-white rounded-3xl border border-[#E2E8F0] p-8 sm:p-10 shadow-xs mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-xs font-semibold text-[#2563EB] mb-4">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Career &amp; Engineering Guides</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
              PR Builder Career Identity Blog
            </h1>
            <p className="mt-3 text-base text-[#475569] max-w-2xl">
              Practical guides on ATS resume formatting, STAR method bullet writing, developer portfolios, and custom domain hosting—by PR Builder (Shaivika Groups).
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#0F172A] text-white'
                      : 'bg-[#F8FAFC] text-[#475569] border border-[#E2E8F0] hover:border-[#2563EB]/40'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <article
                key={post.slug}
                className="bg-white rounded-2xl border border-[#E2E8F0] p-6 shadow-2xs flex flex-col justify-between hover:border-[#2563EB]/40 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#64748B] mb-3">
                    <span className="font-semibold text-[#2563EB] bg-[#EFF6FF] px-2.5 py-0.5 rounded-full">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {post.readTime}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#0F172A] leading-snug">
                    <a
                      href={`/blog/${post.slug}`}
                      onClick={(e) => {
                        e.preventDefault()
                        setCurrentRoute(`blog/${post.slug}`)
                      }}
                      className="hover:text-[#2563EB] transition-colors"
                    >
                      {post.title}
                    </a>
                  </h2>
                  <p className="mt-2.5 text-sm text-[#475569] leading-relaxed">{post.excerpt}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                  <time dateTime={post.publishedAt} className="text-[#64748B]">
                    {post.publishedAt}
                  </time>
                  <a
                    href={`/blog/${post.slug}`}
                    onClick={(e) => {
                      e.preventDefault()
                      setCurrentRoute(`blog/${post.slug}`)
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                  >
                    <span>Read Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  )
}
