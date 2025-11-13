import {
  createContext,
  useContext,
  ReactNode,
  useState,
  useEffect,
} from "react";
import {
  collection,
  doc,
  getDocs,
  addDoc,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";

interface Chapter {
  [key: string]: string;
}

interface Review {
  [key: string]: any;
}

export interface Book {
  id?: string;
  author: string;
  chapters: Chapter;
  coverUrl: string;
  description: string;
  releaseDate: string;
  lastUpdate: string;
  reviews: Review;
  tags: string[];
  title: string;
  totalWords: number;
}

interface BookContextType {
  books: Book[];
  addBook: (book: Omit<Book, "id">) => Promise<void>;
  removeBook: (id: string) => Promise<void>;
  updateBook: (id: string, book: Partial<Book>) => Promise<void>;
  getBook: (id: string) => Book | undefined;
}

const BookContext = createContext<BookContextType | undefined>(undefined);

export function BookProvider({ children }: { children: ReactNode }) {
  const [books, setBooks] = useState<Book[]>([]);

  useEffect(() => {
    loadBooks();
  }, []);

  const getBook = (id: string) => {
    return books.find((book) => book.id === id);
  };

  const loadBooks = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "books"));
      const loadedBooks = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Book[];
      setBooks(loadedBooks);
    } catch (error) {
      console.error("Error loading books:", error);
    }
  };

  const addBook = async (book: Omit<Book, "id">) => {
    try {
      const docRef = await addDoc(collection(db, "books"), {
        ...book,
        releaseDate: book.releaseDate || new Date().toISOString(),
        lastUpdate: book.lastUpdate || new Date().toISOString(),
        totalWords: book.totalWords || 0,
        reviews: book.reviews || {},
        tags: book.tags || [],
        description: book.description || "",
      });

      const newBook = {
        id: docRef.id,
        ...book,
      };

      setBooks((prevBooks) => [...prevBooks, newBook]);
    } catch (error) {
      console.error("Error adding book:", error);
      throw error;
    }
  };

  const removeBook = async (id: string) => {
    try {
      await deleteDoc(doc(db, "books", id));
      setBooks((prevBooks) => prevBooks.filter((book) => book.id !== id));
    } catch (error) {
      console.error("Error removing book:", error);
      throw error;
    }
  };

  const updateBook = async (id: string, bookUpdate: Partial<Book>) => {
    try {
      const bookRef = doc(db, "books", id);
      await updateDoc(bookRef, bookUpdate);

      setBooks((prevBooks) =>
        prevBooks.map((book) =>
          book.id === id ? { ...book, ...bookUpdate } : book
        )
      );
    } catch (error) {
      console.error("Error updating book:", error);
      throw error;
    }
  };

  return (
    <BookContext.Provider
      value={{
        books,
        addBook,
        removeBook,
        updateBook,
        getBook,
      }}
    >
      {children}
    </BookContext.Provider>
  );
}

export function useBooks() {
  const context = useContext(BookContext);
  if (context === undefined) {
    throw new Error("useBooks must be used within a BookProvider");
  }
  return context;
}
