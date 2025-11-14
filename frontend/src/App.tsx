import AppRoutes from "./routes/AppRoutes";
import { useAuth } from "./hooks/useAuth";

function App() {
  const { loading } = useAuth();

  if (loading) return <div className="text-center mt-10">Loading...</div>;

  return <AppRoutes />;
}

export default App;
