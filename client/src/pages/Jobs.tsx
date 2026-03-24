import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { Briefcase, MapPin, ArrowLeft, Loader2, Search, DollarSign, Clock, Facebook } from "lucide-react";
import { useState, useMemo } from "react";
import { useTranslation } from "@/i18n";
import { useAuth } from "@/_core/hooks/useAuth";

export default function Jobs() {
  const { t, language } = useTranslation();
  const locale = language === "vi" ? "vi-VN" : "en-AU";
  const { isAuthenticated } = useAuth();

  const [jobType, setJobType] = useState("all");
  const [search, setSearch] = useState("");
  const input = useMemo(() => ({
    limit: 20, offset: 0,
    jobType: jobType === "all" ? undefined : jobType,
    search: search || undefined,
  }), [jobType, search]);
  const { data: jobs, isLoading } = trpc.jobs.list.useQuery(input);

  return (
    <div className="min-h-screen bg-[#FDF6E3]">
      {/* Header */}
      <div className="bg-[#8B1A1A] text-white py-12">
        <div className="container">
          <Link href="/" className="inline-flex items-center gap-1 text-white/70 hover:text-white text-sm mb-4 transition-colors">
            <ArrowLeft className="h-4 w-4" /> {t.common.backToHome}
          </Link>
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">{t.jobsPage.title}</h1>
              <p className="text-white/70 mt-2">{t.jobsPage.subtitle}</p>
            </div>
            {isAuthenticated && (
              <Link href="/jobs/new">
                <Button className="bg-white text-[#8B1A1A] hover:bg-white/90">{t.jobsPage.postJob}</Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-border sticky top-16 z-40">
        <div className="container py-3 flex flex-wrap gap-2 items-center">
          <div className="flex gap-2 overflow-x-auto flex-1">
            {Object.entries(t.jobTypes).map(([key, label]) => (
              <Button
                key={key}
                variant={jobType === key ? "default" : "ghost"}
                size="sm"
                onClick={() => setJobType(key)}
                className={jobType === key ? "bg-[#8B1A1A] text-white hover:bg-[#6B1414] shrink-0" : "text-foreground hover:bg-[#FDF6E3] shrink-0"}
              >
                {label}
              </Button>
            ))}
          </div>
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t.jobsPage.searchJobs}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 w-full sm:w-48"
            />
          </div>
        </div>
      </div>

      {/* Jobs List */}
      <div className="container py-8">
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-[#8B1A1A]" />
          </div>
        ) : jobs && jobs.length > 0 ? (
          <div className="space-y-4">
            {jobs.map(job => (
              <Link key={job.id} href={`/jobs/${job.id}`}>
                <Card className="group hover:shadow-lg transition-all duration-300 cursor-pointer bg-white mb-4">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-lg group-hover:text-[#8B1A1A] transition-colors">{job.title}</h3>
                          {job.sourceType === "facebook_sync" && (
                            <span className="flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                              <Facebook className="h-3 w-3" /> {t.jobsPage.fbSync}
                            </span>
                          )}
                        </div>
                        {job.company && <p className="text-muted-foreground font-medium">{job.company}</p>}
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{job.description}</p>
                        <div className="flex flex-wrap items-center gap-3 mt-3">
                          <span className="text-xs bg-[#8B1A1A]/10 text-[#8B1A1A] px-2 py-1 rounded-full font-medium">
                            {t.jobTypes[job.jobType as keyof typeof t.jobTypes] || job.jobType}
                          </span>
                          {job.location && (
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="h-3 w-3" /> {job.location}
                            </span>
                          )}
                          {job.salary && (
                            <span className="flex items-center gap-1 text-xs text-muted-foreground">
                              <DollarSign className="h-3 w-3" /> {job.salary}
                            </span>
                          )}
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" /> {new Date(job.createdAt).toLocaleDateString(locale)}
                          </span>
                        </div>
                      </div>
                      <Button variant="outline" className="border-[#8B1A1A] text-[#8B1A1A] hover:bg-[#8B1A1A] hover:text-white shrink-0">
                        {t.common.viewDetails}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-xl">
            <Briefcase className="h-16 w-16 text-[#8B1A1A]/20 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">{t.jobsPage.noJobsFound}</h3>
            <p className="text-muted-foreground">
              {search ? t.jobsPage.noJobsMatch : t.jobsPage.noJobsAvailable}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
