import { useState, useEffect } from "react";
import { Book, useBooks } from "../contexts/BookContext";
import { useTags } from "../contexts/TagContext";
import styles from "../styles/HomePage.module.css";
import { useUser, BookCollectionItem, UserData } from "../contexts/UserContext";
import bookCoverIcon from "../assets/images/icons/book-cover-icon.png";
import stackedBookCoverIcon from "../assets/images/icons/stacked-book-icon.png";
import { FaSearch } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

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

export default function HomePage() {
  const navigate = useNavigate();
  const { books } = useBooks();
  const { addBookToCollection } = useUser();
  const { tags } = useTags();
  const { userData } = useUser();
  const windowWidth = useWindowWidth();

  const userBooks = userData?.bookCollection
    ? Object.entries(userData.bookCollection)
        .map(([bookId, bookProgress]) => {
          const bookData = books.find((book) => book.id === bookId);
          if (!bookData) return null;
          return {
            bookData,
            userData,
            ...bookProgress,
          };
        })
        .filter(
          (
            book
          ): book is {
            bookData: Book;
            userData: UserData;
          } & BookCollectionItem => book !== null
        )
        .sort((a, b) => {
          // Parse ISO 8601 date strings to timestamps
          const dateA = Date.parse(a.lastRead);
          const dateB = Date.parse(b.lastRead);
          return dateB - dateA; // Sort in descending order (newest first)
        })
    : [];

  const formatTimeSinceRelease = (lastUpdate?: string): string => {
    if (!lastUpdate) return "Date inconnue";

    // Parse the ISO 8601 date string to a Date object
    const release = new Date(lastUpdate);

    // Get the current date in the user's local time zone
    const now = new Date();

    // Helper function to normalize a date (remove time component)
    const normalizeDate = (date: Date) => {
      const normalized = new Date(date);
      normalized.setHours(0, 0, 0, 0);
      return normalized;
    };

    // Normalize the release date and the current date to the start of their respective days
    const normalizedRelease = normalizeDate(release);
    const normalizedNow = normalizeDate(now);

    // Calculate the time difference in days
    const diffInMilliseconds =
      normalizedNow.getTime() - normalizedRelease.getTime();
    const days = Math.floor(diffInMilliseconds / (1000 * 60 * 60 * 24));

    // Check if it's "Aujourd'hui" (Today)
    if (days === 0) {
      return "Aujourd'hui";
    }

    // Check if it's "Hier" (Yesterday)
    if (days === 1) {
      return "Hier";
    }

    // Check if it's "Cette semaine" (This week)
    const startOfWeek = normalizeDate(new Date(now));
    startOfWeek.setDate(now.getDate() - now.getDay()); // Set to the start of the week (Sunday or Monday depending on locale)
    if (normalizedRelease >= startOfWeek && normalizedRelease < normalizedNow) {
      return "Cette semaine";
    }

    // Calculate approximate time ago (months, years)
    const months = Math.floor(days / 30);
    const years = Math.floor(months / 12);

    if (years > 0) return `Il y a ${years} an${years > 1 ? "s" : ""}`;
    if (months > 0) return `Il y a ${months} mois`;
    if (days > 0) return `Il y a ${days} jour${days > 1 ? "s" : ""}`;

    return "À venir";
  };

  const sortedBooks = [...books].sort((a, b) => {
    // Parse ISO 8601 date strings, default to 0 if date is undefined
    const dateA = a.lastUpdate ? Date.parse(a.lastUpdate) : 0;
    const dateB = b.lastUpdate ? Date.parse(b.lastUpdate) : 0;

    return dateB - dateA; // Descending order (newest first)
  });

  return (
    <div className={styles.homepage}>
      <div className={styles.search}>
        <div className={styles.searchBar}>
          {windowWidth >= 768 && (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 50 50"
              width="64"
              height="64"
            >
              {/* Glass lens */}
              <circle
                cx="20"
                cy="20"
                r="14"
                stroke="#333333"
                strokeWidth="4"
                fill="#c1d2dc"
                opacity="0.9"
              />
              {/* Handle */}
              <line
                x1="30"
                y1="30"
                x2="37.5"
                y2="37.5"
                stroke="#333333"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          )}

          <input
            type="text"
            placeholder="Rechercher des livres"
            className={styles.searchInput}
          ></input>
        </div>
        <button className={styles.searchBtn}>
          {windowWidth >= 768 ? <p>Rechercher</p> : <FaSearch />}
        </button>
      </div>

      {tags.length > 0 && (
        <div className={styles.tagSection}>
          <div className={styles.sectionBtn}>
            <h2>Catégories</h2>
            {windowWidth >= 768 && <button>Tout voir</button>}
          </div>

          <div className={styles.tagGrid}>
            <div className={styles.tagCard}>
              <img
                className={styles.allTagImg}
                src={stackedBookCoverIcon}
                alt=""
              />
              <h3>Tous</h3>
            </div>
            {tags.map((tag) => (
              <div key={tag.id} className={styles.tagCard}>
                <img
                  style={{ "--hover-color": tag.color } as React.CSSProperties}
                  src={bookCoverIcon}
                  className={styles.tagImage}
                  alt=""
                />
                <h3>{tag.name}</h3>
              </div>
            ))}
          </div>
        </div>
      )}

      {userBooks.length > 0 && (
        <div className={styles.bookSection}>
          <div className={styles.sectionBtn}>
            <h2>Continuer vos lectures</h2>
            <button>{windowWidth >= 768 ? <p>Tout voir</p> : <p>+</p>}</button>
          </div>
          <div className={styles.bookGrid}>
            {userBooks
              .slice(0, windowWidth >= 768 ? 8 : 4)
              .map((book, index) => (
                <div
                  key={`user_book_${book.bookData.id || index}`}
                  className={styles.bookCard}
                  onClick={() =>
                    book.bookData.id && navigate(`/reader/${book.bookData.id}`)
                  }
                  style={{ cursor: "pointer" }}
                >
                  <div className={styles.coverImg}>
                    <img src={book.bookData.coverUrl} alt="" />
                    <div
                      style={{
                        position: "absolute",
                        top: "0",
                        left: "0",
                        height: "100%",
                        width: `${Math.ceil(
                          (book.wordsRead / book.bookData.totalWords) * 100
                        )}%`,
                        backgroundColor: "rgba(255, 255, 255, 0.5)",
                      }}
                    />
                    {(book.wordsRead / book.bookData.totalWords) * 100 > 0 && (
                      <p
                        style={{
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          margin: 0,
                          color: "white",
                          fontWeight: "bold",
                          fontSize: "2.5em",
                          textShadow: "0 0 10px rgba(0, 0, 0, 0.75)",
                        }}
                      >
                        {Math.min(
                          100,
                          Math.ceil(
                            (book.wordsRead / book.bookData.totalWords) * 100
                          )
                        )}
                        %
                      </p>
                    )}
                  </div>
                  <div className={styles.bookInfo}>
                    <h3>{book.bookData.title}</h3>
                    <p>{book.bookData.author}</p>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "0.5em",
                      flexWrap: "wrap",
                      marginTop: "0.5em",
                    }}
                  >
                    {book.bookData.tags?.map((tagId: string) => {
                      const tag = tags.find((t) => t.id === tagId);
                      return tag ? (
                        <span
                          key={tag.id}
                          style={{
                            backgroundColor: tag.color,
                            color: "#fff",
                            padding: "0.2em 0.6em",
                            borderRadius: "12px",
                            fontSize: "0.8em",
                          }}
                        >
                          {tag.name}
                        </span>
                      ) : null;
                    })}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {books.length > 0 && (
        <div className={styles.bookSection}>
          <h2>Dernière sorties</h2>
          <div className={styles.bookGrid}>
            {sortedBooks.slice(0, windowWidth >= 768 ? 8 : 4).map((book) => (
              <div
                key={book.id}
                className={styles.bookCard}
                onClick={() => book.id && addBookToCollection(book.id)}
              >
                {book.lastUpdate && (
                  <p
                    style={
                      windowWidth >= 768
                        ? {
                            position: "absolute",
                            background:
                              "linear-gradient(to bottom, #e37370, #de5558)",
                            padding: "0.5em 1em 0.5em 1em",
                            borderRadius: "25px",
                            fontSize: "20px",
                            color: "white",
                            top: "-25px",
                            left: "-15px",
                            boxShadow: "4px 4px 12px rgba(255, 255, 255 , 0.3)",
                          }
                        : {
                            position: "absolute",
                            background:
                              "linear-gradient(to bottom, #e37370, #de5558)",
                            padding: "0.5em 1em 0.5em 1em",
                            borderRadius: "25px",
                            fontSize: "15px",
                            color: "white",
                            top: "-15px",
                            left: "-15px",
                            boxShadow: "4px 4px 12px rgba(255, 255, 255 , 0.3)",
                          }
                    }
                  >
                    {formatTimeSinceRelease(book.lastUpdate)}
                  </p>
                )}
                <img src={book.coverUrl} alt="" />
                <div className={styles.bookInfo}>
                  <h3>{book.title}</h3>
                  <p>{book.author}</p>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "0.5em",
                    flexWrap: "wrap",
                    marginTop: "0.5em",
                  }}
                >
                  {book.tags?.map((tagId: string) => {
                    const tag = tags.find((t) => t.id === tagId);
                    return tag ? (
                      <span
                        key={tag.id}
                        style={{
                          backgroundColor: tag.color,
                          color: "#fff",
                          padding: "0.2em 0.6em",
                          borderRadius: "12px",
                          fontSize: "0.8em",
                        }}
                      >
                        {tag.name}
                      </span>
                    ) : null;
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
