import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { AuthProvider } from '@/context/AuthContext';
import { DarogaProvider } from '@/context/DarogaContext';
import { Layout } from '@/components/Layout';
import { AdminRoute } from '@/components/ProtectedRoute';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { DashboardPage } from '@/pages/DashboardPage';

// Lazy-load secondary routes for faster initial bundle load
const SubjectsPage = lazy(() => import('@/pages/SubjectsPage').then((m) => ({ default: m.SubjectsPage })));
const SubjectDetailPage = lazy(() => import('@/pages/SubjectDetailPage').then((m) => ({ default: m.SubjectDetailPage })));
const TopicDetailPage = lazy(() => import('@/pages/TopicDetailPage').then((m) => ({ default: m.TopicDetailPage })));
const PracticeEnginePage = lazy(() => import('@/pages/PracticeEnginePage').then((m) => ({ default: m.PracticeEnginePage })));
const CurrentAffairsPage = lazy(() => import('@/pages/CurrentAffairsPage').then((m) => ({ default: m.CurrentAffairsPage })));
const HistoryPage = lazy(() => import('@/pages/HistoryPage').then((m) => ({ default: m.HistoryPage })));
const RoadmapPage = lazy(() => import('@/pages/RoadmapPage').then((m) => ({ default: m.RoadmapPage })));
const PYQPage = lazy(() => import('@/pages/PYQPage').then((m) => ({ default: m.PYQPage })));
const MockTestsPage = lazy(() => import('@/pages/MockTestsPage').then((m) => ({ default: m.MockTestsPage })));
const MockTestRunnerPage = lazy(() => import('@/pages/MockTestRunnerPage').then((m) => ({ default: m.MockTestRunnerPage })));
const MockTestResultPage = lazy(() => import('@/pages/MockTestResultPage').then((m) => ({ default: m.MockTestResultPage })));
const AnalyticsPage = lazy(() => import('@/pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })));
const BookmarksPage = lazy(() => import('@/pages/BookmarksPage').then((m) => ({ default: m.BookmarksPage })));
const RevisionModePage = lazy(() => import('@/pages/RevisionModePage').then((m) => ({ default: m.RevisionModePage })));
const DailyPracticePage = lazy(() => import('@/pages/DailyPracticePage').then((m) => ({ default: m.DailyPracticePage })));
const RecommendationsPage = lazy(() => import('@/pages/RecommendationsPage').then((m) => ({ default: m.RecommendationsPage })));
const LoginPage = lazy(() => import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('@/pages/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('@/pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const AdminDashboardPage = lazy(() => import('@/pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));

// Bihar Daroga (BPSSC SI) Academy routes
const DarogaDashboardPage = lazy(() => import('@/pages/daroga/DarogaDashboardPage').then((m) => ({ default: m.DarogaDashboardPage })));
const DarogaSyllabusPage = lazy(() => import('@/pages/daroga/DarogaSyllabusPage').then((m) => ({ default: m.DarogaSyllabusPage })));
const DarogaClassroomPage = lazy(() => import('@/pages/daroga/DarogaClassroomPage').then((m) => ({ default: m.DarogaClassroomPage })));
const DarogaPracticePage = lazy(() => import('@/pages/daroga/DarogaPracticePage').then((m) => ({ default: m.DarogaPracticePage })));
const DarogaPYQPage = lazy(() => import('@/pages/daroga/DarogaPYQPage').then((m) => ({ default: m.DarogaPYQPage })));
const DarogaMockTestsPage = lazy(() => import('@/pages/daroga/DarogaMockTestsPage').then((m) => ({ default: m.DarogaMockTestsPage })));
const DarogaPhysicalPage = lazy(() => import('@/pages/daroga/DarogaPhysicalPage').then((m) => ({ default: m.DarogaPhysicalPage })));
const DarogaAnalyticsPage = lazy(() => import('@/pages/daroga/DarogaAnalyticsPage').then((m) => ({ default: m.DarogaAnalyticsPage })));
const DarogaBookmarksPage = lazy(() => import('@/pages/daroga/DarogaBookmarksPage').then((m) => ({ default: m.DarogaBookmarksPage })));

const PageFallback: React.FC = () => (
  <div className="pz-card mx-auto my-8 max-w-md p-8 text-center text-sm font-medium text-slate-500">
    Loading module...
  </div>
);

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppProvider>
        <DarogaProvider>
          <BrowserRouter>
          <Layout>
            <ErrorBoundary>
              <Suspense fallback={<PageFallback />}>
                <Routes>
                  {/* Phase 1 */}
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/subjects" element={<SubjectsPage />} />
                  <Route path="/subjects/:subjectId" element={<SubjectDetailPage />} />
                  <Route
                    path="/subjects/:subjectId/:sectionId/:chapterId/:topicId"
                    element={<TopicDetailPage />}
                  />
                  <Route path="/practice" element={<PracticeEnginePage />} />
                  <Route path="/current-affairs" element={<CurrentAffairsPage />} />
                  <Route path="/history" element={<HistoryPage />} />
                  <Route path="/roadmap" element={<RoadmapPage />} />

                  {/* Phase 2 */}
                  <Route path="/pyqs" element={<PYQPage />} />
                  <Route path="/mock-tests" element={<MockTestsPage />} />
                  <Route path="/mock-tests/take" element={<MockTestRunnerPage />} />
                  <Route path="/mock-tests/result/:resultId" element={<MockTestResultPage />} />
                  <Route path="/analytics" element={<AnalyticsPage />} />
                  <Route path="/bookmarks" element={<BookmarksPage />} />
                  <Route path="/revision" element={<RevisionModePage />} />
                  <Route path="/daily-practice" element={<DailyPracticePage />} />

                  {/* Phase 3 */}
                  <Route path="/recommendations" element={<RecommendationsPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                  <Route
                    path="/admin"
                    element={
                      <AdminRoute>
                        <AdminDashboardPage />
                      </AdminRoute>
                    }
                  />

                  {/* BPSC Multi-Exam Route Aliases */}
                  <Route path="/bpsc" element={<DashboardPage />} />
                  <Route path="/bpsc/dashboard" element={<DashboardPage />} />
                  <Route path="/bpsc/syllabus" element={<SubjectsPage />} />
                  <Route path="/bpsc/practice" element={<PracticeEnginePage />} />
                  <Route path="/bpsc/pyq" element={<PYQPage />} />
                  <Route path="/bpsc/mock-tests" element={<MockTestsPage />} />
                  <Route path="/bpsc/analytics" element={<AnalyticsPage />} />

                  {/* Bihar Daroga (BPSSC SI) Academy Routes */}
                  <Route path="/daroga" element={<DarogaDashboardPage />} />
                  <Route path="/daroga/dashboard" element={<DarogaDashboardPage />} />
                  <Route path="/daroga/syllabus" element={<DarogaSyllabusPage />} />
                  <Route path="/daroga/classroom" element={<DarogaClassroomPage />} />
                  <Route path="/daroga/practice" element={<DarogaPracticePage />} />
                  <Route path="/daroga/pyq" element={<DarogaPYQPage />} />
                  <Route path="/daroga/mock-tests" element={<DarogaMockTestsPage />} />
                  <Route path="/daroga/physical" element={<DarogaPhysicalPage />} />
                  <Route path="/daroga/physical-preparation" element={<DarogaPhysicalPage />} />
                  <Route path="/daroga/bookmarks" element={<DarogaBookmarksPage />} />
                  <Route path="/daroga/analytics" element={<DarogaAnalyticsPage />} />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </Layout>
        </BrowserRouter>
        </DarogaProvider>
      </AppProvider>
    </AuthProvider>
  );
};

export default App;
