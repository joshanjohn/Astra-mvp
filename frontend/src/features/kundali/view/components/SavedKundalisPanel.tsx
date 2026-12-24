import { MaterialIcon } from '../../../../components/ui/MaterialIcon';
import { SavedKundaliSummary } from '../../../../types/kundaliTypes';
import { Reveal } from '../../../../components/motion/Reveal';

interface SavedKundalisPanelProps {
  records: SavedKundaliSummary[];
  activeId?: string;
  onSelect: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

export function SavedKundalisPanel({
  records,
  activeId,
  onSelect,
  onEdit,
  onDelete,
}: SavedKundalisPanelProps) {
  if (records.length === 0) return null;

  return (
    <section
      aria-labelledby="saved-kundalis-heading"
      className="bg-surface-card rounded-xl p-space-md shadow-sm border border-border-sand/60 space-y-3"
    >
      <div className="flex items-center justify-between">
        <Reveal as="h2" variant="wipe" id="saved-kundalis-heading" className="font-title-lg text-title-lg text-on-surface">
          Saved Kundali Records ({records.length})
        </Reveal>
        <span className="font-label-sm text-label-sm text-text-muted">
          Saved on the Astra server
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {records.map((rec) => {
          const isActive = rec.id === activeId;
          return (
            <div
              key={rec.id}
              className={`rounded-lg p-3 border flex flex-col justify-between gap-2 ${
                isActive
                  ? 'bg-primary-fixed/25 border-primary'
                  : 'bg-surface-container-low border-border-sand/60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title-md text-title-md text-on-surface font-bold truncate">
                    {rec.fullName}
                  </span>
                  <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-surface-card text-secondary">
                    {rec.ayanamsa}
                  </span>
                </div>
                <p className="font-label-sm text-label-sm text-text-muted mt-0.5">
                  {rec.birthDate} • {rec.birthTime} • {rec.city}, {rec.country}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onSelect(rec.id)}
                  className="flex-1 py-1.5 px-2.5 rounded bg-secondary text-on-secondary text-label-sm font-semibold"
                >
                  {isActive ? 'Loaded' : 'View'}
                </button>
                <button
                  type="button"
                  onClick={() => onEdit(rec.id)}
                  aria-label={`Edit ${rec.fullName}`}
                  className="py-1.5 px-2.5 rounded bg-surface-card border border-border-sand text-label-sm font-semibold hover:bg-surface-container"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(rec.id)}
                  aria-label={`Delete ${rec.fullName}`}
                  className="p-1.5 rounded bg-surface-card border border-border-sand text-error hover:bg-error-container/40"
                >
                  <MaterialIcon name="delete" className="text-[16px]" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
