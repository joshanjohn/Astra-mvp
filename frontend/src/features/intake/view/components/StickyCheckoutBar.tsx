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
            <span className="font-label-sm text-label-sm text-text-muted">incl. 18% GST</span>
          </div>
          <div className="flex items-center gap-1 text-status-success font-label-sm text-label-sm">
            <MaterialIcon name="security" filled className="text-[15px]" />
            <span>Verified Jyotish Counsel</span>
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
              <span>Initiating Secure Gateway...</span>
            </>
          ) : (
            <>
              <span>Proceed to Secure Payment (₹{price})</span>
              <MaterialIcon name="lock" className="text-[18px]" />
            </>
          )}
        </button>

        <div className="flex items-center justify-center gap-4 text-text-muted font-label-sm text-label-sm">
          <span className="flex items-center gap-1">
            <MaterialIcon name="lock" className="text-[14px]" />
            256-bit SSL
          </span>
          <span aria-hidden="true" className="w-1 h-1 rounded-full bg-surface-dim" />
          <span className="flex items-center gap-1">
            <MaterialIcon name="account_balance_wallet" className="text-[14px]" />
            UPI &amp; Cards
          </span>
          <span aria-hidden="true" className="w-1 h-1 rounded-full bg-surface-dim" />
          <span>No recurring charges</span>
        </div>
      </div>
    </div>
  );
}
