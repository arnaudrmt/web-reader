import { Link, useParams } from "react-router-dom";
import { useBooks } from "../contexts/BookContext";
import { useTags } from "../contexts/TagContext";
import { useUser } from "../contexts/UserContext";
import styles from "../styles/ReaderPage.module.css";
import { useState, useEffect, useRef } from "react";
import { FaArrowLeftLong, FaArrowRightLong } from "react-icons/fa6";
import { FaHome } from "react-icons/fa";

export default function ReaderPage() {
  const { bookId } = useParams();
  const { getBook } = useBooks();
  const { tags } = useTags();
  const { userData, updateBookProgress } = useUser();
  const book = bookId ? getBook(bookId) : null;
  const [selectedChapter, setSelectedChapter] = useState<string>(
    book?.chapters ? Object.keys(book.chapters)[0] : ""
  );
  const [fontSize, setFontSize] = useState<number>(16);
  const [readProgress, setReadProgress] = useState<number>(0);
  const [maxReadProgress, setMaxReadProgress] = useState<number>(0);
  const headerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState<number>(-1);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hasScrolledRef = useRef<boolean>(false);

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

  const windowWidth = useWindowWidth();

  useEffect(() => {
    if (
      !book ||
      !userData ||
      !bookId ||
      !book.chapters ||
      hasScrolledRef.current
    )
      return;

    const bookProgress = userData.bookCollection[bookId]?.wordsRead || 0;
    setMaxReadProgress(userData.bookCollection[bookId]?.wordsRead);

    if (bookProgress > 0) {
      let accumulatedWords = 0;
      let foundChapter = Object.keys(book.chapters)[0];

      for (const chapterKey of Object.keys(book.chapters)) {
        const chapterWords = book.chapters[chapterKey].split(/\s+/).length;

        if (accumulatedWords + chapterWords >= bookProgress) {
          foundChapter = chapterKey;
          break;
        }
        accumulatedWords += chapterWords;
      }

      setSelectedChapter(foundChapter);

      const currentChapterWords =
        book.chapters[foundChapter].split(/\s+/).length;
      const wordsIntoChapter = bookProgress - accumulatedWords;
      const progressPercentage = wordsIntoChapter / currentChapterWords;

      setTimeout(() => {
        if (contentRef.current && headerRef.current) {
          const headerHeight = headerRef.current.offsetHeight;
          const contentHeight = contentRef.current.scrollHeight;

          // Use visualViewport height if available, otherwise fall back to window.innerHeight
          const viewportHeight =
            window.visualViewport?.height || window.innerHeight;

          const availableScrollHeight =
            contentHeight - (viewportHeight - headerHeight);
          const scrollTarget =
            availableScrollHeight * progressPercentage + headerHeight;

          window.scrollTo({ top: scrollTarget, behavior: "smooth" });
        }
      }, 500);
    }
  }, [book, userData, bookId, windowWidth]);

  useEffect(() => {
    const calculateProgress = () => {
      if (!contentRef.current || !headerRef.current) return;

      const headerHeight = headerRef.current.offsetHeight;
      const contentHeight = contentRef.current.scrollHeight;
      const viewportTop = Math.max(0, window.scrollY - headerHeight);
      const visibleHeight = window.innerHeight - headerHeight;
      const progress = Math.max(
        0,
        Math.min(1, viewportTop / (contentHeight - visibleHeight))
      );

      if (book?.chapters && book.chapters[selectedChapter]) {
        // Calculate words in previous chapters
        const chapterKeys = Object.keys(book.chapters);
        const currentChapterIndex = chapterKeys.indexOf(selectedChapter);
        let previousChaptersWords = 0;

        // Sum up words from all previous chapters
        for (let i = 0; i < currentChapterIndex; i++) {
          const chapterText = book.chapters[chapterKeys[i]];
          const chapterWords = chapterText.split(/\s+/).length;
          previousChaptersWords += chapterWords;
        }

        // Calculate current chapter progress
        const text = book.chapters[selectedChapter];
        const sentences = text.match(/[^.!?]+[.!?]+/g) || [];
        const words = text.split(/\s+/);
        const currentChapterWords = words.length;
        const currentChapterWordsRead = Math.round(
          progress * currentChapterWords
        );

        // Total words read including previous chapters
        const wordsRead = previousChaptersWords + currentChapterWordsRead;

        // Log the text content around the current position
        if (
          currentChapterWordsRead > 0 &&
          currentChapterWordsRead < words.length
        ) {
          Math.min(words.length, currentChapterWordsRead + 5);
        }

        // Only update if the new progress is higher than the maximum recorded progress
        if (wordsRead > maxReadProgress) {
          if (scrollTimeoutRef.current) {
            clearTimeout(scrollTimeoutRef.current);
          }

          scrollTimeoutRef.current = setTimeout(() => {
            setMaxReadProgress(wordsRead);
            setReadProgress(wordsRead);

            // Update user's reading progress in Firebase
            if (bookId) {
              updateBookProgress(bookId, wordsRead);
            }

            if (wordsRead > 0 && wordsRead < book.totalWords) {
              let wordCount = 0;
              for (let i = 0; i < sentences.length; i++) {
                const sentenceWords = sentences[i].split(/\s+/).length;
                if (wordCount + sentenceWords >= wordsRead) {
                  setCurrentSentenceIndex(i);
                  break;
                }
                wordCount += sentenceWords;
              }
            } else {
              setCurrentSentenceIndex(-1);
            }
          }, 10000); // 10 seconds delay
        }
      }
    };

    window.addEventListener("scroll", calculateProgress);
    calculateProgress();

    return () => {
      window.removeEventListener("scroll", calculateProgress);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [selectedChapter, book?.chapters, maxReadProgress]);

  if (!book) {
    return (
      <div className={styles.readerPage}>
        <div className={styles.errorMessage}>
          <h2>Livre non trouvé</h2>
          <p>Désolé, nous n'avons pas pu trouver le livre demandé.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.readerPage}>
      <header ref={headerRef} className={styles.readerHeader}>
        <div className={styles.bookInfo}>
          <h1>{book.title}</h1>
          <p className={styles.author}>{book.author}</p>
          <div className={styles.tags}>
            {book.tags?.map((tagId: string) => {
              const tag = tags.find((t) => t.id === tagId);
              return tag ? (
                <span
                  key={tag.id}
                  className={styles.tag}
                  style={{ backgroundColor: tag.color }}
                >
                  {tag.name}
                </span>
              ) : null;
            })}
          </div>
        </div>
        <div className={styles.readerControls}>
          <select
            value={selectedChapter}
            onChange={(e) => setSelectedChapter(e.target.value)}
            className={styles.chapterSelect}
          >
            {book.chapters &&
              Object.keys(book.chapters).map((chapterKey) => (
                <option key={chapterKey} value={chapterKey}>
                  Chapitre {chapterKey}
                </option>
              ))}
          </select>
          <div className={styles.fontSizeControl}>
            <button
              onClick={() => setFontSize((prev) => Math.max(prev - 1, 10))}
              className={styles.fontSizeButton}
            >
              A-
            </button>
            <span className={styles.fontSizeDisplay}>
              {Math.round(fontSize)}px
            </span>
            <button
              onClick={() => setFontSize((prev) => Math.min(prev + 1, 30))}
              className={styles.fontSizeButton}
            >
              A+
            </button>
          </div>
        </div>
      </header>

      <main ref={contentRef} className={styles.readerContent}>
        <div className={styles.chapter} style={{ fontSize: `${fontSize}px` }}>
          {book.chapters && book.chapters[selectedChapter] ? (
            book.chapters[selectedChapter]
              .split("\n")
              .map((paragraph, index) => {
                const trimmedParagraph = paragraph.trim();
                const isDialogue = /^["]|^-/.test(trimmedParagraph);
                const sentences = paragraph.match(/[^.!?]+[.!?]+/g) || [];
                const isCurrentParagraph = sentences.some((_, i) => {
                  const sentenceIndex =
                    book.chapters[selectedChapter]
                      .split("\n")
                      .slice(0, index)
                      .reduce(
                        (acc, p) =>
                          acc + (p.match(/[^.!?]+[.!?]+/g) || []).length,
                        0
                      ) + i;
                  return sentenceIndex === currentSentenceIndex;
                });

                if (isDialogue && trimmedParagraph.startsWith("-")) {
                  const dialogueContent = trimmedParagraph.substring(1).trim();
                  return (
                    <p
                      key={index}
                      data-dialogue={isDialogue}
                      style={{
                        position: "relative",
                      }}
                    >
                      <span style={{ fontStyle: "normal" }}>-</span>{" "}
                      {dialogueContent}
                    </p>
                  );
                }

                return (
                  <p
                    key={index}
                    data-dialogue={isDialogue}
                    style={{
                      position: "relative",
                    }}
                  >
                    {paragraph}
                  </p>
                );
              })
          ) : (
            <div className={styles.emptyChapter}>
              <p>Aucun contenu disponible pour ce chapitre.</p>
            </div>
          )}
        </div>
      </main>

      <footer className={styles.readerFooter}>
        <button
          className={styles.chapterButton}
          onClick={() => {
            const chapterKeys = Object.keys(book.chapters);
            const currentIndex = chapterKeys.indexOf(selectedChapter);
            if (currentIndex > 0) {
              setSelectedChapter(chapterKeys[currentIndex - 1]);
              // Scroll to the top after changing chapter
              setTimeout(() => {
                const headerHeight = headerRef.current?.offsetHeight || 0;
                window.scrollTo({ top: headerHeight, behavior: "smooth" });
              }, 100); // Delay scroll to ensure chapter is set
            }
          }}
          disabled={Object.keys(book.chapters).indexOf(selectedChapter) === 0}
        >
          {windowWidth >= 768 ? <p>Chapitre précédent</p> : <FaArrowLeftLong />}
        </button>
        {windowWidth <= 768 && (
          <Link className={styles.chapterButton} to={"/"}>
            <FaHome />
          </Link>
        )}

        <button
          className={styles.chapterButton}
          onClick={() => {
            const chapterKeys = Object.keys(book.chapters);
            const currentIndex = chapterKeys.indexOf(selectedChapter);
            if (currentIndex < chapterKeys.length - 1) {
              setSelectedChapter(chapterKeys[currentIndex + 1]);
              setTimeout(() => {
                const headerHeight = headerRef.current?.offsetHeight || 0;
                window.scrollTo({ top: headerHeight, behavior: "smooth" });
              }, 100); // Delay scroll to ensure chapter is set
            }
          }}
          disabled={
            Object.keys(book.chapters).indexOf(selectedChapter) ===
            Object.keys(book.chapters).length - 1
          }
        >
          {windowWidth >= 768 ? <p>Chapitre suivant</p> : <FaArrowRightLong />}
        </button>
      </footer>
    </div>
  );
}
