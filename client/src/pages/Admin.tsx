import { useAuth } from "@/_core/hooks/useAuth";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { useIsMobile } from "@/hooks/useMobile";
import { LayoutDashboard, Newspaper, Home, Briefcase, Calendar, LogOut, PanelLeft, ArrowLeft } from "lucide-react";
import { CSSProperties, useEffect, useRef, useState } from "react";
import { useLocation, Link, Route, Switch } from "wouter";
import { DashboardLayoutSkeleton } from "@/components/DashboardLayoutSkeleton";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/i18n";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import AdminOverview from "./admin/AdminOverview";
import AdminNews from "./admin/AdminNews";
import AdminHousing from "./admin/AdminHousing";
import AdminJobs from "./admin/AdminJobs";
import AdminEvents from "./admin/AdminEvents";

const IMAGES = {
  logo: "/visa-logo-dark.png",
};

const SIDEBAR_WIDTH_KEY = "admin-sidebar-width";
const DEFAULT_WIDTH = 260;
const MIN_WIDTH = 200;
const MAX_WIDTH = 400;

export default function Admin() {
  const [sidebarWidth, setSidebarWidth] = useState(() => {
    const saved = localStorage.getItem(SIDEBAR_WIDTH_KEY);
    return saved ? parseInt(saved, 10) : DEFAULT_WIDTH;
  });
  const { loading, user } = useAuth();
  const { t } = useTranslation();

  useEffect(() => {
    localStorage.setItem(SIDEBAR_WIDTH_KEY, sidebarWidth.toString());
  }, [sidebarWidth]);

  if (loading) return <DashboardLayoutSkeleton />;

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#FDF6E3]">
        <div className="flex flex-col items-center gap-6 p-8 max-w-md w-full">
          <img src={IMAGES.logo} alt="VISA" className="h-16 w-16 rounded-xl shadow-md" />
          <h1 className="text-2xl font-semibold text-center">{t.admin.dashboard}</h1>
          <p className="text-sm text-muted-foreground text-center">{t.admin.signInToAccess}</p>
          <Button onClick={() => { window.location.href = "/login"; }} size="lg" className="w-full bg-[#8B1A1A] hover:bg-[#6B1414] text-white">
            {t.common.signIn}
          </Button>
        </div>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#FDF6E3]">
        <div className="flex flex-col items-center gap-4 p-8 max-w-md w-full text-center">
          <h1 className="text-2xl font-semibold">{t.admin.accessDenied}</h1>
          <p className="text-muted-foreground">{t.admin.accessDeniedMsg}</p>
          <Link href="/">
            <Button className="bg-[#8B1A1A] hover:bg-[#6B1414] text-white">
              <ArrowLeft className="h-4 w-4 mr-2" /> {t.common.backToHome}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider style={{ "--sidebar-width": `${sidebarWidth}px` } as CSSProperties}>
      <AdminContent setSidebarWidth={setSidebarWidth} />
    </SidebarProvider>
  );
}

