
import {
  Route,
  Routes,
} from "react-router-dom";

import PublicLayout from "./components/common/PublicLayout.jsx";

import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Facilities from "./pages/Facilities.jsx";
import Location from "./pages/Location";
import Rooms from "./pages/Rooms.jsx";
import RoomDetails from "./pages/RoomDetails.jsx";
import Dining from "./pages/Dining.jsx";
import Cuisines from "./pages/Cuisines.jsx";
import Events from "./pages/Events.jsx";
import Offers from "./pages/Offers.jsx";

function App() {
  return (
    <Routes>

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

        <Route path="/offers" element={<Offers />} />

      </Route>

    </Routes>
  );
}

export default App;
