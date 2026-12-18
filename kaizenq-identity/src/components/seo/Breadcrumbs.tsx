import React from 'react'
import { ChevronRight } from 'lucide-react'
import type { BreadcrumbItem } from '../../lib/seo.ts'
import { useApp } from '../../app/providers/AppContext.ts'

export interface BreadcrumbsProps {
  items: BreadcrumbItem[]
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
  const { setCurrentRoute } = useApp()

  const handleNavigate = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault()
    if (path === '/') {
      setCurrentRoute('home')
      return
    }
    const clean = path.replace(/^\/+/, '')
    if (clean.startsWith('blog/')) {
      setCurrentRoute(clean)
      return
    }
    setCurrentRoute(clean)
  }

  return (
    <nav aria-label="Breadcrumb" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#64748B]">
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <li key={item.path} className="inline-flex items-center gap-1.5">
              {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" aria-hidden="true" />}
              {isLast ? (
                <span className="font-semibold text-[#0F172A]" aria-current="page">
                  {item.name}
                </span>
              ) : (
                <a
                  href={item.path}
                  onClick={(e) => handleNavigate(e, item.path)}
                  className="hover:text-[#2563EB] transition-colors"
                >
                  {item.name}
                </a>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
