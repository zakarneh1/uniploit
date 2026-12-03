import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { useEffect, useState } from 'react';
import { useWorkspaceStore } from '@/store/workspaceStore';
import { mockUser, mockCourses, mockSessions } from '@/data/mockData';
import { api } from '@/lib/api';
import { AppShell } from '@/components/layout/AppShell';
import Landing from '@/pages/Landing';
import Login from '@/pages/auth/Login';
import Signup from '@/pages/auth/Signup';
import Dashboard from '@/pages/app/Dashboard';
import Courses from '@/pages/app/Courses';
import CourseDetail from '@/pages/app/CourseDetail';
import Planner from '@/pages/app/Planner';
import Analytics from '@/pages/app/Analytics';
import Transcript from '@/pages/app/Transcript';
import Semesters from '@/pages/app/Semesters';
import Settings from '@/pages/app/Settings';
import NotFound from '@/pages/NotFound';

const queryClient = new QueryClient();

function AppRoutes() {
  const { isAuthenticated, user, login } = useAuthStore();
  const { setPreviewMode, theme } = useUIStore();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setPreviewMode(!isAuthenticated);
    if (isAuthenticated && user) {
      useWorkspaceStore.getState().resetWorkspace();
      void useWorkspaceStore.getState().loadWorkspace(user.id);
    } else {
      useWorkspaceStore.setState({user: mockUser, semesters: [{id:'sample-semester', name:'Sample semester', startDate:new Date('2024-09-01'), endDate:new Date('2024-12-31'), isCurrent:true}], courses: mockCourses.map(c=>({...c,semesterId:'sample-semester',archived:false,finalGradeConfirmed:false,grades:c.grades.map(g=>({...g,entryType:'numeric' as const,percent:(g.score ?? 0)/(g.maxScore || 100)*100}))})),sessions:mockSessions.map((s,i)=>({...s,date:new Date(Date.now()-i*86400000)})),error:null});
    }
  }, [isAuthenticated, setPreviewMode]);

  // Check authentication on app load
  useEffect(() => {
    const checkAuth = async () => {
      // If we have a stored user but no authentication, try to verify the token
      if (user && !isAuthenticated) {
        try {
          const verifiedUser = await api.auth.me();
          login(verifiedUser);
        } catch (error) {
          // Token is invalid, user needs to login again
          console.log('Token expired or invalid, user needs to login again');
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, [user, isAuthenticated, login]);

  // Apply theme on mount
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth/login" element={<Login />} />
      <Route path="/auth/signup" element={<Signup />} />
      <Route path="/app" element={<AppShell />}>
        <Route index element={<Dashboard />} />
        <Route path="courses" element={<Courses />} />
        <Route path="courses/:id" element={<CourseDetail />} />
        <Route path="planner" element={<Planner />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="transcript" element={<Transcript />} />
        <Route path="semesters" element={<Semesters />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <BrowserRouter>
          <div className="portfolio-return"><a href="https://www.ahmadsalama.com/projects">← Back to projects</a><span>UniPilot · Academic planning</span></div><AppRoutes />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;