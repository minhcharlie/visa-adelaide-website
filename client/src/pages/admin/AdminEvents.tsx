import { trpc } from "@/lib/trpc";
import { EVENT_TYPES } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2, Calendar, MapPin } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminEvents() {
  const utils = trpc.useUtils();
  const { data: events, isLoading } = trpc.events.listAll.useQuery({ limit: 50, offset: 0 });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    title: "", description: "",
    eventType: "social" as "social" | "academic" | "career" | "cultural" | "sports" | "other",
    imageUrl: "", location: "", startDate: "", endDate: "",
    maxAttendees: undefined as number | undefined,
  });

  const createMutation = trpc.events.create.useMutation({
    onSuccess: () => { utils.events.listAll.invalidate(); resetForm(); toast.success("Event created!"); },
    onError: (e: any) => toast.error(e.message),
  });
  const updateMutation = trpc.events.update.useMutation({
    onSuccess: () => { utils.events.listAll.invalidate(); resetForm(); toast.success("Event updated!"); },
    onError: (e: any) => toast.error(e.message),
  });
  const deleteMutation = trpc.events.delete.useMutation({
    onSuccess: () => { utils.events.listAll.invalidate(); toast.success("Event deleted!"); },
  });

  const resetForm = () => {
    setForm({ title: "", description: "", eventType: "social", imageUrl: "", location: "", startDate: "", endDate: "", maxAttendees: undefined });
    setEditingId(null);
    setDialogOpen(false);
  };

  const openEdit = (event: any) => {
    setForm({
      title: event.title, description: event.description,
      eventType: event.eventType as any, imageUrl: event.imageUrl || "",
      location: event.location || "",
      startDate: event.startDate ? new Date(event.startDate).toISOString().slice(0, 16) : "",
      endDate: event.endDate ? new Date(event.endDate).toISOString().slice(0, 16) : "",
      maxAttendees: event.maxAttendees || undefined,
    });
    setEditingId(event.id);
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.startDate) { toast.error("Title, description, and start date are required"); return; }
    if (editingId) {
      updateMutation.mutate({ id: editingId, ...form, maxAttendees: form.maxAttendees || undefined });
    } else {
      createMutation.mutate({ ...form, maxAttendees: form.maxAttendees || undefined });
    }
  };

  const update = (key: string, value: any) => setForm(prev => ({ ...prev, [key]: value }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#8B1A1A]">Manage Events</h1>
          <p className="text-muted-foreground mt-1">Create and manage community events</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) resetForm(); setDialogOpen(open); }}>
          <DialogTrigger asChild>
            <Button className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white"><Plus className="h-4 w-4 mr-1" /> New Event</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editingId ? "Edit Event" : "Create Event"}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div><label className="block text-sm font-medium mb-1">Title *</label><Input value={form.title} onChange={e => update("title", e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Event Type</label>
                  <select value={form.eventType} onChange={e => update("eventType", e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    {Object.entries(EVENT_TYPES).map(([key, label]) => (<option key={key} value={key}>{label}</option>))}
                  </select>
                </div>
                <div><label className="block text-sm font-medium mb-1">Location</label><Input value={form.location} onChange={e => update("location", e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Start Date *</label><Input type="datetime-local" value={form.startDate} onChange={e => update("startDate", e.target.value)} /></div>
                <div><label className="block text-sm font-medium mb-1">End Date</label><Input type="datetime-local" value={form.endDate} onChange={e => update("endDate", e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Max Attendees</label><Input type="number" value={form.maxAttendees || ""} onChange={e => update("maxAttendees", e.target.value ? parseInt(e.target.value) : undefined)} /></div>
                <div><label className="block text-sm font-medium mb-1">Image URL</label><Input value={form.imageUrl} onChange={e => update("imageUrl", e.target.value)} /></div>
              </div>
              <div><label className="block text-sm font-medium mb-1">Description *</label>
                <textarea value={form.description} onChange={e => update("description", e.target.value)} className="w-full min-h-[150px] rounded-md border border-input bg-background px-3 py-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
                <Button type="submit" className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingId ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-[#8B1A1A]" /></div>
      ) : (
        <div className="space-y-3">
          {events?.map((event: any) => (
            <Card key={event.id} className="bg-white">
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold truncate">{event.title}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      event.status === "upcoming" ? "bg-green-100 text-green-700" :
                      event.status === "ongoing" ? "bg-blue-100 text-blue-700" :
                      event.status === "completed" ? "bg-gray-100 text-gray-700" :
                      "bg-red-100 text-red-700"
                    }`}>{event.status}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(event.startDate).toLocaleDateString("en-AU")}</span>
                    {event.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {event.location}</span>}
                    <span className="capitalize">{EVENT_TYPES[event.eventType as keyof typeof EVENT_TYPES] || event.eventType}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(event)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => { if (confirm("Delete?")) deleteMutation.mutate({ id: event.id }); }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {(!events || events.length === 0) && <div className="text-center py-12 bg-white rounded-xl"><p className="text-muted-foreground">No events yet.</p></div>}
        </div>
      )}
    </div>
  );
}
