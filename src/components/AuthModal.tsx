import { useState } from "react";
import styles from "../styles/AuthModal.module.css";
import googleIcon from "../assets/images/icons/google-icon.png";
import { useAuth } from "../contexts/AuthContext";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const { login, signup, signInWithGoogle } = useAuth();

  const handleClose = () => {
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError("");
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        if (password !== confirmPassword) {
          setError("Les mots de passe ne correspondent pas");
          return;
        }
        await signup(email, password);
      }
      handleClose();
    } catch (err) {
      setError("Échec de l'authentification");
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      await signInWithGoogle();
      handleClose();
    } catch (err) {
      setError("Échec de l'authentification avec Google");
    }
  };

  return isOpen ? (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <button className={styles.closeButton} onClick={handleClose}>
          ×
        </button>
        <h2>{isLogin ? "Connexion" : "Inscription"}</h2>

        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {!isLogin && (
            <input
              type="password"
              placeholder="Confirmer le mot de passe"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          )}
          <button type="submit" onClick={handleSubmit}>
            {isLogin ? "Se connecter" : "S'inscrire"}
          </button>
        </form>

        <button className={styles.googleButton} onClick={handleGoogleSignIn}>
          <img src={googleIcon} alt="Google" />
          Continuer avec Google
        </button>

        <p>
          {isLogin
            ? "Vous n'avez pas de compte ? "
            : "Vous avez déjà un compte ? "}
          <button
            className={styles.switchButton}
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? "S'inscrire" : "Se connecter"}
          </button>
        </p>
      </div>
    </div>
  ) : null;
}
