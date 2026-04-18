import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import ChatPage from "./pages/ChatPage";
import RoleCard from "./pages/RoleCard";
import DeploymentDashboard from "./pages/DeploymentDashboard";
import DeploymentsList from "./pages/DeploymentsList";
import VolunteerVerification from "./pages/VolunteerVerification";
import DeploymentPlanEditor from "./pages/DeploymentPlanEditor";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/chat"} component={ChatPage} />
      <Route path={"/deployments"} component={DeploymentsList} />
      <Route path={"/deployments/:id"} component={DeploymentDashboard} />
      <Route path={"/role/:id"} component={RoleCard} />
      <Route path={"/verify"} component={VolunteerVerification} />
      <Route path={"/plan-editor"} component={DeploymentPlanEditor} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
