import { useState } from "react";
import { FaHome, FaHeart, FaBook, FaTags, FaUserCircle } from "react-icons/fa";
import { FaArrowRightFromBracket } from "react-icons/fa6";
import { Link } from "react-router-dom";
import styles from "../styles/SidebarMobile.module.css";
import { useAuth } from "../contexts/AuthContext";
import AuthModal from "./AuthModal";

export default function SidebarMobile() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { currentUser, logout } = useAuth();

  return (
    <>
      <div className={styles.sidebar}>
        <Link to="/">
          <FaHome />
        </Link>
        <Link to="/favorites">
          <FaHeart />
        </Link>
        <Link to="/collection">
          <FaBook />
        </Link>
        <Link to="/tags">
          <FaTags />
        </Link>
        {currentUser ? (
          <button onClick={() => logout()}>
            <FaArrowRightFromBracket />
          </button>
        ) : (
          <button onClick={() => setIsAuthModalOpen(true)}>
            <FaUserCircle />
          </button>
        )}
      </div>
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </>
  );
}
