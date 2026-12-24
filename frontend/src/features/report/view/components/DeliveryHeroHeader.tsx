import { useState } from 'react';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { Reveal } from '../../../../components/motion/Reveal';
import { TextReveal } from '../../../../components/motion/TextReveal';

type DownloadState = 'idle' | 'preparing' | 'ready';

export function DeliveryHeroHeader() {
  const [downloadState, setDownloadState] = useState<DownloadState>('idle');

  const handleDownloadPdf = () => {
    if (downloadState !== 'idle') return;
    setDownloadState('preparing');
    setTimeout(() => {
      setDownloadState('ready');
      setTimeout(() => setDownloadState('idle'), 3000);
    }, 1100);
  };

  return (
    <section className="w-full bg-surface-card rounded-xl p-space-lg md:p-space-xl shadow-sm mb-space-xl relative overflow-hidden border border-border-sand/40">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gold-hairline" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-center">
        <div className="lg:col-span-8 space-y-space-sm">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm uppercase tracking-widest">
            <MaterialIcon name="auto_awesome" className="text-[14px]" />
            Sample Report
          </div>

          <TextReveal as="h1" className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface leading-tight">
            Your 12-Page Career &amp; Business Vedic Report is Ready
          </TextReveal>

          <Reveal as="p" delay={180} className="font-body-md md:font-body-lg text-body-md md:text-body-lg text-text-muted max-w-3xl leading-relaxed">
            Prepared using the Parashara system, current planetary transits and Vimshottari Dasha.
          </Reveal>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-text-muted font-body-sm text-body-sm">
            <span className="inline-flex items-center gap-1">
              <MaterialIcon name="description" className="text-[16px] text-primary" />
              12 Pages
            </span>
            <span className="inline-flex items-center gap-1">
              <MaterialIcon name="analytics" className="text-[16px] text-primary" />
              D-1 Rashi + D-10 Dashamsha
            </span>
            <span className="inline-flex items-center gap-1">
              <MaterialIcon name="shield_person" className="text-[16px] text-primary" />
              Confidential
            </span>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-space-sm justify-center no-print">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="group relative w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-lg bg-primary hover:bg-primary-container text-on-primary transition-all duration-200 shadow-md font-label-lg text-label-lg uppercase tracking-wider text-center"
          >
            {downloadState === 'idle' && (
              <>
                <MaterialIcon
                  name="download"
                  className="text-[20px] transition-transform group-hover:-translate-y-0.5"
                />
                <span>Download PDF</span>
              </>
            )}
            {downloadState === 'preparing' && (
              <>
                <MaterialIcon name="sync" className="animate-spin text-[20px]" />
                <span>Preparing PDF...</span>
              </>
            )}
            {downloadState === 'ready' && (
              <>
                <MaterialIcon name="check_circle" className="text-[20px]" />
                <span>Download started</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-lg text-label-lg transition-colors"
          >
            <MaterialIcon name="chrome_reader_mode" className="text-[18px]" />
            <span>Read Online / Print View</span>
          </button>
        </div>
      </div>
    </section>
  );
}
