import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { StoreProvider } from '@/store/StoreContext'
import { ToastProvider } from '@/components/ui/Toast'
import { AppShell } from '@/components/layout/AppShell'
import Dashboard from '@/pages/Dashboard'
import Purchase from '@/pages/Purchase'
import JobWorkPage from '@/pages/JobWork'
import Stock from '@/pages/Stock'
import Schools from '@/pages/Schools'
import Billing from '@/pages/Billing'
import Invoices from '@/pages/Invoices'
import Sync from '@/pages/Sync'
import Reports from '@/pages/Reports'
import SettingsPage from '@/pages/Settings'
import InvoiceView from '@/pages/InvoiceView'
import PurchaseNew from '@/pages/forms/PurchaseNew'
import FabricNew from '@/pages/forms/FabricNew'
import JobWorkNew from '@/pages/forms/JobWorkNew'
import JobWorkReceive from '@/pages/forms/JobWorkReceive'
import ItemNew from '@/pages/forms/ItemNew'
import StockTransfer from '@/pages/forms/StockTransfer'
import StockAdjust from '@/pages/forms/StockAdjust'
import SchoolNew from '@/pages/forms/SchoolNew'
import AllocationNew from '@/pages/forms/AllocationNew'
import LocationNew from '@/pages/forms/LocationNew'

export default function App() {
  return (
    <StoreProvider>
      <ToastProvider>
        <HashRouter>
          <Routes>
            {/* Stands on its own — opened in a new tab, prints as a clean A4 sheet */}
            <Route path="/invoice/:id" element={<InvoiceView />} />
            <Route element={<AppShell />}>
              <Route path="/" element={<Dashboard />} />

              <Route path="/purchase" element={<Purchase />} />
              <Route path="/purchase/new" element={<PurchaseNew />} />
              <Route path="/purchase/fabric-new" element={<FabricNew />} />

              <Route path="/jobwork" element={<JobWorkPage />} />
              <Route path="/jobwork/new" element={<JobWorkNew />} />
              <Route path="/jobwork/:id/receive" element={<JobWorkReceive />} />

              <Route path="/stock" element={<Stock />} />
              <Route path="/stock/new" element={<ItemNew />} />
              <Route path="/stock/:id/transfer" element={<StockTransfer />} />
              <Route path="/stock/:id/adjust" element={<StockAdjust />} />

              <Route path="/schools" element={<Schools />} />
              <Route path="/schools/new" element={<SchoolNew />} />
              <Route path="/schools/allocate" element={<AllocationNew />} />

              <Route path="/billing" element={<Billing />} />
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/sync" element={<Sync />} />
              <Route path="/reports" element={<Reports />} />

              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/settings/locations/new" element={<LocationNew />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </HashRouter>
      </ToastProvider>
    </StoreProvider>
  )
}
