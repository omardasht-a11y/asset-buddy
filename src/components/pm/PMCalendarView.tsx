import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
  isPast,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { PreventiveMaintenanceRecord } from "@/hooks/usePreventiveMaintenance";
import { PM_TYPE_LABELS, PM_TYPE_COLORS } from "@/hooks/usePreventiveMaintenance";

interface PMCalendarViewProps {
  records: PreventiveMaintenanceRecord[];
  deviceMap: Map<string, string>;
}

export default function PMCalendarView({ records, deviceMap }: PMCalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  // Build days array
  const days = useMemo(() => {
    const result: Date[] = [];
    let day = calStart;
    while (day <= calEnd) {
      result.push(day);
      day = addDays(day, 1);
    }
    return result;
  }, [calStart, calEnd]);

  // Map records to their next_due_date
  const recordsByDate = useMemo(() => {
    const map = new Map<string, PreventiveMaintenanceRecord[]>();
    records.forEach((r) => {
      const key = r.next_due_date; // YYYY-MM-DD
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(r);
    });
    return map;
  }, [records]);

  const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="space-y-4">
      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <Button variant="outline" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <h2 className="text-lg font-semibold">{format(currentMonth, "MMMM yyyy")}</h2>
        <Button variant="outline" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      {/* Calendar grid */}
      <div className="border rounded-lg overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-7 bg-muted">
          {weekDays.map((d) => (
            <div key={d} className="px-2 py-2 text-xs font-medium text-muted-foreground text-center border-b">
              {d}
            </div>
          ))}
        </div>

        {/* Days */}
        <div className="grid grid-cols-7">
          {days.map((day, i) => {
            const dateKey = format(day, "yyyy-MM-dd");
            const dayRecords = recordsByDate.get(dateKey) || [];
            const inMonth = isSameMonth(day, currentMonth);
            const today = isToday(day);

            return (
              <div
                key={i}
                className={cn(
                  "min-h-[100px] border-b border-r p-1.5 transition-colors",
                  !inMonth && "bg-muted/40",
                  today && "bg-primary/5"
                )}
              >
                <div className={cn(
                  "text-xs font-medium mb-1",
                  !inMonth && "text-muted-foreground/50",
                  today && "text-primary font-bold"
                )}>
                  {format(day, "d")}
                </div>
                <div className="space-y-0.5">
                  {dayRecords.slice(0, 3).map((r) => {
                    const overdue = isPast(new Date(r.next_due_date)) && !isToday(new Date(r.next_due_date));
                    return (
                      <Link
                        key={r.id}
                        to={`/preventive-maintenance/${r.id}`}
                        className={cn(
                          "block text-[10px] leading-tight px-1.5 py-1 rounded truncate transition-colors",
                          overdue
                            ? "bg-destructive/10 text-destructive hover:bg-destructive/20"
                            : "bg-primary/10 text-primary hover:bg-primary/20"
                        )}
                        title={`${r.title} — ${deviceMap.get(r.device_id) || "Unknown device"}`}
                      >
                        {r.title}
                      </Link>
                    );
                  })}
                  {dayRecords.length > 3 && (
                    <span className="text-[10px] text-muted-foreground px-1.5">
                      +{dayRecords.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-primary/10 border border-primary/30" />
          <span>Scheduled</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-destructive/10 border border-destructive/30" />
          <span>Overdue</span>
        </div>
      </div>
    </div>
  );
}
