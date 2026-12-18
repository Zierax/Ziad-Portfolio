import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Suspense, lazy } from "react";
import { RouteMeta } from "./seo/useRouteMeta";
import { useSessionLogger } from "./hooks/useSessionLogger";
import CommandPalette from "./components/CommandPalette";

// Route-level splitting: each page loads on demand instead of bloating the
// initial bundle (was a single 521 KB chunk). Shell stays eager.
const Boot = lazy(() => import("./pages/Boot"));
const Portfolio = lazy(() => import("./pages/Portfolio"));
const Challenge = lazy(() => import("./pages/Challenge"));
const Landing = lazy(() => import("./pages/Landing"));
const AcademicPortfolio = lazy(() => import("./pages/AcademicPortfolio"));
// The pet is decorative and off the critical path; loading it after first
// paint keeps ~50 KB of animation and audio code out of the render-blocking
// bundle without changing anything a visitor sees.
const ZyoAssistant = lazy(() => import("./components/ZyoAssistant"));
const Engineering = lazy(() => import("./pages/Engineering"));
const News = lazy(() => import("./pages/News"));
const Speaking = lazy(() => import("./pages/Speaking"));
const Division36 = lazy(() => import("./pages/Division36"));

import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Inside <BrowserRouter>: the logger reads the current route, so it cannot
// be called at the App root above the router.
const SessionLogger = () => {
  useSessionLogger();
  return null;
};

const App = () => {

  return (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={null}>
        <ZyoAssistant />
      </Suspense>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <SessionLogger />
          <RouteMeta />
          <CommandPalette />
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-[#020403] font-mono text-sm tracking-[0.2em] text-terminal-green">
                LOADING<span className="animate-pulse">_</span>
              </div>
            }
          >
            <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/boot" element={<Boot />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/academic" element={<AcademicPortfolio />} />
            <Route path="/engineering" element={<Engineering />} />
            <Route path="/engineering/:slug" element={<Engineering />} />
            <Route path="/news" element={<News />} />
            <Route path="/speaking" element={<Speaking />} />
            <Route path="/division36" element={<Division36 />} />
            <Route path="/challenge" element={<Challenge />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
