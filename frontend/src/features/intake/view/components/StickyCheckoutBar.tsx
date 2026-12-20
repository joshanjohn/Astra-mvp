import { MaterialIcon } from '../../../../components/ui/MaterialIcon';

interface StickyCheckoutBarProps {
  price: number;
  isSubmitting: boolean;
  formId: string;
}

export function StickyCheckoutBar({ price, isSubmitting, formId }: StickyCheckoutBarProps) {
  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur-md shadow-2xl pb-safe border-t border-border-sand/60">
      <div className="px-margin-mobile pt-3 pb-3 flex flex-col gap-2.5 max-w-lg mx-auto">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-baseline gap-1.5">
            <span className="font-headline-sm text-headline-sm text-on-surface font-bold">
              ₹{price}
            </span>
          </div>
        </div>

        <button
          type="submit"
          form={formId}
          disabled={isSubmitting}
          className="w-full h-12 bg-primary active:bg-primary-container text-on-primary rounded-lg font-label-lg text-label-lg uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.99] disabled:opacity-75"
        >
          {isSubmitting ? (
            <>
              <MaterialIcon name="sync" className="animate-spin text-[20px]" />
              <span>Submitting...</span>
            </>
          ) : (
            <>
              <span>Continue to Payment (₹{price})</span>
              <MaterialIcon name="lock" className="text-[18px]" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
