import { useAuth } from "@/contexts/AuthContext";
import { useDevices } from "@/hooks/useDevices";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LayoutDashboard, Wrench, Users, AlertCircle } from "lucide-react";

export default function DashboardPage() {
  const { profile, roles } = useAuth();
  const { data: devices } = useDevices();

  const totalDevices = devices?.length ?? 0;
  const inService = devices?.filter((d) => d.status === "in_service").length ?? 0;
  const underRepair = devices?.filter((d) => d.status === "under_repair").length ?? 0;

  return (
    <div className="page-container">
      <h1 className="page-title">Dashboard</h1>
      <p className="page-subtitle">
        Welcome back, {profile?.full_name || "User"}. Here's an overview of your system.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Devices</CardTitle>
            <Wrench className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalDevices}</p>
            <p className="text-xs text-muted-foreground">{inService} in service</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Under Repair</CardTitle>
            <AlertCircle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{underRepair}</p>
            <p className="text-xs text-muted-foreground">Devices needing attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Open Tickets</CardTitle>
            <AlertCircle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">0</p>
            <p className="text-xs text-muted-foreground">No open tickets</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Your Role</CardTitle>
            <LayoutDashboard className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold capitalize">{roles[0] || "user"}</p>
            <p className="text-xs text-muted-foreground">Current permissions</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Getting Started</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p>✓ Module 1: Core Framework — Active</p>
          <p>✓ Module 2: Device Management — Active</p>
          <p className="text-foreground/50">○ Module 3: Locations — Coming next</p>
          <p className="text-foreground/50">○ Module 4: Maintenance Tickets — Planned</p>
        </CardContent>
      </Card>
    </div>
  );
}
