import { Outlet, useLocation } from "react-router-dom";

import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import ScrollManager from "./ScrollManager.jsx";

export default function PublicLayout() {
  const location = useLocation();

  function skipToContent(event) {
    const content = document.getElementById("site-content");

    if (!content) return;

    event.preventDefault();

    content.focus({
      preventScroll: true,
    });

    content.scrollIntoView({
      behavior: "instant",
      block: "start",
    });
  }

  return (
    <>
      <ScrollManager />

      <a
        href="#site-content"
        className="hl-skip-link"
        onClick={skipToContent}
      >
        Skip to content
      </a>

      <Navbar key={location.key} />

      <div id="site-content" tabIndex={-1}>
        <Outlet />
      </div>

      <Footer />
    </>
  );
}