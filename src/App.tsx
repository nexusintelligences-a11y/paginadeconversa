import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { FormProvider } from "@/context/FormContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import NewForm from "./pages/NewForm";
import FormEditor from "./pages/FormEditor";
import Analytics from "./pages/Analytics";
import PublicForm from "./pages/PublicForm";
import Responses from "./pages/Responses";
import ResponsesList from "./pages/ResponsesList";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <FormProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Redirect root to dashboard */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            
            {/* Auth */}
            <Route path="/auth" element={<Auth />} />
            
            {/* Public form view */}
            <Route path="/f/:slug" element={<PublicForm />} />
            
            {/* Dashboard routes */}
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/forms/new" element={<NewForm />} />
              <Route path="/forms/:id/edit" element={<FormEditor />} />
              <Route path="/forms/:id/responses" element={<Responses />} />
              <Route path="/responses" element={<ResponsesList />} />
              <Route path="/analytics" element={<Analytics />} />
            </Route>
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </FormProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
