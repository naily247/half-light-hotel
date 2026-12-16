import {
  Routes,
  Route,
} from "react-router-dom";

import AdminAuthProvider from
  "./auth/AdminAuthContext.jsx";

import ProtectedAdminRoute from
  "./auth/ProtectedAdminRoute.jsx";

import AdminLayout from
  "./layouts/AdminLayout.jsx";

import AdminLogin from
  "./pages/AdminLogin.jsx";

import AdminDashboard from
  "./pages/AdminDashboard.jsx";

import AdminReservations from
  "./pages/accommodation/AdminReservations.jsx";

import AdminRooms from
  "./pages/accommodation/AdminRooms.jsx";

import AdminGuests from
  "./pages/accommodation/AdminGuests.jsx";

import AdminHousekeeping from
  "./pages/accommodation/AdminHousekeeping.jsx";

import AdminDining from
  "./pages/dining/AdminDining.jsx";

import AdminServices from
  "./pages/services/AdminServices.jsx";

import AdminEvents from
  "./pages/events/AdminEvents.jsx";

import AdminOffers from "./pages/offers/AdminOffers.jsx";

import AdminPendingWorkspace from
  "./pages/AdminPendingWorkspace.jsx";

import {
  adminWorkspaces,
} from "./config/adminNavigation.js";

import "./styles/admin.css";
import "./styles/adminWorkspace.css";

// ---------------------------------------------------------
// ADMIN APPLICATION
// ---------------------------------------------------------

export default function AdminApp() {
  return (
    <AdminAuthProvider>
      <Routes>

        {/* PUBLIC ADMIN AUTHENTICATION */}

        <Route
          path="login"

          element={<AdminLogin />}
        />

        {/* AUTHENTICATED ADMINISTRATION */}

        <Route element={<ProtectedAdminRoute />}>
          <Route element={<AdminLayout />}>

            {/* OPERATIONAL DASHBOARD */}

            <Route
              index

              element={<AdminDashboard />}
            />

            {/* IMPLEMENTED MANAGEMENT WORKSPACES */}

            <Route
              path="reservations"
              element={<AdminReservations />}
            />

            <Route
              path="rooms"
              element={<AdminRooms />}
            />

            <Route
              path="guests"
              element={<AdminGuests />}
            />

            <Route
              path="housekeeping"
              element={<AdminHousekeeping />}
            />

            <Route
              path="dining"
              element={<AdminDining />}
            />

            <Route
              path="services"
              element={<AdminServices />}
            />

            <Route
              path="events"
              element={<AdminEvents />}
            />

            <Route
              path="offers"
              element={<AdminOffers />}
            />

            {/* UPCOMING MANAGEMENT WORKSPACES */}

            {adminWorkspaces
              .filter(
                (workspace) =>
                  ![
                    "/admin",
                    "/admin/reservations",
                    "/admin/rooms",
                    "/admin/guests",
                    "/admin/housekeeping",
                    "/admin/dining",
                    "/admin/services",
                    "/admin/events",
                  ].includes(workspace.path)
              )
              .map((workspace) => (
                <Route
                  key={workspace.path}
                  path={
                    workspace.path.replace(
                      "/admin/",
                      ""
                    )
                  }
                  element={
                    <AdminPendingWorkspace
                      title={workspace.label}
                    />
                  }
                />
              ))}

            {/* UNKNOWN ADMIN ROUTE */}

            <Route
              path="*"

              element={
                <AdminPendingWorkspace
                  title="Page not found"
                />
              }
            />

          </Route>
        </Route>

      </Routes>
    </AdminAuthProvider>
  );
}