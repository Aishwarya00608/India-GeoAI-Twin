import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/layout";
import { AppSettingsProvider } from "@/hooks/use-app-settings";

// Lazy-loaded or direct imports for pages
import Dashboard from "@/pages/dashboard";
import MapPage from "@/pages/map-page";
import Forecast from "@/pages/forecast";
import Advisory from "@/pages/advisory";
import Simulation from "@/pages/simulation";
import Districts from "@/pages/districts";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/map" component={MapPage} />
        <Route path="/forecast" component={Forecast} />
        <Route path="/advisory" component={Advisory} />
        <Route path="/simulation" component={Simulation} />
        <Route path="/districts" component={Districts} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppSettingsProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AppSettingsProvider>
    </QueryClientProvider>
  );
}

export default App;
