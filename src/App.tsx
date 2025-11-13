import { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { useLocation } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { BookProvider } from "./contexts/BookContext";
import { UserProvider } from "./contexts/UserContext";
import { TagProvider } from "./contexts/TagContext";
import Sidebar from "./components/Sidebar";
import SidebarMobile from "./components/SidebarMobile";
import HomePage from "./components/HomePage";
import TagTestPage from "./components/tests/TagTestPage";
import ReaderPage from "./components/ReaderPage";
import "./styles/fonts.css";
import "./styles/reset.css";
import styles from "./App.module.css";

const useWindowWidth = () => {
  const [windowWidth, setWindowWidth] = useState<number>(window.innerWidth);

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener("resize", handleResize);

    // Clean up the event listener on unmount
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return windowWidth;
};

// Create a wrapper component inside Router
const AppContent = () => {
  const windowWidth = useWindowWidth();
  const location = useLocation(); // Now it's inside Router
  const hiddenPaths = "reader"; // Hide sidebar on these paths

  return (
    <div className={styles.appContainer}>
      <div className={styles.content}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/test/tags" element={<TagTestPage />} />
          <Route path="/reader/:bookId" element={<ReaderPage />} />
        </Routes>
      </div>

      {/* Conditionally render sidebar */}
      {!(location.pathname.includes(hiddenPaths) && windowWidth < 768) && (
        <div className={styles.sidebar}>
          {windowWidth >= 768 ? <Sidebar /> : <SidebarMobile />}
        </div>
      )}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <UserProvider>
        <BookProvider>
          <TagProvider>
            <Router>
              <AppContent /> {/* Now everything inside Router */}
            </Router>
          </TagProvider>
        </BookProvider>
      </UserProvider>
    </AuthProvider>
  );
}

export default App;
