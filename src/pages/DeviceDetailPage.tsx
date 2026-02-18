import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  useDevice,
  useDeleteDevice,
  DEVICE_STATUS_LABELS,
  DEVICE_CATEGORY_LABELS,
  DEVICE_STATUS_COLORS,
} from "@/hooks/useDevices";
import { useLocations } from "@/hooks/useLocations";
import { useDepartments } from "@/hooks/useDepartments";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ArrowLeft, Pencil, Trash2, Loader2 } from "lucide-react";
import { format } from "date-fns";

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  if (!value || value === "—") return null;
  return (
    <div className="flex flex-col sm:flex-row sm:items-start py-2.5 border-b last:border-0">
      <dt className="text-sm text-muted-foreground sm:w-44 shrink-0">{label}</dt>
      <dd className="text-sm font-medium mt-0.5 sm:mt-0">{value}</dd>
    </div>
  );
}

export default function DeviceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const canEdit = hasRole("admin") || hasRole("technician");
  const canDelete = hasRole("admin");

  const { data: device, isLoading } = useDevice(id);
  const deleteDevice = useDeleteDevice();
  const { data: locationsList } = useLocations();
  const { data: departmentsList } = useDepartments();

  const locationName = device?.location_id
    ? locationsList?.find((l) => l.id === device.location_id)?.name || device.location
    : device?.location;
  const departmentName = device?.department_id
    ? departmentsList?.find((d) => d.id === device.department_id)?.name || device.department
    : device?.department;

  const handleDelete = () => {
    if (id) {
      deleteDevice.mutate(id, { onSuccess: () => navigate("/devices") });
    }
  };

  if (isLoading) {
    return (
      <div className="page-container flex justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!device) {
    return (
      <div className="page-container text-center py-12">
        <p className="text-muted-foreground">Device not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate("/devices")}>
          Back to Devices
        </Button>
      </div>
    );
  }

  const formatDate = (d: string | null) => (d ? format(new Date(d), "MMM d, yyyy") : null);
  const formatCost = (c: number | null) =>
    c != null ? `$${c.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : null;

  return (
    <div className="page-container max-w-3xl">
      <Button variant="ghost" className="mb-4" onClick={() => navigate("/devices")}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Devices
      </Button>

      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="page-title">{device.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="secondary" className={DEVICE_STATUS_COLORS[device.status]}>
              {DEVICE_STATUS_LABELS[device.status]}
            </Badge>
            <span className="text-sm text-muted-foreground">
              {DEVICE_CATEGORY_LABELS[device.category]}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          {canEdit && (
            <Button variant="outline" asChild>
              <Link to={`/devices/${device.id}/edit`}>
                <Pencil className="w-4 h-4 mr-2" /> Edit
              </Link>
            </Button>
          )}
          {canDelete && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive"><Trash2 className="w-4 h-4 mr-2" /> Delete</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Device</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently remove "{device.name}" from the system.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-base">Identification</CardTitle></CardHeader>
          <CardContent>
            <dl>
              <DetailRow label="Manufacturer" value={device.manufacturer} />
              <DetailRow label="Model" value={device.model} />
              <DetailRow label="Serial Number" value={device.serial_number} />
              <DetailRow label="Asset Tag" value={device.asset_tag} />
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Procurement</CardTitle></CardHeader>
          <CardContent>
            <dl>
              <DetailRow label="Purchase Date" value={formatDate(device.purchase_date)} />
              <DetailRow label="Purchase Cost" value={formatCost(device.purchase_cost)} />
              <DetailRow label="Warranty Expiration" value={formatDate(device.warranty_expiration)} />
              <DetailRow label="Supplier" value={device.supplier} />
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Organization</CardTitle></CardHeader>
          <CardContent>
            <dl>
              <DetailRow label="Location" value={locationName} />
              <DetailRow label="Department" value={departmentName} />
              <DetailRow label="Responsible Person" value={device.responsible_person} />
            </dl>
          </CardContent>
        </Card>

        {device.notes && (
          <Card>
            <CardHeader><CardTitle className="text-base">Notes</CardTitle></CardHeader>
            <CardContent>
              <p className="text-sm whitespace-pre-wrap">{device.notes}</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle className="text-base">System</CardTitle></CardHeader>
          <CardContent>
            <dl>
              <DetailRow label="Created" value={format(new Date(device.created_at), "MMM d, yyyy HH:mm")} />
              <DetailRow label="Last Updated" value={format(new Date(device.updated_at), "MMM d, yyyy HH:mm")} />
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
