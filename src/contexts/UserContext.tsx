import { createContext, useContext, useState, useEffect } from "react";
import { doc, updateDoc, getDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "./AuthContext";

export interface BookCollectionItem {
  notes: string[];
  rating: number;
  wordsRead: number;
  lastRead: string;
}

export interface UserData {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: string;
  createdAt: string;
  lastLogin: string;
  bookCollection: { [key: string]: BookCollectionItem };
}

interface UserContextType {
  userData: UserData | null;
  addBookToCollection: (bookId: string) => Promise<void>;
  updateBookProgress: (bookId: string, wordsRead: number) => Promise<void>;
}

const UserContext = createContext<UserContextType | null>(null);

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const { currentUser } = useAuth();
  const [userData, setUserData] = useState<UserData | null>(null);

  useEffect(() => {
    const loadUserData = async () => {
      if (!currentUser) {
        setUserData(null);
        return;
      }

      const userRef = doc(db, "users", currentUser.uid);
      const userDoc = await getDoc(userRef);

      if (userDoc.exists()) {
        setUserData(userDoc.data() as UserData);
      }
    };

    loadUserData();
  }, [currentUser]);

  const addBookToCollection = async (bookId: string) => {
    if (!currentUser || !userData) {
      throw new Error("No user is signed in");
    }

    if (userData.bookCollection && userData.bookCollection[bookId]) {
      throw new Error("Book is already in your collection");
    }

    const userRef = doc(db, "users", currentUser.uid);
    const newBookItem: BookCollectionItem = {
      notes: [],
      rating: -1,
      wordsRead: 0,
      lastRead: new Date().toISOString(),
    };

    await updateDoc(userRef, {
      [`bookCollection.${bookId}`]: newBookItem,
    });

    setUserData((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        bookCollection: {
          ...prev.bookCollection,
          [bookId]: newBookItem,
        },
      };
    });
  };

  const updateBookProgress = async (bookId: string, wordsRead: number) => {
    if (!currentUser || !userData) {
      throw new Error("No user is signed in");
    }

    const userRef = doc(db, "users", currentUser.uid);
    const updatedBookItem = {
      ...userData.bookCollection[bookId],
      wordsRead,
      lastRead: new Date().toISOString(),
    };

    await updateDoc(userRef, {
      [`bookCollection.${bookId}`]: updatedBookItem,
    });

    setUserData((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        bookCollection: {
          ...prev.bookCollection,
          [bookId]: updatedBookItem,
        },
      };
    });
  };

  const value = {
    userData,
    addBookToCollection,
    updateBookProgress,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}
