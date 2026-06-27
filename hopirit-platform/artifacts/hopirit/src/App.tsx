import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";

import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import IncidentsList from "@/pages/incidents";
import NewIncident from "@/pages/incidents/new";
import IncidentDetail from "@/pages/incidents/[id]";
import LiveMap from "@/pages/map";
import Agents from "@/pages/agents";
import Resources from "@/pages/resources";
import HazardZones from "@/pages/hazard-zones";
import Users from "@/pages/users";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      {/* Protected routes wrapped in Layout */}
      <Route path="/">
        <Layout><Dashboard /></Layout>
      </Route>
      <Route path="/incidents">
        <Layout><IncidentsList /></Layout>
      </Route>
      <Route path="/incidents/new">
        <Layout><NewIncident /></Layout>
      </Route>
      <Route path="/incidents/:id">
        {params => <Layout><IncidentDetail id={Number(params.id)} /></Layout>}
      </Route>
      <Route path="/map">
        <Layout><LiveMap /></Layout>
      </Route>
      <Route path="/agents">
        <Layout><Agents /></Layout>
      </Route>
      <Route path="/resources">
        <Layout><Resources /></Layout>
      </Route>
      <Route path="/hazard-zones">
        <Layout><HazardZones /></Layout>
      </Route>
      <Route path="/users">
        <Layout><Users /></Layout>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
