const slideshow = document.getElementById('background-slideshow');
const modal = document.getElementById('video-modal');
const videoPlayer = document.getElementById('movie-clip');
const closeButton = document.querySelector('.close-button');
const movieResultsGrid = document.querySelector('#movie-results .movie-grid');
const favoritesGrid = document.getElementById('favorites-grid');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const genreFilter = document.getElementById('genre-filter');
const yearFilter = document.getElementById('year-filter');

const API_KEY = '43c10b5d1e2df0b0c8b5e7147188e000';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

async function discoverMovies(query, genreId, year) {
    try {
        let url;
        if (query) {
            url = `${TMDB_BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`;
        } else {
            url = `${TMDB_BASE_URL}/discover/movie?api_key=${API_KEY}&sort_by=popularity.desc`;
            if (genreId) {
                url += `&with_genres=${genreId}`;
            }
            if (year) {
                url += `&primary_release_year=${year}`;
            }
        }
        const response = await fetch(url);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error('Error fetching movies:', error);
        return [];
    }
}

async function fetchMovieTrailer(movieId) {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}`);
        const data = await response.json();
        const trailer = data.results.find(video => video.site === 'YouTube' && video.type === 'Trailer');
        return trailer ? `https://www.youtube.com/embed/${trailer.key}` : null;
    } catch (error) {
        console.error(`Error fetching trailer for movie ${movieId}:`, error);
        return null;
    }
}

async function fetchGenres() {
    try {
        const response = await fetch(`${TMDB_BASE_URL}/genre/movie/list?api_key=${API_KEY}`);
        const data = await response.json();
        return data.genres;
    } catch (error) {
        console.error('Error fetching genres:', error);
        return [];
    }
}

function populateGenreFilter(genres) {
    genres.forEach(genre => {
        const option = document.createElement('option');
        option.value = genre.id;
        option.textContent = genre.name;
        genreFilter.appendChild(option);
    });
}

function populateYearFilter() {
    const currentYear = new Date().getFullYear();
    for (let year = currentYear; year >= 1900; year--) {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
    }
}

function createSlide(movie) {
    const slide = document.createElement('div');
    slide.className = 'slide';
    slide.style.backgroundImage = `url(https://image.tmdb.org/t/p/original${movie.poster_path})`;
    slideshow.appendChild(slide);
    return slide;
}

function createMovieCard(movie, grid) {
    if (!movie.poster_path) return; // Don't create card if there is no poster

    const movieCard = document.createElement('div');
    movieCard.className = 'movie-card';
    movieCard.style.backgroundImage = `url(https://image.tmdb.org/t/p/w500${movie.poster_path})`;

    const favoriteIcon = document.createElement('i');
    favoriteIcon.className = 'fas fa-heart favorite-icon';
    if (favorites.some(fav => fav.id === movie.id)) {
        favoriteIcon.classList.add('favorited');
    }

    movieCard.appendChild(favoriteIcon);
    grid.appendChild(movieCard);

    movieCard.addEventListener('click', async (e) => {
        if (e.target.classList.contains('favorite-icon')) {
            e.stopPropagation(); // Prevent modal from opening when clicking the icon
            toggleFavorite(movie, favoriteIcon);
        } else {
            const trailerUrl = await fetchMovieTrailer(movie.id);
            if (trailerUrl) {
                videoPlayer.src = trailerUrl;
                modal.style.display = 'block';
            } else {
                alert('Trailer not available for this movie.');
            }
        }
    });
}

function toggleFavorite(movie, icon) {
    const index = favorites.findIndex(fav => fav.id === movie.id);
    if (index > -1) {
        favorites.splice(index, 1);
        icon.classList.remove('favorited');
    } else {
        favorites.push(movie);
        icon.classList.add('favorited');
    }
    localStorage.setItem('favorites', JSON.stringify(favorites));
    displayFavorites();
}

function displayMovies(movies) {
    movieResultsGrid.innerHTML = '';
    if (movies.length > 0) {
        movies.forEach(movie => createMovieCard(movie, movieResultsGrid));
    } else {
        movieResultsGrid.innerHTML = '<p>No movies found matching your criteria.</p>';
    }
}

function displayFavorites() {
    favoritesGrid.innerHTML = '';
    if (favorites.length > 0) {
        favorites.forEach(movie => createMovieCard(movie, favoritesGrid));
    } else {
        favoritesGrid.innerHTML = '<p>You have no favorite movies yet.</p>';
    }
}

async function initializeApp() {
    const genres = await fetchGenres();
    populateGenreFilter(genres);
    populateYearFilter();

    const initialMovies = await discoverMovies();
    displayMovies(initialMovies);
    displayFavorites();

    // Initialize slideshow only on first load
    const slideshowMovies = initialMovies.slice(0, 5);
    slideshow.innerHTML = ''; // Clear existing slides
    const slides = slideshowMovies.map(createSlide);
    let currentMovieIndex = 0;
    if (slides.length > 0) {
        slides[0].classList.add('active');
        setInterval(() => {
            slides[currentMovieIndex].classList.remove('active');
            currentMovieIndex = (currentMovieIndex + 1) % slides.length;
            slides[currentMovieIndex].classList.add('active');
        }, 4000);
    }
}

searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    const genreId = genreFilter.value;
    const year = yearFilter.value;
    const movies = await discoverMovies(query, genreId, year);
    displayMovies(movies);
});

closeButton.addEventListener('click', () => {
    modal.style.display = 'none';
    videoPlayer.src = ''; // Stop video playback
});

window.addEventListener('click', (event) => {
    if (event.target == modal) {
        modal.style.display = 'none';
        videoPlayer.src = ''; // Stop video playback
    }
});

initializeApp();
