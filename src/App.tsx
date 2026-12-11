import React from "react";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppLayout } from "./components/layout/AppLayout";
import { Home } from "./routes/Home";
import { Browse } from "./routes/Browse";
import { ItemDetail } from "./routes/ItemDetail";
import { Report } from "./routes/Report";
import { MyReports } from "./routes/MyReports";
import { Admin } from "./routes/Admin";
import { SignIn } from "./routes/SignIn";
import { NotFound } from "./routes/NotFound";
import { StyleguideRoute } from "./routes/Styleguide";
import { MotionProvider } from "./motion/MotionProvider";
import { ToastProvider } from "./motion/Toast";
import { useAuth } from "./auth";

const AccountAccess: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="max-w-[1200px] mx-auto px-6 py-16 text-[14px] text-ink-muted">Checking your account…</div>;
  }
  if (!user) return <Navigate to="/sign-in?redirect=/my-reports" replace />;
  return <>{children}</>;
};

const AdminAccess: React.FC = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="max-w-[1200px] mx-auto px-6 py-16 text-[14px] text-ink-muted">Checking administrator access…</div>;
  }
  if (!user) return <Navigate to="/sign-in?redirect=/admin" replace />;
  if (user.role !== "admin") return <Navigate to="/browse" replace />;
  return <Admin />;
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minute
      refetchOnWindowFocus: false,
    },
  },
});

// Data router hierarchy with AppLayout shell
const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "browse",
        element: <Browse />,
      },
      {
        path: "items/:id",
        element: <ItemDetail />,
      },
      {
        path: "report",
        element: <Report />,
      },
      {
        path: "my-reports",
        element: <AccountAccess><MyReports /></AccountAccess>,
      },
      {
        path: "admin",
        element: <AdminAccess />,
      },
      {
        path: "sign-in",
        element: <SignIn />,
      },
      {
        path: "styleguide",
        element: <StyleguideRoute />,
      },
      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
]);

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <MotionProvider>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </MotionProvider>
    </QueryClientProvider>
  );
};

export default App;
