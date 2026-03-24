import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Newspaper, Home, Briefcase, Calendar, Users, TrendingUp, Loader2 } from "lucide-react";
import { useTranslation } from "@/i18n";

export default function AdminOverview() {
  const { t } = useTranslation();
  const { data: stats, isLoading } = trpc.admin.stats.useQuery();

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#8B1A1A]" />
      </div>
    );
  }

  const statCards = [
    { icon: Newspaper, label: t.common.news, value: stats?.totalNews ?? 0, color: "#8B1A1A" },
    { icon: Home, label: t.common.housing, value: stats?.totalHousing ?? 0, color: "#2D6A4F" },
    { icon: Briefcase, label: t.common.jobs, value: stats?.totalJobs ?? 0, color: "#1B4965" },
    { icon: Calendar, label: t.common.events, value: stats?.totalEvents ?? 0, color: "#7B2D8E" },
    { icon: Users, label: t.admin.totalUsers, value: stats?.totalUsers ?? 0, color: "#C4820E" },
    { icon: TrendingUp, label: t.admin.pendingApprovals, value: stats?.pendingHousing ?? 0, color: "#DC2626" },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#8B1A1A]">{t.admin.overview}</h1>
        <p className="text-muted-foreground mt-1">{t.admin.welcomeBack}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat, i) => (
          <Card key={i} className="bg-white">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold mt-1" style={{ color: stat.color }}>{stat.value}</p>
                </div>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${stat.color}15` }}>
                  <stat.icon className="h-6 w-6" style={{ color: stat.color }} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white">
          <CardContent className="p-6">
            <h3 className="font-semibold text-lg mb-4">{t.admin.quickActions}</h3>
            <div className="space-y-2">
              {[
                { label: t.admin.createNews, href: "/admin/news" },
                { label: t.admin.manageHousing, href: "/admin/housing" },
                { label: t.admin.reviewJobs, href: "/admin/jobs" },
                { label: t.admin.createEvent, href: "/admin/events" },
                { label: t.admin.runFbSync, href: "/admin/fb-sync" },
              ].map((action, i) => (
                <a key={i} href={action.href} className="block px-4 py-3 rounded-lg bg-[#FDF6E3] hover:bg-[#F2C94C]/20 transition-colors text-sm font-medium text-foreground">
                  {action.label}
                </a>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardContent className="p-6">
            <h3 className="font-semibold text-lg mb-4">{t.admin.platformInfo}</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">{t.admin.platform}</span>
                <span className="font-medium">VISA Adelaide Portal</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">{t.admin.version}</span>
                <span className="font-medium">1.0.0</span>
              </div>
              <div className="flex justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">{t.admin.fbSyncStatus}</span>
                <span className="font-medium text-green-600">{t.common.active}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-muted-foreground">{t.admin.lastSync}</span>
                <span className="font-medium">{t.admin.simulated}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
