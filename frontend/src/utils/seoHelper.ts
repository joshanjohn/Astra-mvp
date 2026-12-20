import { useEffect } from 'react';

import { absoluteUrl, JsonLd, SITE } from '../seo/routes';

interface PageMetadataOptions {
  title: string;
  description: string;
  /** Canonical path; defaults to the current path without its query. */
  path?: string;
  image?: string;
  noindex?: boolean;
  jsonLd?: JsonLd[];
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Keeps the document head in step with the route: title, description,
 * canonical, robots, Open Graph, Twitter card and the page's JSON-LD.
 * The build writes the same tags into each route's HTML (scripts/prerender.ts).
 */
export function usePageMetadata({ title, description, path, image, noindex, jsonLd }: PageMetadataOptions): void {
  const ld = jsonLd ? JSON.stringify(jsonLd) : '';
  useEffect(() => {
    const canonical = absoluteUrl(path ?? window.location.pathname);
    const img = absoluteUrl(image ?? SITE.image);
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', canonical);
    setMeta('property', 'og:image', img);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', img);

    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonical;

    let script = document.getElementById('page-jsonld');
    if (ld) {
      if (!script) {
        script = document.createElement('script');
        script.id = 'page-jsonld';
        script.setAttribute('type', 'application/ld+json');
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': JSON.parse(ld) });
    } else {
      script?.remove();
    }
  }, [title, description, path, image, noindex, ld]);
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
