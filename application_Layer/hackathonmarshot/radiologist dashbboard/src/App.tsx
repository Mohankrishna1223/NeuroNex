import {
  NavigationProvider,
  useAppNavigation,
} from "@/context/NavigationContext";
import AIAnalysis from "@/pages/AIAnalysis";
import AssignedScans from "@/pages/AssignedScans";
import Patients from "@/pages/Patients";
import Profile from "@/pages/Profile";
import RadiologistDashboard from "@/pages/RadiologistDashboard";
import Reports from "@/pages/Reports";
import ScanReview from "@/pages/ScanReview";

function AppRoutes() {
  const navigation = useAppNavigation();

  if (navigation?.activePage === "assigned-scans") {
    return <AssignedScans />;
  }

  if (navigation?.activePage === "scan-review") {
    return <ScanReview />;
  }

  if (navigation?.activePage === "ai-analysis") {
    return <AIAnalysis />;
  }

  if (navigation?.activePage === "reports") {
    return <Reports />;
  }

  if (navigation?.activePage === "patients") {
    return <Patients />;
  }

  if (navigation?.activePage === "profile") {
    return <Profile />;
  }

  return <RadiologistDashboard />;
}

export default function App() {
  return (
    <NavigationProvider>
      <AppRoutes />
    </NavigationProvider>
  );
}
