import { trpc } from "@/lib/trpc";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RefreshCw, Loader2, CheckCircle, XCircle, Clock, Facebook } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminFbSync() {
  const utils = trpc.useUtils();
  const { data: logs, isLoading } = trpc.fbSync.logs.useQuery({ limit: 20 });
  const [groupName, setGroupName] = useState("VISA Adelaide Community");
  const [groupUrl, setGroupUrl] = useState("https://facebook.com/groups/visa-adelaide");
  const [syncType, setSyncType] = useState<"housing" | "jobs" | "events" | "general">("general");

  const triggerMutation = trpc.fbSync.trigger.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      setTimeout(() => utils.fbSync.logs.invalidate(), 4000);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const handleSync = () => {
    if (!groupName) { toast.error("Group name is required"); return; }
    triggerMutation.mutate({ groupName, groupUrl, syncType });
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case "completed": return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "failed": return <XCircle className="h-4 w-4 text-red-600" />;
      case "running": return <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />;
      default: return <Clock className="h-4 w-4 text-yellow-600" />;
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-[#8B1A1A]">Facebook Group Sync</h1>
        <p className="text-muted-foreground mt-1">Monitor and sync posts from designated Facebook groups</p>
      </div>

      {/* Sync Trigger */}
      <Card className="bg-white mb-6">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Facebook className="h-5 w-5 text-blue-600" />
            <h3 className="font-semibold text-lg">Trigger New Sync</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1">Group Name</label>
              <Input value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="Facebook group name" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Group URL (optional)</label>
              <Input value={groupUrl} onChange={e => setGroupUrl(e.target.value)} placeholder="https://facebook.com/groups/..." />
            </div>
          </div>
          <div className="flex items-end gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Sync Type</label>
              <select value={syncType} onChange={e => setSyncType(e.target.value as any)} className="rounded-md border border-input bg-background px-3 py-2 text-sm">
                <option value="general">General (All)</option>
                <option value="housing">Housing Only</option>
                <option value="jobs">Jobs Only</option>
                <option value="events">Events Only</option>
              </select>
            </div>
            <Button onClick={handleSync} className="bg-blue-600 hover:bg-blue-700 text-white" disabled={triggerMutation.isPending}>
              {triggerMutation.isPending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
              Start Sync
            </Button>
          </div>
          <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
            <strong>Note:</strong> This is a simulated sync. In production, connect the Facebook Graph API or a scraping service to automatically pull posts from your designated groups. The system will categorize and publish them to the appropriate sections.
          </div>
        </CardContent>
      </Card>

      {/* Sync Logs */}
      <Card className="bg-white">
        <CardContent className="p-6">
          <h3 className="font-semibold text-lg mb-4">Sync History</h3>
          {isLoading ? (
            <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-[#8B1A1A]" /></div>
          ) : logs && logs.length > 0 ? (
            <div className="space-y-3">
              {logs.map((log: any) => (
                <div key={log.id} className="flex items-center justify-between p-3 rounded-lg bg-[#FDF6E3]">
                  <div className="flex items-center gap-3">
                    {statusIcon(log.status)}
                    <div>
                      <p className="font-medium text-sm">{log.groupName}</p>
                      <p className="text-xs text-muted-foreground">
                        {log.syncType} sync | {log.startedAt ? new Date(log.startedAt).toLocaleString("en-AU") : "N/A"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right text-sm">
                    {log.status === "completed" ? (
                      <div>
                        <span className="text-green-600 font-medium">{log.postsImported ?? 0} imported</span>
                        <span className="text-muted-foreground"> / {log.postsFound ?? 0} found</span>
                      </div>
                    ) : log.status === "running" ? (
                      <span className="text-blue-600">In progress...</span>
                    ) : log.status === "failed" ? (
                      <span className="text-red-600">{log.errorMessage || "Failed"}</span>
                    ) : (
                      <span className="text-muted-foreground capitalize">{log.status}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No sync history yet. Run your first sync above!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
