import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CheckCircle, XCircle, Trash2, Loader2, MapPin, DollarSign, Plus, Pencil } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export default function AdminHousing() {
  const utils = trpc.useUtils();
  const { data: listings, isLoading } = trpc.housing.listAll.useQuery({ limit: 50, offset: 0 });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    propertyType: "room" as "room" | "studio" | "apartment" | "house" | "shared",
    pricePerWeek: 0,
    suburb: "",
    address: "",
    bedrooms: 1,
    bathrooms: 1,
    imageUrls: [] as string[],
    contactName: "",
    contactPhone: "",
    contactEmail: "",
  });

  const approveMutation = trpc.housing.approve.useMutation({
    onSuccess: () => { utils.housing.listAll.invalidate(); toast.success("Listing approved!"); },
  });
  const rejectMutation = trpc.housing.reject.useMutation({
    onSuccess: () => { utils.housing.listAll.invalidate(); toast.success("Listing rejected."); },
  });
  const createMutation = trpc.housing.create.useMutation({
    onSuccess: () => { utils.housing.listAll.invalidate(); resetForm(); toast.success("Housing listing created!"); },
    onError: (e: any) => toast.error(e.message),
  });
  const updateMutation = trpc.housing.update.useMutation({
    onSuccess: () => { utils.housing.listAll.invalidate(); resetForm(); toast.success("Housing listing updated!"); },
    onError: (e: any) => toast.error(e.message),
  });
  const deleteMutation = trpc.housing.delete.useMutation({
    onSuccess: () => { utils.housing.listAll.invalidate(); toast.success("Listing deleted."); },
  });

  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      propertyType: "room",
      pricePerWeek: 0,
      suburb: "",
      address: "",
      bedrooms: 1,
      bathrooms: 1,
      imageUrls: [],
      contactName: "",
      contactPhone: "",
      contactEmail: "",
    });
    setEditingId(null);
    setDialogOpen(false);
  };

  const openEdit = (listing: any) => {
    setForm({
      title: listing.title,
      description: listing.description,
      propertyType: listing.propertyType as any,
      pricePerWeek: listing.pricePerWeek,
      suburb: listing.suburb,
      address: listing.address || "",
      bedrooms: listing.bedrooms || 1,
      bathrooms: listing.bathrooms || 1,
      imageUrls: (listing.imageUrls as string[]) || [],
      contactName: listing.contactName,
      contactPhone: listing.contactPhone || "",
      contactEmail: listing.contactEmail || "",
    });
    setEditingId(listing.id);
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.suburb || !form.contactName || form.pricePerWeek <= 0) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (editingId) {
      updateMutation.mutate({ id: editingId, title: form.title, description: form.description, propertyType: form.propertyType, pricePerWeek: form.pricePerWeek, suburb: form.suburb });
    } else {
      createMutation.mutate({ ...form });
    }
  };

  const update = (key: string, value: any) => setForm(prev => ({ ...prev, [key]: value }));

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      pending: "bg-yellow-100 text-yellow-700",
      approved: "bg-green-100 text-green-700",
      rejected: "bg-red-100 text-red-700",
      expired: "bg-gray-100 text-gray-700",
    };
    return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${styles[status] || styles.pending}`}>{status}</span>;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#8B1A1A]">Manage Housing</h1>
          <p className="text-muted-foreground mt-1">Approve, reject, or remove housing listings</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { if (!open) resetForm(); setDialogOpen(open); }}>
          <DialogTrigger asChild>
            <Button className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white"><Plus className="h-4 w-4 mr-1" /> New House</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editingId ? "Edit Housing Listing" : "Create Housing Listing"}</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div><label className="block text-sm font-medium mb-1">Title *</label><Input value={form.title} onChange={e => update("title", e.target.value)} /></div>
              <div><label className="block text-sm font-medium mb-1">Description *</label>
                <textarea value={form.description} onChange={e => update("description", e.target.value)} className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium mb-1">Property Type</label>
                  <select value={form.propertyType} onChange={e => update("propertyType", e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="room">Room</option>
                    <option value="studio">Studio</option>
                    <option value="apartment">Apartment</option>
                    <option value="house">House</option>
                    <option value="shared">Shared</option>
                  </select>
                </div>
                <div><label className="block text-sm font-medium mb-1">Price per Week *</label><Input type="number" value={form.pricePerWeek || ""} onChange={e => update("pricePerWeek", parseInt(e.target.value) || 0)} /></div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div><label className="block text-sm font-medium mb-1">Suburb *</label><Input value={form.suburb} onChange={e => update("suburb", e.target.value)} /></div>
                <div><label className="block text-sm font-medium mb-1">Bedrooms</label><Input type="number" value={form.bedrooms} onChange={e => update("bedrooms", parseInt(e.target.value) || 1)} /></div>
                <div><label className="block text-sm font-medium mb-1">Bathrooms</label><Input type="number" value={form.bathrooms} onChange={e => update("bathrooms", parseInt(e.target.value) || 1)} /></div>
              </div>
              <div><label className="block text-sm font-medium mb-1">Address</label><Input value={form.address} onChange={e => update("address", e.target.value)} /></div>
              <div><label className="block text-sm font-medium mb-1">Photo URLs</label>
                <textarea value={form.imageUrls.join("\n")} onChange={e => update("imageUrls", e.target.value.split("\n").filter(u => u.trim()))} placeholder="Paste image URLs, one per line" className="w-full min-h-[80px] rounded-md border border-input bg-background px-3 py-2 text-sm text-xs" />
              </div>
              <div className="border-t border-border pt-4">
                <h4 className="font-semibold mb-3">Contact Information</h4>
                <div className="grid grid-cols-3 gap-4">
                  <div><label className="block text-sm font-medium mb-1">Name *</label><Input value={form.contactName} onChange={e => update("contactName", e.target.value)} /></div>
                  <div><label className="block text-sm font-medium mb-1">Phone</label><Input value={form.contactPhone} onChange={e => update("contactPhone", e.target.value)} /></div>
                  <div><label className="block text-sm font-medium mb-1">Email</label><Input value={form.contactEmail} onChange={e => update("contactEmail", e.target.value)} /></div>
                </div>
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
          {listings?.map((listing: any) => (
            <Card key={listing.id} className="bg-white">
              <CardContent className="p-4 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold truncate">{listing.title}</h3>
                    {statusBadge(listing.status)}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {listing.suburb}</span>
                    <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" /> ${listing.pricePerWeek}/wk</span>
                    <span className="capitalize">{listing.propertyType}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {listing.status === "pending" && (
                    <>
                      <Button variant="ghost" size="sm" className="text-green-600 hover:text-green-700" onClick={() => approveMutation.mutate({ id: listing.id })}>
                        <CheckCircle className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => rejectMutation.mutate({ id: listing.id })}>
                        <XCircle className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => openEdit(listing)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => {
                    if (confirm("Delete this listing?")) deleteMutation.mutate({ id: listing.id });
                  }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {(!listings || listings.length === 0) && (
            <div className="text-center py-12 bg-white rounded-xl">
              <p className="text-muted-foreground">No housing listings yet.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
