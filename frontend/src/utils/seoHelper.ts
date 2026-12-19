import { useEffect } from 'react';

interface PageMetadataOptions {
  title: string;
  description: string;
}

/**
 * Synchronizes the document title and meta description for SPA route SEO.
 */
export function usePageMetadata({ title, description }: PageMetadataOptions): void {
  useEffect(() => {
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', description);
    }
  }, [title, description]);
}

export function formatLanguageLabel(lang: 'en-IN' | 'te-IN' | 'hi-IN'): string {
  switch (lang) {
    case 'te-IN':
      return 'Telugu (తెలుగు) & English';
    case 'hi-IN':
      return 'Hindi (हिन्दी) & English';
    default:
      return 'English (en-IN)';
  }
}
