import React from "react";
import { Refine } from "@refinedev/core";
import routerBindings from "@refinedev/react-router";
import dataProvider from "@refinedev/simple-rest";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { AuthProvider, API_URL, useAuth } from "./providers/auth";
import { LoginPage } from "./pages/login";
import { DashboardLayout } from "./components/layout/DashboardLayout";
import { DashboardOverview } from "./pages/dashboard";
import { PostsPage } from "./pages/posts";
import { AnalyticsPage } from "./pages/analytics";
import { RecommendationsPage } from "./pages/recommendations";
import { BotLogsPage } from "./pages/bot-logs";
import { AccessManagementPage } from "./pages/access";

import { ToastProvider } from "./components/common/Toast";

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAdmin } = useAuth();
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
};

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Refine
            dataProvider={dataProvider(API_URL)}
          routerProvider={routerBindings}
          resources={[
            {
              name: "posts",
              list: "/dashboard/posts",
            },
            {
              name: "analytics",
              list: "/dashboard/analytics",
            },
            {
              name: "recommendations",
              list: "/dashboard/recommendations",
            },
            {
              name: "bot-logs",
              list: "/dashboard/bot-logs",
            },
            {
              name: "access",
              list: "/dashboard/access",
            },
          ]}
        >
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<DashboardOverview />} />
              <Route path="posts" element={<PostsPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="recommendations" element={<RecommendationsPage />} />
              <Route
                path="bot-logs"
                element={
                  <AdminRoute>
                    <BotLogsPage />
                  </AdminRoute>
                }
              />
              <Route
                path="access"
                element={
                  <AdminRoute>
                    <AccessManagementPage />
                  </AdminRoute>
                }
              />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Refine>
      </AuthProvider>
    </ToastProvider>
  </BrowserRouter>
  );
}
