import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  useTicket,
  useTicketComments,
  useCreateTicketComment,
  useUpdateTicket,
  TICKET_STATUS_LABELS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_COLORS,
  TICKET_PRIORITY_COLORS,
  TicketStatus,
} from "@/hooks/useTickets";
import { useDevice } from "@/hooks/useDevices";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Pencil } from "lucide-react";
import { format } from "date-fns";

export default function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const canEdit = hasRole("admin") || hasRole("technician");

  const { data: ticket, isLoading } = useTicket(id);
  const { data: comments } = useTicketComments(id);
  const createComment = useCreateTicketComment();
  const updateTicket = useUpdateTicket();

  const [newComment, setNewComment] = useState("");

  const handleStatusChange = async (status: string) => {
    if (!id) return;
    const payload: any = { id, status };
    if (status === "closed") payload.closed_at = new Date().toISOString();
    await updateTicket.mutateAsync(payload);
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !id) return;
    await createComment.mutateAsync({ ticket_id: id, content: newComment.trim() });
    setNewComment("");
  };

  if (isLoading) return <div className="p-6 text-muted-foreground">Loading...</div>;
  if (!ticket) return <div className="p-6 text-muted-foreground">Ticket not found.</div>;

  return (
    <div className="p-4 md:p-6 max-w-3xl space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate("/tickets")}>
          <ArrowLeft className="w-4 h-4" />
        </Button>
        <h1 className="text-2xl font-bold flex-1">{ticket.title}</h1>
        {canEdit && (
          <Button variant="outline" size="sm" asChild>
            <Link to={`/tickets/${id}/edit`}><Pencil className="w-4 h-4 mr-2" /> Edit</Link>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-sm">Details</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              {canEdit ? (
                <Select value={ticket.status} onValueChange={handleStatusChange}>
                  <SelectTrigger className="w-[160px] h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(TICKET_STATUS_LABELS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Badge variant="secondary" className={TICKET_STATUS_COLORS[ticket.status]}>
                  {TICKET_STATUS_LABELS[ticket.status]}
                </Badge>
              )}
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Priority</span>
              <Badge variant="secondary" className={TICKET_PRIORITY_COLORS[ticket.priority]}>
                {TICKET_PRIORITY_LABELS[ticket.priority]}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Due Date</span>
              <span>{ticket.due_date ? format(new Date(ticket.due_date), "MMM d, yyyy") : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Created</span>
              <span>{format(new Date(ticket.created_at), "MMM d, yyyy HH:mm")}</span>
            </div>
            {ticket.closed_at && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Closed</span>
                <span>{format(new Date(ticket.closed_at), "MMM d, yyyy HH:mm")}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Description</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {ticket.description || "No description provided."}
            </p>
          </CardContent>
        </Card>
      </div>

      {ticket.resolution_notes && (
        <Card>
          <CardHeader><CardTitle className="text-sm">Resolution Notes</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{ticket.resolution_notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Comments */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Comments</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {comments?.length ? (
            comments.map((c) => (
              <div key={c.id} className="border-b pb-3 last:border-0 last:pb-0">
                <p className="text-sm">{c.content}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {format(new Date(c.created_at), "MMM d, yyyy HH:mm")}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No comments yet.</p>
          )}

          <div className="space-y-2 pt-2">
            <Textarea
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              rows={3}
            />
            <Button
              size="sm"
              onClick={handleAddComment}
              disabled={!newComment.trim() || createComment.isPending}
            >
              Add Comment
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