function AdminContent({ setSidebarWidth }: { setSidebarWidth: (w: number) => void }) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { state, toggleSidebar } = useSidebar();
  const { t } = useTranslation();
  const isCollapsed = state === "collapsed";
  const [isResizing, setIsResizing] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  // Relative paths (without /admin prefix) since parent Route uses nest
  const menuItems = [
    { icon: LayoutDashboard, label: t.admin.overview, path: "/" },
    { icon: Newspaper, label: t.common.news, path: "/news" },
    { icon: Home, label: t.common.housing, path: "/housing" },
    { icon: Briefcase, label: t.common.jobs, path: "/jobs" },
    { icon: Calendar, label: t.common.events, path: "/events" },
  ];

  const activeMenuItem = menuItems.find(item => location === item.path) || menuItems[0];

  useEffect(() => {
    if (isCollapsed) setIsResizing(false);
  }, [isCollapsed]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const sidebarLeft = sidebarRef.current?.getBoundingClientRect().left ?? 0;
      const newWidth = e.clientX - sidebarLeft;
      if (newWidth >= MIN_WIDTH && newWidth <= MAX_WIDTH) setSidebarWidth(newWidth);
    };
    const handleMouseUp = () => setIsResizing(false);
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    }
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isResizing, setSidebarWidth]);

  return (
    <>
      <div className="relative" ref={sidebarRef}>
        <Sidebar collapsible="icon" className="border-r-0" disableTransition={isResizing}>
          <SidebarHeader className="h-16 justify-between flex-row">
            <div className="flex items-center gap-3 px-2 w-full">
              <button onClick={toggleSidebar} className="h-8 w-8 flex items-center justify-center hover:bg-accent rounded-lg transition-colors shrink-0" aria-label="Toggle navigation">
                <PanelLeft className="h-4 w-4 text-muted-foreground" />
              </button>
              {!isCollapsed && (
                <div className="flex items-center gap-2 min-w-0">
                  <img src={IMAGES.logo} alt="VISA" className="h-7 w-7 shrink-0 rounded-md shadow-sm" />
                  <span className="font-semibold tracking-tight truncate text-[#8B1A1A]">{t.admin.panelTitle}</span>
                </div>
              )}
            </div>
            {!isCollapsed && <LanguageSwitcher />}
          </SidebarHeader>

          <SidebarContent className="gap-0">
            <SidebarMenu className="px-2 py-1">
              {menuItems.map(item => {
                const isActive = location === item.path;
                return (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton isActive={isActive} onClick={() => setLocation(item.path)} tooltip={item.label} className="h-10 font-normal">
                      <item.icon className={`h-4 w-4 ${isActive ? "text-[#8B1A1A]" : ""}`} />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
            <div className="px-3 mt-4">
              <Link href="/" onClick={(e) => { e.preventDefault(); window.location.href = "/"; }}>
                <span className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors px-2 py-2 rounded-md hover:bg-accent">
                  <ArrowLeft className="h-4 w-4" /> {t.admin.backToSite}
                </span>
              </Link>
            </div>
          </SidebarContent>

          <SidebarFooter className="p-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-3 rounded-lg px-1 py-1 hover:bg-accent/50 transition-colors w-full text-left group-data-[collapsible=icon]:justify-center">
                  <Avatar className="h-9 w-9 border shrink-0">
                    <AvatarFallback className="text-xs font-medium bg-[#8B1A1A] text-white">
                      {user?.name?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 group-data-[collapsible=icon]:hidden">
                    <p className="text-sm font-medium truncate leading-none">{user?.name || "-"}</p>
                    <p className="text-xs text-muted-foreground truncate mt-1.5">{user?.email || "-"}</p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={logout} className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>{t.admin.signOut}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarFooter>
        </Sidebar>
        <div
          className={`absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-primary/20 transition-colors ${isCollapsed ? "hidden" : ""}`}
          onMouseDown={() => { if (!isCollapsed) setIsResizing(true); }}
          style={{ zIndex: 50 }}
        />
      </div>

      <SidebarInset>
        {isMobile && (
          <div className="flex border-b h-14 items-center justify-between bg-background/95 px-2 backdrop-blur sticky top-0 z-40">
            <div className="flex items-center gap-2">
              <SidebarTrigger className="h-9 w-9 rounded-lg bg-background" />
              <span className="tracking-tight text-foreground">{activeMenuItem?.label ?? "Admin"}</span>
            </div>
          </div>
        )}
        <main className="flex-1 p-4 md:p-6 bg-[#FDF6E3] min-h-screen">
          <Switch>
            <Route path="/" component={AdminOverview} />
            <Route path="/news" component={AdminNews} />
            <Route path="/housing" component={AdminHousing} />
            <Route path="/jobs" component={AdminJobs} />
            <Route path="/events" component={AdminEvents} />
          </Switch>
        </main>
      </SidebarInset>
    </>
  );
}
