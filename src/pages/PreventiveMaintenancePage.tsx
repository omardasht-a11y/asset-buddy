import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  usePreventiveMaintenance,
  useDeletePreventiveMaintenance,
  PM_TYPE_LABELS,
  PM_FREQUENCY_LABELS,
  PM_TYPE_COLORS,
  PM_FREQUENCY_COLORS,
  PMMaintenanceType,
  PMFrequency,
} from "@/hooks/usePreventiveMaintenance";
import { useDevices } from "@/hooks/useDevices";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Search, Trash2, Eye, CalendarClock, List, CalendarDays } from "lucide-react";
import { format, isPast, isToday, addDays } from "date-fns";
import PMCalendarView from "@/components/pm/PMCalendarView";

export default function PreventiveMaintenancePage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [activeFilter, setActiveFilter] = useState("");
  const [view, setView] = useState<"list" | "calendar">("list");
  const { hasRole } = useAuth();
  const canCreate = hasRole("admin") || hasRole("technician");
  const canDelete = hasRole("admin");

  const { data: records, isLoading } = usePreventiveMaintenance({
    search: search || undefined,
    maintenance_type: typeFilter || undefined,
    is_active: activeFilter === "" ? undefined : activeFilter === "active",
  });
  const { data: devices } = useDevices();
  const deleteRecord = useDeletePreventiveMaintenance();

  const deviceMap = new Map(devices?.map((d) => [d.id, d.name]) ?? []);

  const getDueStatus = (dateStr: string) => {
    const date = new Date(dateStr);
    if (isPast(date) && !isToday(date)) return "overdue";
    if (isToday(date) || isPast(addDays(date, -7))) return "upcoming";
    return "ok";
  };

  return (
    <div className="p-4 md:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarClock className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold">Preventive Maintenance</h1>
        </div>
        <div className="flex items-center gap-2">
          <Tabs value={view} onValueChange={(v) => setView(v as "list" | "calendar")}>
            <TabsList>
              <TabsTrigger value="list" className="gap-1.5">
                <List className="w-3.5 h-3.5" /> List
              </TabsTrigger>
              <TabsTrigger value="calendar" className="gap-1.5">
                <CalendarDays className="w-3.5 h-3.5" /> Calendar
              </TabsTrigger>
            </TabsList>
          </Tabs>
          {canCreate && (
            <Button asChild>
              <Link to="/preventive-maintenance/new"><Plus className="w-4 h-4 mr-2" /> New Schedule</Link>
            </Button>
          )}
        </div>
      </div>

      {view === "list" && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search schedules..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v === "all" ? "" : v)}>
            <SelectTrigger className="w-[160px]"><SelectValue placeholder="All Types" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {Object.entries(PM_TYPE_LABELS).map(([k, v]) => (
                <SelectItem key={k} value={k}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={activeFilter} onValueChange={(v) => setActiveFilter(v === "all" ? "" : v)}>
            <SelectTrigger className="w-[140px]"><SelectValue placeholder="All Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : view === "calendar" ? (
        <PMCalendarView records={records || []} deviceMap={deviceMap} />
      ) : !records?.length ? (
        <p className="text-muted-foreground">No preventive maintenance schedules found.</p>
      ) : (
        <div className="border rounded-lg overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Device</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Frequency</TableHead>
                <TableHead>Next Due</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((r) => {
                const dueStatus = getDueStatus(r.next_due_date);
                return (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.title}</TableCell>
                    <TableCell>{deviceMap.get(r.device_id) || "—"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={PM_TYPE_COLORS[r.maintenance_type]}>
                        {PM_TYPE_LABELS[r.maintenance_type]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={PM_FREQUENCY_COLORS[r.frequency]}>
                        {r.interval_value > 1 ? `Every ${r.interval_value} ` : ""}{PM_FREQUENCY_LABELS[r.frequency]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className={
                        dueStatus === "overdue" ? "text-destructive font-semibold" :
                        dueStatus === "upcoming" ? "text-yellow-600 dark:text-yellow-400 font-medium" : ""
                      }>
                        {format(new Date(r.next_due_date), "MMM d, yyyy")}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={r.is_active ? "default" : "secondary"}>
                        {r.is_active ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button variant="ghost" size="icon" asChild>
                        <Link to={`/preventive-maintenance/${r.id}`}><Eye className="w-4 h-4" /></Link>
                      </Button>
                      {canDelete && (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon"><Trash2 className="w-4 h-4 text-destructive" /></Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Schedule?</AlertDialogTitle>
                              <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteRecord.mutate(r.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
