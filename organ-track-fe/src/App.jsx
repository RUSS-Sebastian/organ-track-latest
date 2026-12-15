import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RouteFallback from "./components/app/RouteFallback";
import PrivateRoute from "./components/PrivateRoute";
import { EMERGENCY_HELP_ENABLED } from "./utils/featureFlags";

const Layout = lazy(() => import("./Layout"));
const EachOrgan = lazy(() => import("./pages/EachOrgan"));
const Home = lazy(() => import("./pages/Home"));
const TrackSyms = lazy(() => import("./pages/TrackSyms"));
const SymptomCheckWizard = lazy(() => import("./pages/SymptomCheckWizard"));
const SymptomCheckResult = lazy(() => import("./pages/SymptomCheckResult"));
const Settings = lazy(() => import("./pages/Settings"));
const HealthProfile = lazy(() => import("./pages/HealthProfile"));
const Terms = lazy(() => import("./pages/Terms"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const GoogleDone = lazy(() => import("./pages/GoogleDone"));
const EmergencyHelp = lazy(() => import("./pages/EmergencyHelp"));
const Questions = lazy(() => import("./pages/Questions"));
const DailyCheckIn = lazy(() => import("./pages/DailyCheckIn"));
const Thanks = lazy(() => import("./pages/Thanks"));
const LandingPage = lazy(() => import("./pages/LandingPage"));
const EditProfile = lazy(() => import("./pages/EditProfile"));
const Countdown = lazy(() => import("./pages/Countdown"));
const ClinicSummary = lazy(() => import("./pages/ClinicSummary"));
const CaregiverView = lazy(() => import("./pages/CaregiverView"));
const TrackAnalysisPage = lazy(() => import("./pages/Track"));
const NotFound = lazy(() => import("./pages/NotFound"));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
        {/* Pages WITHOUT Navbar */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/auth/google/done" element={<GoogleDone />} />
        <Route path="/Terms" element={<Terms />} />
        <Route path="/Landing" element={<LandingPage />} />
        <Route path="/caregiver/:token" element={<CaregiverView />} />
        {EMERGENCY_HELP_ENABLED && <Route path="/emergency" element={<EmergencyHelp />} />}
        

        {/* Pages WITH Navbar */}
        <Route element={<Layout />}>
          {/* Logged-out visitors see the landing page; logged-in users see Home */}
          <Route
            path="/"
            element={
              <PrivateRoute redirectTo="/Landing">
                <Home />
              </PrivateRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <PrivateRoute>
                <Settings />
              </PrivateRoute>
            }
          />
          <Route
            path="/health-profile"
            element={
              <PrivateRoute>
                <HealthProfile />
              </PrivateRoute>
            }
          />
          <Route
            path="/checkin"
            element={
              <PrivateRoute>
                <Countdown />
              </PrivateRoute>
            }
          />
          <Route
            path="/EditProfile"
            element={
              <PrivateRoute>
                <EditProfile />
              </PrivateRoute>
            }
          />
          <Route
            path="/track"
            element={
              <PrivateRoute>
                <TrackSyms />
              </PrivateRoute>
            }
          />
          <Route
            path="/track/new"
            element={
              <PrivateRoute>
                <SymptomCheckWizard />
              </PrivateRoute>
            }
          />
          <Route
            path="/track/check/:checkId"
            element={
              <PrivateRoute>
                <SymptomCheckResult />
              </PrivateRoute>
            }
          />
          <Route
            path="/questions/daily"
            element={
              <PrivateRoute>
                <DailyCheckIn />
              </PrivateRoute>
            }
          />
          <Route
            path="/questions/:organId"
            element={
              <PrivateRoute>
                <Questions />
              </PrivateRoute>
            }
          />
          <Route
            path="/trackResult/:reportId"
            element={
              <PrivateRoute>
                <TrackAnalysisPage />
              </PrivateRoute>
            }
          />
          <Route
            path="/each-organ/:organId"
            element={
              <PrivateRoute>
                <EachOrgan />
              </PrivateRoute>
            }
          />

          <Route
            path="/thanks/:type/:reportId?"
            element={
              <PrivateRoute>
                <Thanks />
              </PrivateRoute>
            }
          />
          <Route
            path="/clinic-summary"
            element={
              <PrivateRoute>
                <ClinicSummary />
              </PrivateRoute>
            }
          />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
