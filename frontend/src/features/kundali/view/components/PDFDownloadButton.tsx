import { useState } from 'react';

import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { downloadKundaliPdfApi } from '../../../../services/kundaliApiService';

interface PDFDownloadButtonProps {
  kundaliId: string;
  fullName: string;
}

export function PDFDownloadButton({ kundaliId, fullName }: PDFDownloadButtonProps) {
  const [downloading, setDownloading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    setStatusMessage(null);
    try {
      await downloadKundaliPdfApi(kundaliId, fullName);
      setStatusMessage('Vector PDF Report downloaded.');
      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'PDF download failed.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={handleDownload}
        disabled={downloading}
        className="h-12 px-5 rounded-lg bg-primary hover:bg-primary-container text-on-primary font-label-lg text-label-lg uppercase tracking-wider shadow-md inline-flex items-center gap-2 transition-colors disabled:opacity-70"
      >
        {downloading ? (
          <>
            <MaterialIcon name="sync" className="animate-spin text-[20px]" />
            <span>Building A4 Vector PDF...</span>
          </>
        ) : (
          <>
            <MaterialIcon name="download" className="text-[20px]" />
            <span>Download Complete Kundali PDF</span>
          </>
        )}
      </button>
      {statusMessage && (
        <span aria-live="polite" className="font-label-sm text-label-sm text-secondary">
          {statusMessage}
        </span>
      )}
    </div>
  );
}
