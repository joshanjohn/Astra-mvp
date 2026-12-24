import { ZodiacWheel } from '../../../../components/sacred/ZodiacWheel';
import { useEffect, useState } from 'react';

import { PageShell } from '../../../../components/layout/PageShell';
import {
  deleteKundaliApi,
  generateKundaliApi,
  getKundaliApi,
  listKundalisApi,
  updateKundaliApi,
} from '../../../../services/kundaliApiService';
import {
  BirthInputPayload,
  KundaliResponse,
  SavedKundaliSummary,
} from '../../../../types/kundaliTypes';
import { usePageMetadata } from '../../../../utils/seoHelper';
import { routeMeta } from '../../../../seo/routes';
import { BirthDetailsForm } from '../components/BirthDetailsForm';
import { KundaliDashboard } from '../components/KundaliDashboard';
import { SavedKundalisPanel } from '../components/SavedKundalisPanel';
import { TextReveal } from '../../../../components/motion/TextReveal';

/**
 * Complete Vedic Kundali Generator page. Calculations come from the Astra API (FreeAstroAPI behind it).
 */
export function KundaliGeneratorPage() {
  usePageMetadata(routeMeta('/kundali'));

  const [kundali, setKundali] = useState<KundaliResponse | null>(null);
  const [savedRecords, setSavedRecords] = useState<SavedKundaliSummary[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formInitialValues, setFormInitialValues] = useState<BirthInputPayload | null>(null);
  const [showForm, setShowForm] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const refreshSavedList = async () => {
    try {
      const items = await listKundalisApi();
      setSavedRecords(items);
    } catch {
      // Backend list optional on first render
    }
  };

  useEffect(() => {
    refreshSavedList();
  }, []);

  const handleSubmit = async (payload: BirthInputPayload) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const result = editingId
        ? await updateKundaliApi(editingId, payload)
        : await generateKundaliApi(payload);
      setKundali(result);
      setEditingId(null);
      setShowForm(false);
      await refreshSavedList();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to generate Kundali. Please verify inputs.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectSaved = async (id: string) => {
    setErrorMessage(null);
    try {
      const rec = await getKundaliApi(id);
      setKundali(rec);
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load Kundali record.');
    }
  };

  const handleEditSaved = async (id: string) => {
    setErrorMessage(null);
    try {
      const rec = await getKundaliApi(id);
      setFormInitialValues(rec.birthDetails);
      setEditingId(id);
      setShowForm(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to load record for editing.');
    }
  };

  const handleDeleteSaved = async (id: string) => {
    try {
      await deleteKundaliApi(id);
      if (kundali?.metadata.id === id) {
        setKundali(null);
        setShowForm(true);
      }
      await refreshSavedList();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to delete record.');
    }
  };

  return (
    <PageShell mobileHeaderTitle="Kundali Generator">
      <div className="max-w-[1280px] mx-auto px-margin-mobile md:px-margin py-space-md md:py-space-xl space-y-space-lg">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-space-md">
            <ZodiacWheel compact className="w-14 h-14 md:w-20 md:h-20 text-primary shrink-0" />
            <TextReveal as="h1" className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-secondary">
              Vedic Kundali Generator
            </TextReveal>
          </div>

          {kundali && !showForm && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setFormInitialValues(null);
                setShowForm(true);
              }}
              className="h-11 px-4 rounded-lg bg-secondary text-on-secondary font-label-md text-label-md font-semibold"
            >
              + New Birth Chart
            </button>
          )}
        </div>

        <SavedKundalisPanel
          records={savedRecords}
          activeId={kundali?.metadata.id}
          onSelect={handleSelectSaved}
          onEdit={handleEditSaved}
          onDelete={handleDeleteSaved}
        />

        {showForm && (
          <BirthDetailsForm
            initialValues={formInitialValues}
            editingId={editingId}
            isSubmitting={isSubmitting}
            errorMessage={errorMessage}
            onSubmit={handleSubmit}
            onCancelEdit={
              kundali
                ? () => {
                    setEditingId(null);
                    setShowForm(false);
                  }
                : undefined
            }
          />
        )}

        {kundali && (
          <KundaliDashboard
            kundali={kundali}
            onEditClick={() => {
              setFormInitialValues(kundali.birthDetails);
              setEditingId(kundali.metadata.id);
              setShowForm(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </div>
    </PageShell>
  );
}
