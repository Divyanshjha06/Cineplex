# **Movie Finder - Blueprint**

This document outlines the design, features, and development plan for the Movie Finder application.

## **I. Overview**

Movie Finder is a modern and visually appealing web application that allows users to discover, search for, and save their favorite movies. The application is designed to be a seamless and intuitive experience, with a focus on a clean, immersive, and cinematic user interface.

## **II. Style, Design, and Features**

The application is built with a modern, framework-less approach, leveraging the latest web standards to create a unique and engaging user experience.

### **A. Visual Design**

*   **Immersive Background:** The homepage features a dynamic, full-screen slideshow of high-quality movie posters, cropped to 75% of the screen height. The remaining 25% of the background has a subtle black pattern.
*   **Modern Aesthetics:** The UI features a clean and modern design, with a dark theme, vibrant accent colors, and a professional font.
*   **Interactive Movie Clips:** Users can click on movie posters to watch a trailer in a sleek, modern modal.
*   **Navigation:** A responsive navigation bar allows for easy access to the user's favorites.
*   **Enhanced Search:** A prominent search section on the homepage allows users to search for movies by title and filter by genre and year.

### **B. Core Features**

*   **Movie Discovery:** Users can discover new and popular movies through a curated list on the homepage.
*   **Advanced Movie Search:** Users can search for specific movies by title and filter the results by genre and release year.
*   **Favorites:** Users can save their favorite movies to a personal list stored locally in the browser.

### **C. Technical Stack**

*   **Frontend:** The application is built with HTML, CSS, and JavaScript, with no external frameworks.
*   **API:** The application uses The Movie Database (TMDb) API to fetch real-time movie data.

## **III. Current Plan**

This section outlines the current development plan. As new features are requested, this plan will be updated to reflect the latest changes.

### **A. Implemented Changes**

*   **Dynamic Movie Data:** The application now fetches popular movies from the TMDb API.
*   **Authentication Removal:** All user authentication features have been removed.
*   **Navigation Bar:** A responsive navigation bar has been added.
*   **Local Favorites:** A "Favorites" list has been implemented using browser local storage.
*   **Cropped Background:** The background slideshow has been cropped to 75% of the viewport height, with a patterned background on the remaining 25%.

### **B. Next Steps**

*   **Redesign Search Area:** Replace the navigation search bar with a more prominent search section on the homepage.
*   **Implement Movie Filters:** Add dropdown filters for genre and year to the new search section.
*   **Update Search Functionality:** Update the JavaScript to handle the new search and filter inputs and display the results from the TMDb API.
