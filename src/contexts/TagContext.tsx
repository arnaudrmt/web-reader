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

export interface Tag {
  id?: string;
  name: string;
  color: string;
  bookIds: string[];
}

interface TagContextType {
  tags: Tag[];
  getAllTags: () => Tag[];
  addTag: (tag: Omit<Tag, "id" | "bookIds">) => Promise<void>;
  removeTag: (tagId: string) => Promise<void>;
  addBookToTag: (tagId: string, bookId: string) => Promise<void>;
  removeBookFromTag: (tagId: string, bookId: string) => Promise<void>;
}

const TagContext = createContext<TagContextType | undefined>(undefined);

export function TagProvider({ children }: { children: ReactNode }) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [, setIsLoading] = useState(true);
  const [, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadTags = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const querySnapshot = await getDocs(collection(db, "tags"));
        const loadedTags = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Tag[];
        setTags(loadedTags);
      } catch (error) {
        console.error("Error loading tags:", error);
        setError("Failed to load tags");
      } finally {
        setIsLoading(false);
      }
    };

    loadTags();
  }, []);

  const getAllTags = () => {
    return tags;
  };

  const addTag = async (tag: Omit<Tag, "id" | "bookIds">) => {
    try {
      const docRef = await addDoc(collection(db, "tags"), {
        ...tag,
        bookIds: [],
      });

      const newTag = {
        id: docRef.id,
        ...tag,
        bookIds: [],
      };

      setTags((prevTags) => [...prevTags, newTag]);
    } catch (error) {
      console.error("Error adding tag:", error);
      throw error;
    }
  };

  const removeTag = async (tagId: string) => {
    try {
      await deleteDoc(doc(db, "tags", tagId));
      setTags((prevTags) => prevTags.filter((tag) => tag.id !== tagId));
    } catch (error) {
      console.error("Error removing tag:", error);
      throw error;
    }
  };

  const addBookToTag = async (tagId: string, bookId: string) => {
    try {
      const tagRef = doc(db, "tags", tagId);
      const tag = tags.find((t) => t.id === tagId);
      if (!tag) throw new Error("Tag not found");

      const updatedBookIds = [...tag.bookIds, bookId];
      await updateDoc(tagRef, { bookIds: updatedBookIds });

      setTags((prevTags) =>
        prevTags.map((t) =>
          t.id === tagId ? { ...t, bookIds: updatedBookIds } : t
        )
      );
    } catch (error) {
      console.error("Error adding book to tag:", error);
      throw error;
    }
  };

  const removeBookFromTag = async (tagId: string, bookId: string) => {
    try {
      const tagRef = doc(db, "tags", tagId);
      const tag = tags.find((t) => t.id === tagId);
      if (!tag) throw new Error("Tag not found");

      const updatedBookIds = tag.bookIds.filter((id) => id !== bookId);
      await updateDoc(tagRef, { bookIds: updatedBookIds });

      setTags((prevTags) =>
        prevTags.map((t) =>
          t.id === tagId ? { ...t, bookIds: updatedBookIds } : t
        )
      );
    } catch (error) {
      console.error("Error removing book from tag:", error);
      throw error;
    }
  };

  return (
    <TagContext.Provider
      value={{
        tags,
        getAllTags,
        addTag,
        removeTag,
        addBookToTag,
        removeBookFromTag,
      }}
    >
      {children}
    </TagContext.Provider>
  );
}

export function useTags() {
  const context = useContext(TagContext);
  if (context === undefined) {
    throw new Error("useTags must be used within a TagProvider");
  }
  return context;
}
