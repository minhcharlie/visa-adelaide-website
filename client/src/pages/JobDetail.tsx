import { trpc } from "@/lib/trpc";
import { JOB_TYPES } from "@/lib/constants";
import { useTranslation } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link, useParams } from "wouter";
import { ArrowLeft, MapPin, DollarSign, Clock, Briefcase, ExternalLink, Facebook, Loader2 } from "lucide-react";

export default function JobDetail() {
  const params = useParams<{ id: string }>();
  const id = parseInt(params.id || "0");
  const { t, language } = useTranslation();
  const locale = language === "vi" ? "vi-VN" : "en-AU";
  const { data: job, isLoading } = trpc.jobs.getById.useQuery({ id }, { enabled: id > 0 });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF6E3]">
        <Loader2 className="h-8 w-8 animate-spin text-[#8B1A1A]" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDF6E3]">
        <h2 className="text-2xl font-bold mb-4">{t.jobDetail.notFound}</h2>
        <Link href="/jobs">
          <Button className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white">{t.jobDetail.backToJobs}</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDF6E3]">
      <div className="bg-[#8B1A1A] text-white py-12">
        <div className="container">
          <Link href="/jobs" className="inline-flex items-center gap-1 text-white/70 hover:text-white text-sm mb-4 transition-colors">
            <ArrowLeft className="h-4 w-4" /> {t.jobDetail.backToJobs}
          </Link>
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-3xl md:text-4xl font-bold">{job.title}</h1>
            {job.sourceType === "facebook_sync" && (
              <span className="flex items-center gap-1 text-xs bg-blue-500/20 text-blue-200 px-2 py-1 rounded-full">
                <Facebook className="h-3 w-3" /> {t.jobsPage.fbSync}
              </span>
            )}
          </div>
          {job.company && <p className="text-white/80 text-lg">{job.company}</p>}
          <div className="flex flex-wrap items-center gap-4 mt-4">
            <span className="bg-[#F2C94C] text-[#8B1A1A] px-3 py-1 rounded-full text-sm font-medium">
              {t.jobTypes[job.jobType as keyof typeof t.jobTypes] || job.jobType}
            </span>
            {job.location && (
              <span className="flex items-center gap-1 text-white/70 text-sm">
                <MapPin className="h-4 w-4" /> {job.location}
              </span>
            )}
            {job.salary && (
              <span className="flex items-center gap-1 text-white/70 text-sm">
                <DollarSign className="h-4 w-4" /> {job.salary}
              </span>
            )}
            <span className="flex items-center gap-1 text-white/70 text-sm">
              <Clock className="h-4 w-4" /> {t.common.posted} {new Date(job.createdAt).toLocaleDateString(locale)}
            </span>
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="bg-white shadow-sm">
              <CardContent className="p-6 md:p-8">
                <h2 className="text-xl font-semibold mb-4">{t.jobDetail.description}</h2>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{job.description}</p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {job.contactInfo && (
              <Card className="bg-white shadow-sm">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-3">{t.jobDetail.contactInfo}</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">{job.contactInfo}</p>
                </CardContent>
              </Card>
            )}
            {job.sourceUrl && (
              <Card className="bg-white shadow-sm">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-3">{t.jobDetail.originalSource}</h3>
                  <a href={job.sourceUrl} target="_blank" rel="noopener noreferrer">
                    <Button className="w-full bg-[#8B1A1A] hover:bg-[#6B1414] text-white">
                      <ExternalLink className="h-4 w-4 mr-2" /> {t.jobDetail.viewSource}
                    </Button>
                  </a>
                </CardContent>
              </Card>
            )}
            {(job.tags as string[])?.length > 0 && (
              <Card className="bg-white shadow-sm">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-3">{t.jobDetail.tags}</h3>
                  <div className="flex flex-wrap gap-2">
                    {(job.tags as string[]).map((tag, i) => (
                      <span key={i} className="text-xs bg-[#FDF6E3] text-foreground px-2 py-1 rounded-full">{tag}</span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
