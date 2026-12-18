import React from 'react'
import { ArrowLeft, Compass } from 'lucide-react'
import { Navbar } from '../../components/layout/Navbar.tsx'
import { Footer } from '../../components/layout/Footer.tsx'
import { Container } from '../../components/ui/Container.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { SeoHead } from '../../components/seo/SeoHead.tsx'
import { useApp } from '../../app/providers/AppContext.ts'

export interface NotFoundPageProps {
  onOpenAuth: (mode?: 'signin' | 'signup') => void
  onOpenBuilder: () => void
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onOpenAuth, onOpenBuilder }) => {
  const { setCurrentRoute } = useApp()

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-[#111827] flex flex-col">
      <SeoHead
        metadata={{
          title: 'Page Not Found (404) | PR Builder — Shaivika Groups',
          description: 'The requested page could not be found on PR Builder.',
          canonicalPath: '/404',
          robots: 'noindex, follow',
        }}
      />
      <Navbar onOpenAuth={onOpenAuth} onOpenBuilder={onOpenBuilder} />

      <main className="flex-1 flex items-center justify-center pt-28 pb-20">
        <Container size="md">
          <div className="bg-white rounded-3xl border border-[#E2E8F0] p-8 sm:p-12 text-center shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center mx-auto mb-5">
              <Compass className="w-7 h-7" aria-hidden="true" />
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#2563EB]">Error 404</p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
              Page Not Found
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#64748B] max-w-md mx-auto">
              The page you are looking for may have moved or does not exist. Explore PR Builder’s ATS Resume Studio, Developer Portfolio Builder, or Career Blog below.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                variant="primary"
                onClick={() => setCurrentRoute('home')}
                leftIcon={<ArrowLeft className="w-4 h-4" />}
              >
                Back to Homepage
              </Button>
              <Button variant="secondary" onClick={() => setCurrentRoute('ats-resume-builder')}>
                ATS Resume Builder
              </Button>
              <Button variant="secondary" onClick={() => setCurrentRoute('developer-portfolio')}>
                Developer Portfolio
              </Button>
              <Button variant="secondary" onClick={() => setCurrentRoute('blog')}>
                Career Blog
              </Button>
            </div>
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  )
}
