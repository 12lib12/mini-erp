import { createBrowserRouter, Navigate } from "react-router";
import LoginPage from "./pages/LoginPage";
import DashboardLayout from "./layouts/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import ItemsPage from "./pages/ItemsPage";
import CreatePurchaseOrder from "./pages/CreatePurchaseOrder";
import PurchaseListPage from "./pages/PurchaseListPage";
import CreateSalesOrder from "./pages/CreateSalesOrder";
import InventoryStock from "./pages/InventoryStock";
import SalesPage from "./pages/SalesPage";
import TrialBalance from "./pages/TrialBalance";
import SettingsPage from "./pages/SettingsPage";
import InvoicePreview from "./pages/InvoicePreview";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/",
    element: <ProtectedRoute><DashboardLayout /></ProtectedRoute>,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "items", element: <ItemsPage /> },
      { path: "purchase", element: <PurchaseListPage /> },
      { path: "purchase/create", element: <CreatePurchaseOrder /> },
      { path: "inventory", element: <InventoryStock /> },
      { path: "sales", element: <SalesPage /> },
      { path: "sales/create", element: <CreateSalesOrder /> },
      { path: "accounting/trial-balance", element: <TrialBalance /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "invoice/:id", element: <InvoicePreview /> },
    ],
  },
]);
