
import { Route, Routes } from "react-router-dom";

import PublicLayout from "./components/common/PublicLayout.jsx";

import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Facilities from "./pages/Facilities.jsx";

function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/facilities" element={<Facilities />} />
      </Route>
    </Routes>
  );
}

export default App;
