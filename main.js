
const slideshow = document.getElementById('background-slideshow');
const videoModal = document.getElementById('video-modal');
const detailsModal = document.getElementById('details-modal');
const videoPlayer = document.getElementById('movie-clip');
const closeButtons = document.querySelectorAll('.close-button');
const movieResultsGrid = document.querySelector('#movie-results .movie-grid');
const trendingMoviesGrid = document.querySelector('#trending-movies .movie-grid');
const popularMoviesGrid = document.querySelector('#popular-movies .movie-grid');
const recommendedMoviesGrid = document.querySelector('#recommended-movies .movie-grid');
const favoritesGrid = document.getElementById('favorites-grid');
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const genreFilter = document.getElementById('genre-filter');
const yearFilter = document.getElementById('year-filter');
const watchTrailerBtn = document.getElementById('watch-trailer-btn');

const API_KEY = '43c10b5d1e2df0b0c8b5e7147188e000';
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let currentMovieId = null;

async function fetchApi(endpoint, params = {}) {
    const queryParams = new URLSearchParams({ api_key: API_KEY, ...params });
    const url = `${TMDB_BASE_URL}${endpoint}?${queryParams}`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        return data.results || data;
    } catch (error) {
        console.error(`Error fetching from ${endpoint}:`, error);
        return [];
    }
}

async function discoverMovies(query, genreId, year) {
    const params = { sort_by: 'popularity.desc' };
    let endpoint = '/discover/movie';

    if (query) {
        endpoint = '/search/movie';
        params.query = query;
    } else {
        if (genreId) params.with_genres = genreId;
        if (year) params.primary_release_year = year;
    }

    return fetchApi(endpoint, params);
}

async function fetchTrendingMovies() {
    return fetchApi('/trending/movie/week');
}

async function fetchPopularMovies() {
    return fetchApi('/movie/popular');
}

async function fetchRecommendedMovies() {
    return fetchApi('/movie/top_rated');
}

async function fetchMovieTrailer(movieId) {
    try {
        const data = await fetchApi(`/movie/${movieId}/videos`);
        const trailer = data.results.find(video => video.site === 'YouTube' && video.type === 'Trailer');
        return trailer ? `https://www.youtube.com/embed/${trailer.key}` : null;
    } catch (error) {
        console.error(`Error fetching trailer for movie ${movieId}:`, error);
        return null;
    }
}

async function fetchMovieImages(movieId) {
    try {
        const data = await fetchApi(`/movie/${movieId}/images`, { include_image_language: 'en,null' });
        return data.backdrops || [];
    } catch (error) {
        console.error(`Error fetching images for movie ${movieId}:`, error);
        return [];
    }
}

async function fetchGenres() {
    const url = `${TMDB_BASE_URL}/genre/movie/list?api_key=${API_KEY}`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        return data.genres;
    } catch (error) {
        console.error('Error fetching genres:', error);
        return [];
    }
}

function populateGenreFilter(genres) {
    if (!genres) return;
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

function createMovieCard(movie, grid) {
    if (!movie.poster_path) return;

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
            e.stopPropagation();
            toggleFavorite(movie, favoriteIcon);
        } else {
            currentMovieId = movie.id;
            openDetailsModal(movie);
        }
    });
}

async function openDetailsModal(movie) {
    document.getElementById('movie-title-modal').textContent = movie.title;
    document.getElementById('movie-overview-modal').textContent = movie.overview;
    document.getElementById('movie-release-date-modal').textContent = movie.release_date;
    document.getElementById('movie-rating-modal').textContent = movie.vote_average;

    const images = await fetchMovieImages(movie.id);
    displayMovieScenes(images);

    detailsModal.style.display = 'block';
}

function displayMovieScenes(images) {
    const slideshowContainer = document.getElementById('movie-scenes-slideshow');
    slideshowContainer.innerHTML = '';
    if (images && images.length > 0) {
        images.forEach((image, index) => {
            const slide = document.createElement('div');
            slide.className = 'scene-slide';
            if (index === 0) slide.classList.add('active');
            slide.style.backgroundImage = `url(https://image.tmdb.org/t/p/original${image.file_path})`;
            slideshowContainer.appendChild(slide);
        });

        let currentSlide = 0;
        setInterval(() => {
            const slides = slideshowContainer.querySelectorAll('.scene-slide');
            slides[currentSlide].classList.remove('active');
            currentSlide = (currentSlide + 1) % slides.length;
            slides[currentSlide].classList.add('active');
        }, 3000);
    } else {
        slideshowContainer.innerHTML = '<p>No scenes available.</p>';
    }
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

function displayMovies(movies, grid, message = 'No movies found matching your criteria.') {
    grid.innerHTML = '';
    if (movies && movies.length > 0) {
        movies.forEach(movie => createMovieCard(movie, grid));
    } else {
        grid.innerHTML = `<p>${message}</p>`;
    }
}

function displayFavorites() {
    displayMovies(favorites, favoritesGrid, 'You have no favorite movies yet.');
}

async function initializeApp() {
    const genres = await fetchGenres();
    populateGenreFilter(genres);
    populateYearFilter();

    const [trending, popular, recommended] = await Promise.all([
        fetchTrendingMovies(),
        fetchPopularMovies(),
        fetchRecommendedMovies()
    ]);

    displayMovies(trending, trendingMoviesGrid);
    displayMovies(popular, popularMoviesGrid);
    displayMovies(recommended, recommendedMoviesGrid);
    displayFavorites();
}

searchForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    document.getElementById('trending-movies').style.display = 'none';
    document.getElementById('popular-movies').style.display = 'none';
    document.getElementById('recommended-movies').style.display = 'none';
    document.getElementById('movie-results').style.display = 'block';

    const query = searchInput.value.trim();
    const genreId = genreFilter.value;
    const year = yearFilter.value;
    const movies = await discoverMovies(query, genreId, year);
    displayMovies(movies, movieResultsGrid);
});

closeButtons.forEach(button => {
    button.addEventListener('click', () => {
        videoModal.style.display = 'none';
        detailsModal.style.display = 'none';
        videoPlayer.src = '';
    });
});

window.addEventListener('click', (event) => {
    if (event.target == videoModal || event.target == detailsModal) {
        videoModal.style.display = 'none';
        detailsModal.style.display = 'none';
        videoPlayer.src = '';
    }
});

watchTrailerBtn.addEventListener('click', async () => {
    if (currentMovieId) {
        const trailerUrl = await fetchMovieTrailer(currentMovieId);
        if (trailerUrl) {
            videoPlayer.src = trailerUrl;
            detailsModal.style.display = 'none';
            videoModal.style.display = 'block';
        } else {
            alert('Trailer not available for this movie.');
        }
    }
});

initializeApp();
