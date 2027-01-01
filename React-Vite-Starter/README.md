# WAF-F26-T5 – React + Vite Starter Application

## Overview

This project is a basic React application created using Vite as part of the Web Application Frameworks (WAF) coursework.

It demonstrates the initial setup of a React project, component-based development, state management using React Hooks, and styling with CSS.

The application provides a starter interface featuring React and Vite logos, an interactive counter, documentation links, and community resources.

## Features

- **React + Vite Setup:** A lightweight React application powered by Vite.
- **Interactive Counter:** Uses React's `useState` Hook to maintain and update the counter value.
- **Component-Based Structure:** Uses a functional `App` component to organize the user interface.
- **CSS Styling:** Separates global styles and component-specific styles into CSS files.
- **Documentation Links:** Provides quick access to React and Vite documentation.
- **Community Links:** Includes links to GitHub, Discord, X, and Bluesky.
- **Hot Module Replacement (HMR):** Updates the application during development without requiring a full page reload.

## Technologies Used

- React
- JavaScript (JSX)
- Vite
- CSS
- HTML

## Project Structure

```text
WAF-F26-T5/
│
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
├── src/
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── index.html
├── package.json
├── package-lock.json
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/milyas-io/Web-Application-Framework-WAF-.git
```

### 2. Navigate to the Project

```bash
cd Web-Application-Framework-WAF-/WAF-F26-T5
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run the Development Server

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

## Application Functionality

### Interactive Counter

The application uses React's `useState` Hook to manage the counter value.

Whenever the counter button is clicked, the state updates and React automatically re-renders the affected user interface.

### Documentation Section

Provides links to the official React and Vite documentation for further learning.

### Community Section

Provides access to the official Vite community platforms, including GitHub, Discord, X, and Bluesky.

## Learning Outcomes

Through this project, the following React and frontend development concepts are demonstrated:

- Creating and rendering React functional components.
- Understanding JSX syntax.
- Managing component state using `useState`.
- Handling user events through event handlers.
- Importing and using images and SVG assets.
- Separating application logic and styling.
- Understanding the React application entry point using `createRoot`.
- Running a React application using Vite.

## Author

**Muhammad Ilyas**

BS Computer Science  
Quaid-i-Azam University, Islamabad

GitHub: [milyas-io](https://github.com/milyas-io)

---

*Developed as part of the Web Application Frameworks (WAF) coursework.*