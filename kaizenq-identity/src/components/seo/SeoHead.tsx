import React, { useEffect } from 'react'
import { applySeoMetadata, type SeoMetadata } from '../../lib/seo.ts'

export interface SeoHeadProps {
  metadata: SeoMetadata
}

export const SeoHead: React.FC<SeoHeadProps> = ({ metadata }) => {
  useEffect(() => {
    applySeoMetadata(metadata)
  }, [metadata])

  return null
}
