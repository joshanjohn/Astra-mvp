import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { AstraOrderProvider } from './context/AstraOrderContext';
import { CatalogHomePage } from './features/catalog/view/pages/CatalogHomePage';
import { OrderIntakePage } from './features/intake/view/pages/OrderIntakePage';
import { KundaliGeneratorPage } from './features/kundali/view/pages/KundaliGeneratorPage';
import { KundliMatchingPage } from './features/tools/view/pages/KundliMatchingPage';
import { MuhuratPage } from './features/tools/view/pages/MuhuratPage';
import { PanchangPage } from './features/tools/view/pages/PanchangPage';
import { HoroscopePage } from './features/tools/view/pages/HoroscopePage';
import { PricingPage } from './features/pricing/view/pages/PricingPage';
import { ReportDetailPage } from './features/pricing/view/pages/ReportDetailPage';
import { ReportDeliveryPage } from './features/report/view/pages/ReportDeliveryPage';
import { OrderTrackingPage } from './features/tracking/view/pages/OrderTrackingPage';

/** Old /rashifal links keep their ?sign=… and land on the horoscope page. */
function RashifalRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/horoscope${search}`} replace />;
}

export function App() {
  return (
    <AstraOrderProvider>
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<CatalogHomePage />} />
            <Route path="/kundali" element={<KundaliGeneratorPage />} />
            <Route path="/matching" element={<KundliMatchingPage />} />
            <Route path="/panchang" element={<PanchangPage />} />
            <Route path="/muhurat" element={<MuhuratPage />} />
            <Route path="/horoscope" element={<HoroscopePage />} />
            <Route path="/horoscope/:sign" element={<HoroscopePage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/reports/:slug" element={<ReportDetailPage />} />
            <Route path="/rashifal" element={<RashifalRedirect />} />
            <Route path="/order" element={<OrderIntakePage />} />
            <Route path="/orders/tracking" element={<OrderTrackingPage />} />
            <Route path="/report" element={<ReportDeliveryPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </MotionConfig>
    </AstraOrderProvider>
  );
}

export default App;
