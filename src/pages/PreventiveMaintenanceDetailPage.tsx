import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  usePreventiveMaintenanceRecord,
  PM_TYPE_LABELS,
  PM_FREQUENCY_LABELS,
  PM_TYPE_COLORS,
  PM_FREQUENCY_COLORS,
} from "@/hooks/usePreventiveMaintenance";
import { useDevice } from "@/hooks/useDevices";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Pencil } from "lucide-react";
import { format, isPast, isToday } from "date-fns";

export default function PreventiveMaintenanceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const canEdit = hasRole("admin") || hasRole("technician");

  const { data: record, isLoading } = usePreventiveMaintenanceRecord(id);
  const { data: device } = useDevice(record?.device_id);

  if (isLoading) return <div className="p-6 text-muted-foreground">Loading...</div>;
  if (!record) return <div className="p-6 text-muted-foreground">Schedule not found.</div>;

  const isOverdue = isPast(new Date(record.next_due_date)) && !isToday(new Date(record.next_due_date));

  return (
    <div className="p-4 md:p-6 max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/preventive-maintenance")}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h1 className="text-2xl font-bold flex-1">{record.title}</h1>
        <Badge variant={record.is_active ? "default" : "secondary"}>
          {record.is_active ? "Active" : "Inactive"}
        </Badge>
        {canEdit && (
          <Button variant="outline" size="sm" asChild>
            <Link to={`/preventive-maintenance/${id}/edit`}><Pencil className="w-4 h-4 mr-2" /> Edit</Link>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-sm">Schedule Details</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Type</span>
              <Badge variant="secondary" className={PM_TYPE_COLORS[record.maintenance_type]}>
                {PM_TYPE_LABELS[record.maintenance_type]}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Frequency</span>
              <Badge variant="secondary" className={PM_FREQUENCY_COLORS[record.frequency]}>
                {record.interval_value > 1 ? `Every ${record.interval_value} ` : ""}{PM_FREQUENCY_LABELS[record.frequency]}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Device</span>
              <span>{device ? (
                <Link to={`/devices/${device.id}`} className="text-primary underline">{device.name}</Link>
              ) : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estimated Hours</span>
              <span>{record.estimated_hours ?? "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estimated Cost</span>
              <span>{record.estimated_cost != null ? `$${record.estimated_cost.toFixed(2)}` : "—"}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Dates</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Start Date</span>
              <span>{format(new Date(record.start_date), "MMM d, yyyy")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Next Due</span>
              <span className={isOverdue ? "text-destructive font-semibold" : ""}>
                {format(new Date(record.next_due_date), "MMM d, yyyy")}
                {isOverdue && " (Overdue)"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last Performed</span>
              <span>{record.last_performed_date ? format(new Date(record.last_performed_date), "MMM d, yyyy") : "Never"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Created</span>
              <span>{format(new Date(record.created_at), "MMM d, yyyy HH:mm")}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {record.description && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Description</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{record.description}</p>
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
