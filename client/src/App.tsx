import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { I18nProvider } from "./i18n";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import News from "./pages/News";
import NewsDetail from "./pages/NewsDetail";
import Housing from "./pages/Housing";
import HousingDetail from "./pages/HousingDetail";
import HousingCreate from "./pages/HousingCreate";
import Jobs from "./pages/Jobs";
import JobCreate from "./pages/JobCreate";
import JobDetail from "./pages/JobDetail";
import Events from "./pages/Events";
import EventDetail from "./pages/EventDetail";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import VisaInfo from "./pages/resources/VisaInfo";
import Scholarships from "./pages/resources/Scholarships";
import Universities from "./pages/resources/Universities";
import EmergencyContacts from "./pages/resources/EmergencyContacts";

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}

function Router() {
  return (
    <Switch>
      {/* Public pages with navbar/footer */}
      <Route path="/">{() => <PublicLayout><Home /></PublicLayout>}</Route>
      <Route path="/news">{() => <PublicLayout><News /></PublicLayout>}</Route>
      <Route path="/news/:id">{() => <PublicLayout><NewsDetail /></PublicLayout>}</Route>
      <Route path="/housing">{() => <PublicLayout><Housing /></PublicLayout>}</Route>
      <Route path="/housing/new">{() => <PublicLayout><HousingCreate /></PublicLayout>}</Route>
      <Route path="/housing/:id">{() => <PublicLayout><HousingDetail /></PublicLayout>}</Route>
      <Route path="/jobs">{() => <PublicLayout><Jobs /></PublicLayout>}</Route>
      <Route path="/jobs/new">{() => <PublicLayout><JobCreate /></PublicLayout>}</Route>
      <Route path="/jobs/:id">{() => <PublicLayout><JobDetail /></PublicLayout>}</Route>
      <Route path="/events">{() => <PublicLayout><Events /></PublicLayout>}</Route>
      <Route path="/events/:id">{() => <PublicLayout><EventDetail /></PublicLayout>}</Route>
      <Route path="/resources/visa-info">{() => <PublicLayout><VisaInfo /></PublicLayout>}</Route>
      <Route path="/resources/scholarships">{() => <PublicLayout><Scholarships /></PublicLayout>}</Route>
      <Route path="/resources/universities">{() => <PublicLayout><Universities /></PublicLayout>}</Route>
      <Route path="/resources/emergency">{() => <PublicLayout><EmergencyContacts /></PublicLayout>}</Route>

      {/* Login page (own layout, no navbar/footer) */}
      <Route path="/login">{() => <Login />}</Route>

      {/* Admin dashboard (own layout) */}
      <Route path="/admin" nest>
        {() => <Admin />}
      </Route>

      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <I18nProvider>
        <ThemeProvider defaultTheme="light">
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </I18nProvider>
    </ErrorBoundary>
  );
}

export default App;
