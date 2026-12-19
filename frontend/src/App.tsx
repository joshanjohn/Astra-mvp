import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AstraOrderProvider } from './context/AstraOrderContext';
import { CatalogHomePage } from './features/catalog/view/pages/CatalogHomePage';
import { OrderIntakePage } from './features/intake/view/pages/OrderIntakePage';
import { KundaliGeneratorPage } from './features/kundali/view/pages/KundaliGeneratorPage';
import { KundliMatchingPage } from './features/tools/view/pages/KundliMatchingPage';
import { ReportDeliveryPage } from './features/report/view/pages/ReportDeliveryPage';
import { OrderTrackingPage } from './features/tracking/view/pages/OrderTrackingPage';

export function App() {
  return (
    <AstraOrderProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<CatalogHomePage />} />
          <Route path="/kundali" element={<KundaliGeneratorPage />} />
          <Route path="/matching" element={<KundliMatchingPage />} />
          <Route path="/order" element={<OrderIntakePage />} />
          <Route path="/orders/tracking" element={<OrderTrackingPage />} />
          <Route path="/report" element={<ReportDeliveryPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AstraOrderProvider>
  );
}

export default App;
