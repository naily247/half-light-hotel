import {
  lazy,
  Suspense,
} from "react";

import {
  Route,
  Routes,
} from "react-router-dom";

// ---------------------------------------------------------
// PUBLIC WEBSITE LAYOUT
// ---------------------------------------------------------

import PublicLayout from
  "./components/common/PublicLayout.jsx";

// ---------------------------------------------------------
// PUBLIC WEBSITE PAGES
// ---------------------------------------------------------

import Home from "./pages/Home.jsx";

import About from "./pages/About.jsx";

import Facilities from "./pages/Facilities.jsx";

import Location from "./pages/Location.jsx";

import Rooms from "./pages/Rooms.jsx";

import RoomDetails from "./pages/RoomDetails.jsx";

import Dining from "./pages/Dining.jsx";

import Cuisines from "./pages/Cuisines.jsx";

import Events from "./pages/Events.jsx";

import Offers from "./pages/Offers.jsx";

// ---------------------------------------------------------
// LAZY-LOADED ADMIN APPLICATION
// ---------------------------------------------------------

const AdminApp = lazy(
  () => import("./admin/AdminApp.jsx")
);

// ---------------------------------------------------------
// APPLICATION ROUTING
// ---------------------------------------------------------

function App() {
  return (
    <Routes>

      {/* =================================================
          INDEPENDENT ADMINISTRATION APPLICATION
          ================================================= */}

      <Route
        path="/admin/*"

        element={
          <Suspense
            fallback={
              <div
                role="status"

                style={{
                  minHeight: "100vh",

                  display: "grid",

                  placeItems: "center",
                }}
              >
                Loading Half Light workspace…
              </div>
            }
          >
            <AdminApp />
          </Suspense>
        }
      />

      {/* =================================================
          EXISTING GUEST-FACING WEBSITE
          ================================================= */}

      <Route element={<PublicLayout />}>

        <Route
          path="/"

          element={<Home />}
        />

        <Route
          path="/about"

          element={<About />}
        />

        <Route
          path="/location"

          element={<Location />}
        />

        <Route
          path="/facilities"

          element={<Facilities />}
        />

        <Route
          path="/rooms"

          element={<Rooms />}
        />

        <Route
          path="/rooms/:roomId"

          element={<RoomDetails />}
        />

        <Route
          path="/dining"

          element={<Dining />}
        />

        <Route
          path="/cuisines"

          element={<Cuisines />}
        />

        <Route
          path="/events"

          element={<Events />}
        />

        <Route
          path="/offers"

          element={<Offers />}
        />

      </Route>

    </Routes>
  );
}

export default App;