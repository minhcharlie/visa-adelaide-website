import { trpc } from "@/lib/trpc";
import { JOB_TYPES } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2, Facebook } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminJobs() {
  const utils = trpc.useUtils();
  const { data: jobs, isLoading } = trpc.jobs.listAll.useQuery({ limit: 50, offset: 0 });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    title: "", company: "", description: "",
    jobType: "part_time" as "full_time" | "part_time" | "casual" | "internship" | "volunteer",
    location: "", salary: "", contactInfo: "", sourceUrl: "",
    tags: [] as string[],
  });

  const createMutation = trpc.jobs.create.useMutation({
    onSuccess: () => { utils.jobs.listAll.invalidate(); resetForm(); toast.success("Job created!"); },
    onError: (e: any) => toast.error(e.message),
  });
  const updateMutation = trpc.jobs.update.useMutation({
    onSuccess: () => { utils.jobs.listAll.invalidate(); resetForm(); toast.success("Job updated!"); },
    onError: (e: any) => toast.error(e.message),
  });
  const deleteMutation = trpc.jobs.delete.useMutation({
    onSuccess: () => { utils.jobs.listAll.invalidate(); toast.success("Job deleted!"); },
  });

  const resetForm = () => {
    setForm({ title: "", company: "", description: "", jobType: "part_time", location: "", salary: "", contactInfo: "", sourceUrl: "", tags: [] });
    setEditingId(null);
    setDialogOpen(false);
  };

  const openEdit = (job: any) => {
    setForm({
      title: job.title, company: job.company || "", description: job.description,
      jobType: job.jobType as any, location: job.location || "", salary: job.salary || "",
      contactInfo: job.contactInfo || "", sourceUrl: job.sourceUrl || "",
      tags: (job.tags as string[]) || [],
    });
    setEditingId(job.id);
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description) { toast.error("Title and description are required"); return; }
    if (editingId) {
      updateMutation.mutate({ id: editingId, title: form.title, company: form.company, description: form.description, jobType: form.jobType, location: form.location, salary: form.salary });
    } else {
      createMutation.mutate({ ...form, sourceType: "manual" as const });
    }
  };

  const update = (key: string, value: any) => setForm(prev => ({ ...prev, [key]: value }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#8B1A1A]">Manage Jobs</h1>
          <p className="text-muted-foreground mt-1">Create and manage job listings</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) resetForm(); setDialogOpen(open); }}>
          <DialogTrigger asChild>
            <Button className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white"><Plus className="h-4 w-4 mr-1" /> New Job</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editingId ? "Edit Job" : "Create Job"}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div><label className="block text-sm font-medium mb-1">Title *</label><Input value={form.title} onChange={e => update("title", e.target.value)} /></div>
              <div><label className="block text-sm font-medium mb-1">Company</label><Input value={form.company} onChange={e => update("company", e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Job Type</label>
                  <select value={form.jobType} onChange={e => update("jobType", e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    {Object.entries(JOB_TYPES).filter(([k]) => k !== "all").map(([key, label]) => (<option key={key} value={key}>{label}</option>))}
                  </select>
                </div>
                <div><label className="block text-sm font-medium mb-1">Location</label><Input value={form.location} onChange={e => update("location", e.target.value)} /></div>
              </div>
              <div><label className="block text-sm font-medium mb-1">Salary</label><Input value={form.salary} onChange={e => update("salary", e.target.value)} placeholder="e.g., $25-30/hr" /></div>
              <div><label className="block text-sm font-medium mb-1">Description *</label>
                <textarea value={form.description} onChange={e => update("description", e.target.value)} className="w-full min-h-[150px] rounded-md border border-input bg-background px-3 py-2 text-sm" />
              </div>
              <div><label className="block text-sm font-medium mb-1">Contact Info</label>
                <textarea value={form.contactInfo} onChange={e => update("contactInfo", e.target.value)} className="w-full min-h-[60px] rounded-md border border-input bg-background px-3 py-2 text-sm" />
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
          {jobs?.map((job: any) => (
            <Card key={job.id} className="bg-white">
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold truncate">{job.title}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${job.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"}`}>{job.status}</span>
                    {job.sourceType === "facebook_sync" && <span className="flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full"><Facebook className="h-3 w-3" /> FB</span>}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{job.company || "No company"} | {JOB_TYPES[job.jobType as keyof typeof JOB_TYPES] || job.jobType}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(job)}><Pencil className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => { if (confirm("Delete?")) deleteMutation.mutate({ id: job.id }); }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {(!jobs || jobs.length === 0) && <div className="text-center py-12 bg-white rounded-xl"><p className="text-muted-foreground">No job listings yet.</p></div>}
        </div>
      )}
    </div>
  );
}
