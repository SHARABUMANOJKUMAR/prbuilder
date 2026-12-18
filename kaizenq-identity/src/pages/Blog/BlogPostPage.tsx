import React, { useMemo } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from 'lucide-react'
import { Navbar } from '../../components/layout/Navbar.tsx'
import { Footer } from '../../components/layout/Footer.tsx'
import { Container } from '../../components/ui/Container.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { SeoHead } from '../../components/seo/SeoHead.tsx'
import { Breadcrumbs } from '../../components/seo/Breadcrumbs.tsx'
import { BLOG_POSTS, getBlogPostBySlug } from '../../data/blogPosts.ts'
import { buildArticleSchema, buildBreadcrumbSchema } from '../../lib/seo.ts'
import { useApp } from '../../app/providers/AppContext.ts'
import { NotFoundPage } from '../NotFound/index.tsx'

export interface BlogPostPageProps {
  slug: string
  onOpenAuth: (mode?: 'signin' | 'signup') => void
  onOpenBuilder: () => void
}

export const BlogPostPage: React.FC<BlogPostPageProps> = ({ slug, onOpenAuth, onOpenBuilder }) => {
  const { setCurrentRoute } = useApp()
  const post = getBlogPostBySlug(slug)

  const relatedPosts = useMemo(() => {
    if (!post) return []
    return BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3)
  }, [post])

  if (!post) {
    return <NotFoundPage onOpenAuth={onOpenAuth} onOpenBuilder={onOpenBuilder} />
  }

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    { name: post.title, path: `/blog/${post.slug}` },
  ]

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#111827] flex flex-col">
      <SeoHead
        metadata={{
          title: post.metaTitle,
          description: post.metaDescription,
          canonicalPath: `/blog/${post.slug}`,
          robots: 'index, follow',
          ogType: 'article',
          keywords: post.keywords,
          jsonLd: [
            buildArticleSchema({
              title: post.title,
              description: post.metaDescription,
              path: `/blog/${post.slug}`,
              publishedAt: post.publishedAt,
              updatedAt: post.updatedAt,
              authorName: post.author,
            }),
            buildBreadcrumbSchema(breadcrumbs),
          ],
        }}
      />
      <Navbar onOpenAuth={onOpenAuth} onOpenBuilder={onOpenBuilder} />

      <main className="flex-1 pt-24 pb-20">
        <Container size="md">
          <Breadcrumbs items={breadcrumbs} />

          <article className="bg-white rounded-3xl border border-[#E2E8F0] p-7 sm:p-12 shadow-xs">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#64748B] mb-4">
              <span className="font-semibold text-[#2563EB] bg-[#EFF6FF] px-3 py-1 rounded-full">
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {post.readTime}
              </span>
              <time dateTime={post.publishedAt}>Published {post.publishedAt}</time>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight leading-tight">
              {post.title}
            </h1>

            <p className="mt-4 text-base text-[#475569] leading-relaxed">{post.excerpt}</p>
            <p className="mt-2 text-xs text-[#64748B]">By {post.author}</p>

            <hr className="my-8 border-[#E2E8F0]" />

            <div className="space-y-8">
              {post.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A] mb-3">
                    {section.heading}
                  </h2>
                  <div className="space-y-3 text-sm sm:text-base text-[#334155] leading-relaxed">
                    {section.paragraphs.map((p, idx) => (
                      <p key={idx}>{p}</p>
                    ))}
                  </div>
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="mt-4 space-y-2.5">
                      {section.bullets.map((b) => (
                        <li
                          key={b}
                          className="flex items-start gap-2.5 text-sm text-[#1E293B] bg-[#F8FAFC] p-3 rounded-xl border border-[#E2E8F0]"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            <div className="mt-10 p-6 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  Ready to put this into practice?
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] mt-1">
                  PR Builder — A Career Identity &amp; Portfolio Platform by Shaivika Groups.
                </p>
              </div>
              <Button
                variant="primary"
                onClick={() => setCurrentRoute(post.ctaRoute)}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                {post.ctaLabel}
              </Button>
            </div>
          </article>

          <section className="mt-10">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#0F172A]">More Career Guides</h2>
              <a
                href="/blog"
                onClick={(e) => {
                  e.preventDefault()
                  setCurrentRoute('blog')
                }}
                className="text-xs font-semibold text-[#2563EB] inline-flex items-center gap-1 hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                All Articles
              </a>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedPosts.map((rel) => (
                <a
                  key={rel.slug}
                  href={`/blog/${rel.slug}`}
                  onClick={(e) => {
                    e.preventDefault()
                    setCurrentRoute(`blog/${rel.slug}`)
                  }}
                  className="p-4 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#2563EB]/50 transition-all"
                >
                  <span className="text-[11px] font-semibold text-[#2563EB]">{rel.category}</span>
                  <h3 className="mt-1 text-sm font-bold text-[#0F172A] leading-snug">{rel.title}</h3>
                </a>
              ))}
            </div>
          </section>
        </Container>
      </main>

      <Footer />
    </div>
  )
}
