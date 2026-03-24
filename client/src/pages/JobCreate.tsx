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

export default function JobCreate() {
  const { t } = useTranslation();
  const { isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [form, setForm] = useState({
    title: "", description: "", company: "",
    jobType: "part_time" as const,
    location: "", salary: "", contactInfo: "",
  });

  const createMutation = trpc.jobs.submit.useMutation({
    onSuccess: () => {
      toast.success(t.jobCreate.submitted);
      setLocation("/jobs");
    },
    onError: (err) => toast.error(err.message),
  });

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-[#8B1A1A]" /></div>;
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDF6E3]">
        <h2 className="text-2xl font-bold mb-4">{t.jobCreate.signInRequired}</h2>
        <p className="text-muted-foreground mb-4">{t.jobCreate.signInDescription}</p>
        <Link href="/"><Button className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white">{t.common.goHome}</Button></Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      toast.error("Please fill in all required fields");
      return;
    }
    createMutation.mutate(form);
  };

  const update = (key: string, value: any) => setForm(prev => ({ ...prev, [key]: value }));

  return (
    <div className="min-h-screen bg-[#FDF6E3]">
      <div className="bg-[#8B1A1A] text-white py-12">
        <div className="container">
          <Link href="/jobs" className="inline-flex items-center gap-1 text-white/70 hover:text-white text-sm mb-4 transition-colors">
            <ArrowLeft className="h-4 w-4" /> {t.jobCreate.backToJobs}
          </Link>
          <h1 className="text-3xl font-bold">{t.jobCreate.title}</h1>
          <p className="text-white/70 mt-2">{t.jobCreate.subtitle}</p>
        </div>
      </div>

      <div className="container py-8 max-w-3xl mx-auto">
        <Card className="bg-white shadow-sm">
          <CardContent className="p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium mb-1">{t.jobCreate.formTitle} *</label>
                <Input value={form.title} onChange={e => update("title", e.target.value)} placeholder={t.jobCreate.titlePlaceholder} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t.jobCreate.formCompany}</label>
                <Input value={form.company} onChange={e => update("company", e.target.value)} placeholder={t.jobCreate.companyPlaceholder} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t.jobCreate.formDescription} *</label>
                <textarea
                  value={form.description}
                  onChange={e => update("description", e.target.value)}
                  placeholder={t.jobCreate.descriptionPlaceholder}
                  className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{t.jobCreate.formJobType}</label>
                  <select
                    value={form.jobType}
                    onChange={e => update("jobType", e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="full_time">{t.jobTypes.full_time}</option>
                    <option value="part_time">{t.jobTypes.part_time}</option>
                    <option value="casual">{t.jobTypes.casual}</option>
                    <option value="internship">{t.jobTypes.internship}</option>
                    <option value="volunteer">{t.jobTypes.volunteer}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t.jobCreate.formLocation}</label>
                  <Input value={form.location} onChange={e => update("location", e.target.value)} placeholder={t.jobCreate.locationPlaceholder} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t.jobCreate.formSalary}</label>
                <Input value={form.salary} onChange={e => update("salary", e.target.value)} placeholder={t.jobCreate.salaryPlaceholder} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t.jobCreate.formContactInfo}</label>
                <Input value={form.contactInfo} onChange={e => update("contactInfo", e.target.value)} placeholder={t.jobCreate.contactInfoPlaceholder} />
              </div>
              <Button type="submit" className="w-full bg-[#8B1A1A] hover:bg-[#6B1414] text-white" disabled={createMutation.isPending}>
                {createMutation.isPending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> {t.jobCreate.submitting}</> : t.jobCreate.submitJob}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
