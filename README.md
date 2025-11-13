<div align="center">

![Web Reader Banner](https://placehold.co/800x200/3498DB/FFFFFF?text=Web+Reader&font=montserrat)

![React](https://img.shields.io/badge/React-18-blue?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-purple?logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-11-orange?logo=firebase&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow?logo=opensourceinitiative)

</div>

The goal of this project was to build a modern, web-based book reader. **Web Reader** is my first major project using Firebase, born from a desire to create a seamless and enjoyable reading experience in the browser. It started as a fun challenge to build a full-stack application that could deliver and track reading progress for digital books.

---

## Showcase: The Reader's Workflow

This project is designed to provide a seamless and interactive workflow for readers. Users can browse a library of books, read them in a customizable reader, and track their progress across devices.

| Feature Showcase                                                           | Description                                                                                                                                                                                                                                                             |
| :------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Dynamic Book Loading](.github/assets/dynamic_book_loading.gif)           | **Dynamic Book Loading:** The core experience is fluid and interactive. Users can browse a library of books, view their covers, and select a book to read. The chosen book is loaded instantly into the reader.                                                         |
| ![Customizable Reader](.github/assets/customizable_reader.gif)             | **Customizable Reader:** The reading interface allows for a personalized experience. Users can adjust the font size and switch between chapters. The reader is designed to be clean and distraction-free.                                                               |
| ![Reading Progress Tracking](.github/assets/reading_progress_tracking.gif) | **Reading Progress Tracking:** The application automatically tracks the user's reading progress. The progress is saved to the user's account, so they can pick up where they left off on any device. The progress is also visualized on the book cover.                 |
| ![User Authentication](.github/assets/user_auth.gif)                       | **User Authentication:** The application uses Firebase Authentication to manage user accounts. Users can sign up or log in to access their personal library and reading progress.                                                                                       |
| ![Responsive UI](.github/assets/responsive_reader_ui.gif)                  | **Responsive Design:** Built with a mobile-first approach, the reader is fully responsive and provides an optimal reading experience on any device, from desktops to tablets and smartphones. This was a core principle, as a great reader must be accessible anywhere. |

---

## Dev Log: A Look Behind the Scenes

This project was an exercise in architecting a complex, state-driven application that bridges a declarative UI framework (React) with a cloud-based backend (Firebase).

### 1. The Frontend: A Hybrid React & Context API Architecture

The primary challenge was creating a clean, performant, and maintainable application that could manage a complex state (books, user data, reading progress) and provide a smooth user experience.

**The Solution: A Decoupled State & Rendering Loop**

The application uses a hybrid approach where React manages the application's UI, and the React Context API manages the application's state.

- **A. React UI Components:** The entire user interface, from the book library to the reader view, is built with React. User interactions dispatch state updates.

- **B. Centralized State Management (React Context):** The main `App` component wraps the application in several context providers (`AuthProvider`, `UserProvider`, `BookProvider`, `TagProvider`). These contexts hold the entire application state (e.g., `currentUser`, `books`, `userData`). When a user's reading progress is updated, the `useEffect` hook in the `ReaderPage` component triggers a function from the `UserContext` to update the state in Firebase.

- **C. The `ReaderPage` Component:** This component is the bridge between the user's reading activity and the backend.
  - It initializes the reader with the book's content.
  - It uses React's `useEffect` hooks to listen for scroll events and calculate the user's reading progress.
  - When the reading progress changes, the `useEffect` hook triggers the corresponding function in the `UserContext` to update the user's progress in Firebase.

This one-way data flow (`UI -> State -> Firebase`) keeps the logic predictable and prevents the complex, bi-directional dependencies that can arise from mixing declarative and imperative code.

### 2. The Backend: A Serverless Architecture with Firebase

A serverless backend was chosen to handle all CRUD operations for user data, books, and reading progress.

**The Solution: A Firebase-Powered Backend**

Firebase provides a suite of tools that handle the backend logic without the need for a dedicated server.

- **Firebase Authentication:** Handles user sign-up, login, and session management.
- **Firestore:** A NoSQL database used to store user data, book information, and reading progress. The database schema is designed to be flexible and scalable.
- **Firebase Storage:** Used to store book covers and other static assets.

This serverless architecture simplifies the backend development process and allows for easy scaling as the application grows.

---

## Features

- **Full-Stack Architecture:**

  - **Frontend:** React 18, TypeScript, and Vite for a fast, modern, and interactive user experience.
  - **Backend:** A robust serverless backend powered by Firebase (Authentication, Firestore, Storage).

- **Real-Time Reading Experience:**

  - A clean and customizable reader view.
  - Support for loading books with multiple chapters.
  - Real-time tracking of reading progress.

- **Advanced Library Management:**

  - **Book Library:** Browse and search for books.
  - **User Library:** A personalized library for each user to track their books and reading progress.
  - **Tags/Categories:** Books can be organized with tags for easy discovery.

- **Complete User Management:**
  - **Authentication:** Secure user authentication with Firebase.
  - **User Profiles:** Each user has a profile with their reading data.
  - **Cross-Device Sync:** Reading progress is synced across all devices.
