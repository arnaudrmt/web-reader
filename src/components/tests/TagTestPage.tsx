import { useState } from "react";
import { useTags } from "../../contexts/TagContext";
import styles from "../../styles/TestPage.module.css";

export default function TagTestPage() {
  const { addTag } = useTags();
  const [tagName, setTagName] = useState("");
  const [tagColor, setTagColor] = useState("#000000");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addTag({
        name: tagName,
        color: tagColor,
      });
      setMessage("Tag added successfully!");
      setTagName("");
      setTagColor("#000000");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Error adding tag");
    }
  };

  return (
    <div className={styles.testPage}>
      <h1>Tag Management Test</h1>
      <div className={styles.testSection}>
        <h2>Add New Tag</h2>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="tagName">Tag Name:</label>
            <input
              type="text"
              id="tagName"
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              required
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="tagColor">Tag Color:</label>
            <input
              type="color"
              id="tagColor"
              value={tagColor}
              onChange={(e) => setTagColor(e.target.value)}
              required
            />
          </div>
          <button type="submit" className={styles.button}>
            Add Tag
          </button>
        </form>
        {message && <p className={styles.message}>{message}</p>}
      </div>
    </div>
  );
}
