import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import AppLayout from "@/components/AppLayout";
import AuthPage from "@/pages/AuthPage";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import DashboardPage from "@/pages/DashboardPage";
import SettingsPage from "@/pages/SettingsPage";
import UsersPage from "@/pages/UsersPage";
import DevicesPage from "@/pages/DevicesPage";
import DeviceFormPage from "@/pages/DeviceFormPage";
import DeviceDetailPage from "@/pages/DeviceDetailPage";
import LocationsPage from "@/pages/LocationsPage";
import DepartmentsPage from "@/pages/DepartmentsPage";
import TicketsPage from "@/pages/TicketsPage";
import TicketFormPage from "@/pages/TicketFormPage";
import TicketDetailPage from "@/pages/TicketDetailPage";
import MaintenanceHistoryPage from "@/pages/MaintenanceHistoryPage";
import MaintenanceFormPage from "@/pages/MaintenanceFormPage";
import MaintenanceDetailPage from "@/pages/MaintenanceDetailPage";
import PreventiveMaintenancePage from "@/pages/PreventiveMaintenancePage";
import PreventiveMaintenanceFormPage from "@/pages/PreventiveMaintenanceFormPage";
import PreventiveMaintenanceDetailPage from "@/pages/PreventiveMaintenanceDetailPage";
import SparePartsPage from "@/pages/SparePartsPage";
import SparePartFormPage from "@/pages/SparePartFormPage";
import SparePartDetailPage from "@/pages/SparePartDetailPage";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

function AuthRedirect({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/" replace />;
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/auth" element={<AuthRedirect><AuthPage /></AuthRedirect>} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AppLayout><DashboardPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/devices"
              element={
                <ProtectedRoute>
                  <AppLayout><DevicesPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/devices/new"
              element={
                <ProtectedRoute>
                  <AppLayout><DeviceFormPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/devices/:id"
              element={
                <ProtectedRoute>
                  <AppLayout><DeviceDetailPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/devices/:id/edit"
              element={
                <ProtectedRoute>
                  <AppLayout><DeviceFormPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/locations"
              element={
                <ProtectedRoute>
                  <AppLayout><LocationsPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/tickets"
              element={
                <ProtectedRoute>
                  <AppLayout><TicketsPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/tickets/new"
              element={
                <ProtectedRoute>
                  <AppLayout><TicketFormPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/tickets/:id"
              element={
                <ProtectedRoute>
                  <AppLayout><TicketDetailPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/tickets/:id/edit"
              element={
                <ProtectedRoute>
                  <AppLayout><TicketFormPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/maintenance"
              element={
                <ProtectedRoute>
                  <AppLayout><MaintenanceHistoryPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/maintenance/new"
              element={
                <ProtectedRoute>
                  <AppLayout><MaintenanceFormPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/maintenance/:id"
              element={
                <ProtectedRoute>
                  <AppLayout><MaintenanceDetailPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/maintenance/:id/edit"
              element={
                <ProtectedRoute>
                  <AppLayout><MaintenanceFormPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/preventive-maintenance"
              element={
                <ProtectedRoute>
                  <AppLayout><PreventiveMaintenancePage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/preventive-maintenance/new"
              element={
                <ProtectedRoute>
                  <AppLayout><PreventiveMaintenanceFormPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/preventive-maintenance/:id"
              element={
                <ProtectedRoute>
                  <AppLayout><PreventiveMaintenanceDetailPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/preventive-maintenance/:id/edit"
              element={
                <ProtectedRoute>
                  <AppLayout><PreventiveMaintenanceFormPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/spare-parts"
              element={
                <ProtectedRoute>
                  <AppLayout><SparePartsPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/spare-parts/new"
              element={
                <ProtectedRoute>
                  <AppLayout><SparePartFormPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/spare-parts/:id/edit"
              element={
                <ProtectedRoute>
                  <AppLayout><SparePartFormPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/spare-parts/:id"
              element={
                <ProtectedRoute>
                  <AppLayout><SparePartDetailPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/departments"
              element={
                <ProtectedRoute>
                  <AppLayout><DepartmentsPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <AppLayout><SettingsPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute>
                  <AppLayout><UsersPage /></AppLayout>
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
