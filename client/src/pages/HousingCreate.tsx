import { trpc } from "@/lib/trpc";
import { useTranslation } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";

export default function HousingCreate() {
  const { t } = useTranslation();
  const { isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [form, setForm] = useState({
    title: "", description: "", propertyType: "room" as const,
    pricePerWeek: 0, suburb: "", address: "",
    bedrooms: 1, bathrooms: 1,
    imageUrls: [] as string[],
    contactName: "", contactPhone: "", contactEmail: "",
  });

  const createMutation = trpc.housing.create.useMutation({
    onSuccess: () => {
      toast.success(t.housingCreate.submitted);
      setLocation("/housing");
    },
    onError: (err) => toast.error(err.message),
  });

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[#8B1A1A]" /></div>;
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDF6E3]">
        <h2 className="text-2xl font-bold mb-4">{t.housingCreate.signInRequired}</h2>
        <p className="text-muted-foreground mb-4">{t.housingCreate.signInDescription}</p>
        <Link href="/"><Button className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white">{t.common.goHome}</Button></Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.suburb || !form.contactName || form.pricePerWeek <= 0) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (form.imageUrls.length === 0) {
      toast.error("Please add at least one photo URL");
      return;
    }
    createMutation.mutate(form);
  };

  const update = (key: string, value: any) => setForm(prev => ({ ...prev, [key]: value }));

  return (
    <div className="min-h-screen bg-[#FDF6E3]">
      <div className="bg-[#8B1A1A] text-white py-12">
        <div className="container">
          <Link href="/housing" className="inline-flex items-center gap-1 text-white/70 hover:text-white text-sm mb-4 transition-colors">
            <ArrowLeft className="h-4 w-4" /> {t.housingCreate.backToHousing}
          </Link>
          <h1 className="text-3xl font-bold">{t.housingCreate.title}</h1>
          <p className="text-white/70 mt-2">{t.housingCreate.subtitle}</p>
        </div>
      </div>

      <div className="container py-8 max-w-3xl mx-auto">
        <Card className="bg-white shadow-sm">
          <CardContent className="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-1">{t.housingCreate.formTitle} *</label>
                <Input value={form.title} onChange={e => update("title", e.target.value)} placeholder={t.housingCreate.titlePlaceholder} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t.housingCreate.formDescription} *</label>
                <textarea
                  value={form.description}
                  onChange={e => update("description", e.target.value)}
                  placeholder={t.housingCreate.descriptionPlaceholder}
                  className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{t.housingCreate.formPropertyType}</label>
                  <select
                    value={form.propertyType}
                    onChange={e => update("propertyType", e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="room">{t.propertyTypes.room}</option>
                    <option value="studio">{t.propertyTypes.studio}</option>
                    <option value="apartment">{t.propertyTypes.apartment}</option>
                    <option value="house">{t.propertyTypes.house}</option>
                    <option value="shared">{t.propertyTypes.shared}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t.housingCreate.formPrice} *</label>
                  <Input type="number" value={form.pricePerWeek || ""} onChange={e => update("pricePerWeek", parseInt(e.target.value) || 0)} placeholder="200" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{t.housingCreate.formSuburb} *</label>
                  <Input value={form.suburb} onChange={e => update("suburb", e.target.value)} placeholder={t.housingCreate.suburbPlaceholder} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t.common.bedrooms}</label>
                  <Input type="number" value={form.bedrooms} onChange={e => update("bedrooms", parseInt(e.target.value) || 1)} />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t.common.bathrooms}</label>
                  <Input type="number" value={form.bathrooms} onChange={e => update("bathrooms", parseInt(e.target.value) || 1)} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t.housingCreate.formAddress}</label>
                <Input value={form.address} onChange={e => update("address", e.target.value)} placeholder={t.housingCreate.addressPlaceholder} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Photo URLs *</label>
                <p className="text-xs text-muted-foreground mb-2">Paste image URLs, one per line</p>
                <textarea
                  value={form.imageUrls.join("\n")}
                  onChange={e => update("imageUrls", e.target.value.split("\n").filter(u => u.trim()))}
                  placeholder="https://example.com/photo1.jpg&#10;https://example.com/photo2.jpg"
                  className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="border-t border-border pt-6">
                <h3 className="font-semibold mb-4">{t.housingCreate.contactInfoHeading}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">{t.housingCreate.formName} *</label>
                    <Input value={form.contactName} onChange={e => update("contactName", e.target.value)} placeholder={t.housingCreate.namePlaceholder} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">{t.common.phone}</label>
                    <Input value={form.contactPhone} onChange={e => update("contactPhone", e.target.value)} placeholder={t.housingCreate.phonePlaceholder} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">{t.common.email}</label>
                    <Input value={form.contactEmail} onChange={e => update("contactEmail", e.target.value)} placeholder={t.housingCreate.emailPlaceholder} />
                  </div>
                </div>
              </div>
              <Button type="submit" className="w-full bg-[#8B1A1A] hover:bg-[#6B1414] text-white" disabled={createMutation.isPending}>
                {createMutation.isPending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> {t.housingCreate.submitting}</> : t.housingCreate.submitListing}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
