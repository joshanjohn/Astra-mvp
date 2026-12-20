import { PageShell } from '../../../../components/layout/PageShell';
import { useAstraOrder } from '../../../../context/AstraOrderContext';
import { usePageMetadata } from '../../../../utils/seoHelper';
import { routeMeta } from '../../../../seo/routes';
import { AssistanceAndAssurance } from '../components/AssistanceAndAssurance';
import { ConsultationDocketCard } from '../components/ConsultationDocketCard';
import { DirectCallUpsellCard } from '../components/DirectCallUpsellCard';
import { FulfillmentTimeline } from '../components/FulfillmentTimeline';
import { OrderConfirmationBanner } from '../components/OrderConfirmationBanner';
import { SlaCountdownCard } from '../components/SlaCountdownCard';

/**
 * Screen 03: Order Tracking & SLA Pipeline.
 */
export function OrderTrackingPage() {
  usePageMetadata(routeMeta('/orders/tracking'));

  const { orderIntake, docketReference } = useAstraOrder();

  return (
    <PageShell mobileHeaderTitle="Order Tracking">
      <div className="max-w-[1280px] w-full mx-auto px-margin-mobile md:px-margin py-space-md md:py-space-xl">
        <OrderConfirmationBanner docketReference={docketReference} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
          <div className="lg:col-span-7 space-y-space-lg">
            <SlaCountdownCard />
            <FulfillmentTimeline />
          </div>

          <div className="lg:col-span-5 space-y-space-lg">
            <ConsultationDocketCard orderIntake={orderIntake} />
            <DirectCallUpsellCard />
            <AssistanceAndAssurance />
          </div>
        </div>
      </div>
    </PageShell>
  );
}
