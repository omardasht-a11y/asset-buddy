import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  useMaintenanceRecord,
  MAINTENANCE_TYPE_LABELS,
  MAINTENANCE_STATUS_LABELS,
  MAINTENANCE_TYPE_COLORS,
  MAINTENANCE_STATUS_COLORS,
} from "@/hooks/useMaintenanceHistory";
import { useDevice } from "@/hooks/useDevices";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Pencil } from "lucide-react";
import { format } from "date-fns";

export default function MaintenanceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const canEdit = hasRole("admin") || hasRole("technician");

  const { data: record, isLoading } = useMaintenanceRecord(id);
  const { data: device } = useDevice(record?.device_id);

  if (isLoading) return <div className="p-6 text-muted-foreground">Loading...</div>;
  if (!record) return <div className="p-6 text-muted-foreground">Record not found.</div>;

  return (
    <div className="p-4 md:p-6 max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/maintenance")}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h1 className="text-2xl font-bold flex-1">{record.title}</h1>
        {canEdit && (
          <Button variant="outline" size="sm" asChild>
            <Link to={`/maintenance/${id}/edit`}><Pencil className="w-4 h-4 mr-2" /> Edit</Link>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-sm">Details</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Type</span>
              <Badge variant="secondary" className={MAINTENANCE_TYPE_COLORS[record.maintenance_type]}>
                {MAINTENANCE_TYPE_LABELS[record.maintenance_type]}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <Badge variant="secondary" className={MAINTENANCE_STATUS_COLORS[record.status]}>
                {MAINTENANCE_STATUS_LABELS[record.status]}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Device</span>
              <span>{device ? (
                <Link to={`/devices/${device.id}`} className="text-primary underline">{device.name}</Link>
              ) : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Labor Hours</span>
              <span>{record.labor_hours ?? "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cost</span>
              <span>{record.cost != null ? `$${record.cost.toFixed(2)}` : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Started</span>
              <span>{record.started_at ? format(new Date(record.started_at), "MMM d, yyyy HH:mm") : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Completed</span>
              <span>{record.completed_at ? format(new Date(record.completed_at), "MMM d, yyyy HH:mm") : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Created</span>
              <span>{format(new Date(record.created_at), "MMM d, yyyy HH:mm")}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Description</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {record.description || "No description provided."}
            </p>
          </CardContent>
        </Card>
      </div>

      {record.work_performed && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Work Performed</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{record.work_performed}</p>
          </CardContent>
        </Card>
      )}

      {record.parts_used && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Parts Used</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{record.parts_used}</p>
          </CardContent>
        </Card>
      )}

      {record.notes && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Notes</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{record.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
