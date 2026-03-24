import { trpc } from "@/lib/trpc";
import { NEWS_CATEGORIES } from "@/lib/constants";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminNews() {
  const utils = trpc.useUtils();
  const { data: articles, isLoading } = trpc.news.list.useQuery({ limit: 50, offset: 0 });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    title: "", summary: "", content: "",
    category: "general" as "visa_policy" | "scholarship" | "university" | "community" | "event" | "general",
    imageUrl: "", status: "published" as "draft" | "published",
  });

  const createMutation = trpc.news.create.useMutation({
    onSuccess: () => { utils.news.list.invalidate(); resetForm(); toast.success("Article created!"); },
    onError: (e: any) => toast.error(e.message),
  });

  const updateMutation = trpc.news.update.useMutation({
    onSuccess: () => { utils.news.list.invalidate(); resetForm(); toast.success("Article updated!"); },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteMutation = trpc.news.delete.useMutation({
    onSuccess: () => { utils.news.list.invalidate(); toast.success("Article deleted!"); },
    onError: (e: any) => toast.error(e.message),
  });

  const resetForm = () => {
    setForm({ title: "", summary: "", content: "", category: "general", imageUrl: "", status: "published" });
    setEditingId(null);
    setDialogOpen(false);
  };

  const openEdit = (article: any) => {
    setForm({
      title: article.title, summary: article.summary || "", content: article.content,
      category: article.category as any, imageUrl: article.imageUrl || "", status: article.status as any,
    });
    setEditingId(article.id);
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.content) { toast.error("Title and content are required"); return; }
    const slug = form.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (editingId) {
      updateMutation.mutate({ id: editingId, ...form, slug });
    } else {
      createMutation.mutate({ ...form, slug });
    }
  };

  const update = (key: string, value: any) => setForm(prev => ({ ...prev, [key]: value }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#8B1A1A]">Manage News</h1>
          <p className="text-muted-foreground mt-1">Create, edit, and publish news articles</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) resetForm(); setDialogOpen(open); }}>
          <DialogTrigger asChild>
            <Button className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white">
              <Plus className="h-4 w-4 mr-1" /> New Article
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Article" : "Create Article"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-sm font-medium mb-1">Title *</label>
                <Input value={form.title} onChange={e => update("title", e.target.value)} placeholder="Article title" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Summary</label>
                <Input value={form.summary} onChange={e => update("summary", e.target.value)} placeholder="Brief summary" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Category</label>
                  <select value={form.category} onChange={e => update("category", e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    {Object.entries(NEWS_CATEGORIES).filter(([k]) => k !== "all").map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Status</label>
                  <select value={form.status} onChange={e => update("status", e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Image URL</label>
                <Input value={form.imageUrl} onChange={e => update("imageUrl", e.target.value)} placeholder="https://..." />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Content * (Markdown supported)</label>
                <textarea
                  value={form.content}
                  onChange={e => update("content", e.target.value)}
                  placeholder="Write your article content here..."
                  className="w-full min-h-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm font-mono"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
                <Button type="submit" className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white" disabled={createMutation.isPending || updateMutation.isPending}>
                  {(createMutation.isPending || updateMutation.isPending) ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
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
          {articles?.map(article => (
            <Card key={article.id} className="bg-white">
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold truncate">{article.title}</h3>
                    {article.status === "draft" ? (
                      <span className="flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full"><EyeOff className="h-3 w-3" /> Draft</span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full"><Eye className="h-3 w-3" /> Published</span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground truncate">{article.summary || "No summary"}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs bg-[#8B1A1A]/10 text-[#8B1A1A] px-2 py-0.5 rounded-full">
                      {NEWS_CATEGORIES[article.category as keyof typeof NEWS_CATEGORIES] || article.category}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString("en-AU") : "Not published"}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(article)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => {
                    if (confirm("Delete this article?")) deleteMutation.mutate({ id: article.id });
                  }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {(!articles || articles.length === 0) && (
            <div className="text-center py-12 bg-white rounded-xl">
              <p className="text-muted-foreground">No articles yet. Create your first one!</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
