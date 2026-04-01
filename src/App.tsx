import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider, useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AppLayout } from '@/components/layout/AppLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { IntegratedViewPage } from '@/pages/IntegratedViewPage';
import { MeetingNotePage } from '@/pages/MeetingNotePage';
import { LoginPage } from '@/pages/LoginPage';
import { useAuthStore } from '@/stores/useAuthStore';
import { meetingsApi } from '@/api';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,
      retry: 1,
    },
  },
});

function AuthenticatedApp() {
  const qc = useQueryClient();

  const { data: meetings = [] } = useQuery({
    queryKey: ['meetings'],
    queryFn: meetingsApi.list,
  });

  const createMeetingMutation = useMutation({
    mutationFn: (title: string) => meetingsApi.create({ title }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['meetings'] });
    },
  });

  const handleCreateMeeting = (title: string) => {
    createMeetingMutation.mutate(title);
  };

  return (
    <Routes>
      <Route element={<AppLayout meetings={meetings} onCreateMeeting={handleCreateMeeting} />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/action-items" element={<IntegratedViewPage meetings={meetings} />} />
        <Route path="/meetings/:meetingId" element={<MeetingNotePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function AppRouter() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="*" element={<LoginPage />} />
      </Routes>
    );
  }

  return <AuthenticatedApp />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
