import { useState } from "react";
import {
  FaUserCircle,
  FaHome,
  FaHeart,
  FaBook,
  FaTags,
  FaBan,
} from "react-icons/fa";
import { useAuth } from "../contexts/AuthContext";
import { Link, useLocation } from "react-router-dom";
import "../styles/Sidebar.css";
import AuthModal from "./AuthModal";

export default function Sidebar() {
  const location = useLocation();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { currentUser, logout } = useAuth();

  return (
    <div className="sidebar">
      <div className="user-profile">
        <button
          onClick={() => {
            !currentUser && setIsAuthModalOpen(true);
          }}
        >
          {currentUser?.photoURL ? (
            <img src={currentUser.photoURL} alt="User" />
          ) : (
            <FaUserCircle />
          )}
        </button>
      </div>

      <div className="navigation">
        <Link
          className={`link home${location.pathname === "/" ? " active" : ""}`}
          to="/"
        >
          <FaHome />
        </Link>
        <Link
          className={`link favorites${
            location.pathname === "/favorites" ? " active" : ""
          }`}
          to="/favorites"
        >
          <FaHeart />
        </Link>
        <Link
          className={`link collection${
            location.pathname === "/collection" ? " active" : ""
          }`}
          to="/collection"
        >
          <FaBook />
        </Link>
        <Link
          className={`link tags${
            location.pathname === "/tags" ? " active" : ""
          }`}
          to="/tags"
        >
          <FaTags />
        </Link>
      </div>

      <div className="logout">
        {currentUser && (
          <button onClick={logout}>
            <FaBan />
          </button>
        )}
      </div>
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
}
