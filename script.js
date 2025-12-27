// ========================================
// API Configuration & Mock Data Setup
// ========================================

const API_CONFIG = {
    baseURL: 'https://jsonplaceholder.typicode.com',
    timeout: 5000,
    retryAttempts: 3
};

// Analytics tracker
const analytics = {
    destinationsLoaded: 0,
    weatherUpdates: 0,
    activitiesLoaded: 0,
    apiCalls: [],
    responseTimes: []
};

// ========================================
// Utility Functions
// ========================================

/**
 * Simulate network delay for realistic async behavior
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise} - Resolves after delay
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Show toast notification
 * @param {string} message - Message to display
 * @param {number} duration - Display duration in ms
 */
function showToast(message, duration = 3000) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}

/**
 * Show/hide loading spinner
 * @param {string} elementId - ID of loader element
 * @param {boolean} show - Show or hide
 */
function toggleLoader(elementId, show) {
    const loader = document.getElementById(elementId);
    if (loader) {
        if (show) {
            loader.classList.add('active');
        } else {
            loader.classList.remove('active');
        }
    }
}

/**
 * Show error message
 * @param {string} elementId - ID of error element
 * @param {string} message - Error message
 */
function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('active');
        
        setTimeout(() => {
            errorElement.classList.remove('active');
        }, 5000);
    }
}

/**
 * Update analytics display
 */
function updateAnalytics() {
    document.getElementById('totalDestinations').textContent = analytics.destinationsLoaded;
    document.getElementById('weatherUpdates').textContent = analytics.weatherUpdates;
    document.getElementById('totalActivities').textContent = analytics.activitiesLoaded;
    
    // Calculate average response time
    if (analytics.responseTimes.length > 0) {
        const avgTime = Math.round(
            analytics.responseTimes.reduce((a, b) => a + b, 0) / analytics.responseTimes.length
        );
        document.getElementById('apiResponseTime').textContent = `${avgTime}ms`;
    }
}

// ========================================
// Mock API Data Generators
// ========================================

/**
 * Generate mock destinations data
 * @returns {Array} - Array of destination objects
 */
function generateDestinationsData() {
    return [
        {
            id: 1,
            name: 'Paris',
            country: 'France',
            description: 'The City of Light, famous for the Eiffel Tower and romance',
            image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400',
            price: '$1,299',
            rating: 4.8
        },
        {
            id: 2,
            name: 'Tokyo',
            country: 'Japan',
            description: 'Modern metropolis blending tradition with cutting-edge technology',
            image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400',
            price: '$1,599',
            rating: 4.9
        },
        {
            id: 3,
            name: 'Santorini',
            country: 'Greece',
            description: 'Stunning white-washed buildings overlooking azure waters',
            image: 'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=400',
            price: '$999',
            rating: 4.7
        },
        {
            id: 4,
            name: 'New York',
            country: 'USA',
            description: 'The city that never sleeps, iconic skyline and culture',
            image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400',
            price: '$1,199',
            rating: 4.6
        },
        {
            id: 5,
            name: 'Dubai',
            country: 'UAE',
            description: 'Luxury destination with stunning architecture and beaches',
            image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=400',
            price: '$1,799',
            rating: 4.8
        },
        {
            id: 6,
            name: 'Bali',
            country: 'Indonesia',
            description: 'Tropical paradise with temples, beaches, and rice terraces',
            image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400',
            price: '$899',
            rating: 4.9
        }
    ];
}

/**
 * Generate mock weather data
 * @returns {Array} - Array of weather objects
 */
function generateWeatherData() {
    const conditions = [
        { condition: 'Sunny', icon: '☀️', temp: 28 },
        { condition: 'Cloudy', icon: '☁️', temp: 22 },
        { condition: 'Rainy', icon: '🌧️', temp: 18 },
        { condition: 'Partly Cloudy', icon: '⛅', temp: 25 }
    ];
    
    const cities = ['Paris', 'Tokyo', 'Santorini', 'New York', 'Dubai', 'Bali'];
    
    return cities.map((city, index) => ({
        city,
        ...conditions[index % conditions.length]
    }));
}

/**
 * Generate mock activities data
 * @returns {Array} - Array of activity objects
 */
function generateActivitiesData() {
    return [
        {
            id: 1,
            name: 'City Walking Tour',
            description: 'Explore the city on foot with a local guide',
            icon: '🚶',
            duration: '3 hours'
        },
        {
            id: 2,
            name: 'Cooking Class',
            description: 'Learn to prepare authentic local cuisine',
            icon: '👨‍🍳',
            duration: '2.5 hours'
        },
        {
            id: 3,
            name: 'Sunset Cruise',
            description: 'Scenic boat tour during golden hour',
            icon: '🚢',
            duration: '2 hours'
        },
        {
            id: 4,
            name: 'Museum Visit',
            description: 'Guided tour of historical and art museums',
            icon: '🏛️',
            duration: '4 hours'
        },
        {
            id: 5,
            name: 'Adventure Sports',
            description: 'Thrilling outdoor activities and sports',
            icon: '🏄',
            duration: 'Full day'
        },
        {
            id: 6,
            name: 'Wine Tasting',
            description: 'Sample local wines and learn about viticulture',
            icon: '🍷',
            duration: '2 hours'
        }
    ];
}

// ========================================
// API Service Layer with Fetch & Async/Await
// ========================================

/**
 * Generic fetch wrapper with error handling and timing
 * @param {string} url - API endpoint
 * @param {Object} options - Fetch options
 * @returns {Promise} - Resolved with data or rejected with error
 */
async function fetchWithTiming(url, options = {}) {
    const startTime = performance.now();
    
    try {
        const response = await fetch(url, {
            ...options,
            signal: AbortSignal.timeout(API_CONFIG.timeout)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        const endTime = performance.now();
        const responseTime = Math.round(endTime - startTime);
        
        // Track response time
        analytics.responseTimes.push(responseTime);
        
        return { data, responseTime };
    } catch (error) {
        const endTime = performance.now();
        const responseTime = Math.round(endTime - startTime);
        
        console.error('Fetch error:', error);
        throw new Error(`Failed to fetch: ${error.message}`);
    }
}

/**
 * Fetch destinations using async/await
 * @returns {Promise<Array>} - Array of destinations
 */
async function fetchDestinations() {
    console.log('📍 Fetching destinations...');
    
    try {
        // Simulate API call to JSONPlaceholder (using posts as mock data)
        const { data, responseTime } = await fetchWithTiming(
            `${API_CONFIG.baseURL}/posts?_limit=6`
        );
        
        // Add delay to simulate network latency
        await delay(500);
        
        console.log(`✅ Destinations fetched in ${responseTime}ms`);
        
        // Return mock data instead of API data for realistic travel info
        return generateDestinationsData();
    } catch (error) {
        console.error('❌ Error fetching destinations:', error);
        throw error;
    }
}

/**
 * Fetch weather data using async/await
 * @returns {Promise<Array>} - Array of weather data
 */
async function fetchWeather() {
    console.log('🌤️ Fetching weather data...');
    
    try {
        // Simulate API call
        const { data, responseTime } = await fetchWithTiming(
            `${API_CONFIG.baseURL}/users?_limit=6`
        );
        
        await delay(600);
        
        console.log(`✅ Weather data fetched in ${responseTime}ms`);
        
        return generateWeatherData();
    } catch (error) {
        console.error('❌ Error fetching weather:', error);
        throw error;
    }
}

/**
 * Fetch activities using async/await
 * @returns {Promise<Array>} - Array of activities
 */
async function fetchActivities() {
    console.log('🎯 Fetching activities...');
    
    try {
        const { data, responseTime } = await fetchWithTiming(
            `${API_CONFIG.baseURL}/todos?_limit=6`
        );
        
        await delay(400);
        
        console.log(`✅ Activities fetched in ${responseTime}ms`);
        
        return generateActivitiesData();
    } catch (error) {
        console.error('❌ Error fetching activities:', error);
        throw error;
    }
}

// ========================================
// Promise Chaining & Sequential API Calls
// ========================================

/**
 * Chain multiple API calls using Promises
 * Demonstrates promise chaining pattern
 */
function loadAllDataWithPromiseChain() {
    console.log('🔗 Starting promise chain for all data...');
    
    showToast('Loading destinations...', 2000);
    toggleLoader('destinationsLoader', true);
    
    // Promise chain: destinations -> weather -> activities
    fetchDestinations()
        .then(destinations => {
            console.log('✅ Step 1: Destinations loaded');
            renderDestinations(destinations);
            analytics.destinationsLoaded = destinations.length;
            updateAnalytics();
            toggleLoader('destinationsLoader', false);
            
            showToast('Loading weather data...', 2000);
            toggleLoader('weatherLoader', true);
            
            // Return next promise in chain
            return fetchWeather();
        })
        .then(weather => {
            console.log('✅ Step 2: Weather loaded');
            renderWeather(weather);
            analytics.weatherUpdates = weather.length;
            updateAnalytics();
            toggleLoader('weatherLoader', false);
            
            showToast('Loading activities...', 2000);
            toggleLoader('activitiesLoader', true);
            
            // Return final promise in chain
            return fetchActivities();
        })
        .then(activities => {
            console.log('✅ Step 3: Activities loaded');
            renderActivities(activities);
            analytics.activitiesLoaded = activities.length;
            updateAnalytics();
            toggleLoader('activitiesLoader', false);
            
            showToast('✅ All content loaded successfully!', 3000);
            console.log('🎉 Promise chain completed successfully');
        })
        .catch(error => {
            console.error('❌ Promise chain error:', error);
            showError('destinationsError', `Error: ${error.message}`);
            showToast('❌ Failed to load content', 3000);
            
            // Hide all loaders on error
            toggleLoader('destinationsLoader', false);
            toggleLoader('weatherLoader', false);
            toggleLoader('activitiesLoader', false);
        })
        .finally(() => {
            console.log('🏁 Promise chain finished');
        });
}

// ========================================
// Parallel API Calls with Promise.all
// ========================================

/**
 * Load all data in parallel using Promise.all
 * Demonstrates parallel async operations
 */
async function loadAllDataInParallel() {
    console.log('⚡ Loading all data in parallel...');
    
    showToast('Loading all content...', 2000);
    
    // Show all loaders
    toggleLoader('destinationsLoader', true);
    toggleLoader('weatherLoader', true);
    toggleLoader('activitiesLoader', true);
    
    try {
        // Execute all API calls in parallel
        const [destinations, weather, activities] = await Promise.all([
            fetchDestinations(),
            fetchWeather(),
            fetchActivities()
        ]);
        
        console.log('✅ All data loaded in parallel');
        
        // Render all content
        renderDestinations(destinations);
        renderWeather(weather);
        renderActivities(activities);
        
        // Update analytics
        analytics.destinationsLoaded = destinations.length;
        analytics.weatherUpdates = weather.length;
        analytics.activitiesLoaded = activities.length;
        updateAnalytics();
        
        // Hide all loaders
        toggleLoader('destinationsLoader', false);
        toggleLoader('weatherLoader', false);
        toggleLoader('activitiesLoader', false);
        
        showToast('✅ All content loaded successfully!', 3000);
        
    } catch (error) {
        console.error('❌ Parallel loading error:', error);
        showError('destinationsError', `Error: ${error.message}`);
        showToast('❌ Failed to load content', 3000);
        
        // Hide all loaders on error
        toggleLoader('destinationsLoader', false);
        toggleLoader('weatherLoader', false);
        toggleLoader('activitiesLoader', false);
    }
}

// ========================================
// Promise.race - Load Fastest Data First
// ========================================

/**
 * Demonstrate Promise.race by showing which API responds first
 */
async function demonstratePromiseRace() {
    console.log('🏁 Starting Promise.race demonstration...');
    
    const apis = [
        { name: 'Destinations', promise: fetchDestinations() },
        { name: 'Weather', promise: fetchWeather() },
        { name: 'Activities', promise: fetchActivities() }
    ];
    
    try {
        const fastestAPI = await Promise.race(
            apis.map(async (api, index) => {
                const result = await api.promise;
                return { name: api.name, data: result, index };
            })
        );
        
        console.log(`🏆 Fastest API: ${fastestAPI.name}`);
        showToast(`${fastestAPI.name} loaded first!`, 2000);
        
    } catch (error) {
        console.error('Race error:', error);
    }
}

// ========================================
// DOM Manipulation & Rendering Functions
// ========================================

/**
 * Render destinations to DOM
 * @param {Array} destinations - Array of destination objects
 */
function renderDestinations(destinations) {
    const grid = document.getElementById('destinationsGrid');
    grid.innerHTML = '';
    
    destinations.forEach((dest, index) => {
        const card = document.createElement('div');
        card.className = 'destination-card';
        card.style.animationDelay = `${index * 0.1}s`;
        
        card.innerHTML = `
            <img src="${dest.image}" alt="${dest.name}" class="destination-image" 
                 onerror="this.src='https://via.placeholder.com/400x300?text=${dest.name}'">
            <div class="destination-info">
                <h3 class="destination-name">${dest.name}</h3>
                <p class="destination-country">📍 ${dest.country}</p>
                <p class="destination-description">${dest.description}</p>
                <div class="destination-price">
                    <span class="price">${dest.price}</span>
                    <span class="rating">⭐ ${dest.rating}</span>
                </div>
            </div>
        `;
        
        // Add click event for interaction
        card.addEventListener('click', () => {
            showToast(`Selected: ${dest.name}, ${dest.country}`, 2000);
        });
        
        grid.appendChild(card);
    });
    
    console.log(`✅ Rendered ${destinations.length} destinations`);
}

/**
 * Render weather data to DOM
 * @param {Array} weatherData - Array of weather objects
 */
function renderWeather(weatherData) {
    const grid = document.getElementById('weatherGrid');
    grid.innerHTML = '';
    
    weatherData.forEach((weather, index) => {
        const card = document.createElement('div');
        card.className = 'weather-card';
        card.style.animationDelay = `${index * 0.1}s`;
        
        card.innerHTML = `
            <div class="weather-icon">${weather.icon}</div>
            <div class="weather-temp">${weather.temp}°C</div>
            <div class="weather-city">${weather.city}</div>
            <div class="weather-condition">${weather.condition}</div>
        `;
        
        grid.appendChild(card);
    });
    
    console.log(`✅ Rendered ${weatherData.length} weather cards`);
}

/**
 * Render activities to DOM
 * @param {Array} activities - Array of activity objects
 */
function renderActivities(activities) {
    const container = document.getElementById('activitiesContainer');
    container.innerHTML = '';
    
    activities.forEach((activity, index) => {
        const item = document.createElement('div');
        item.className = 'activity-item';
        item.style.animationDelay = `${index * 0.1}s`;
        
        item.innerHTML = `
            <div class="activity-icon">${activity.icon}</div>
            <div class="activity-details">
                <h4 class="activity-name">${activity.name}</h4>
                <p class="activity-description">${activity.description}</p>
                <span class="activity-duration">⏱️ ${activity.duration}</span>
            </div>
        `;
        
        // Add hover effect
        item.addEventListener('mouseenter', () => {
            item.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
            item.style.color = 'white';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.background = '';
            item.style.color = '';
        });
        
        container.appendChild(item);
    });
    
    console.log(`✅ Rendered ${activities.length} activities`);
}

// ========================================
// Event Listeners & Initialization
// ========================================

/**
 * Initialize the application
 */
function initializeApp() {
    console.log('🚀 Initializing TravelExplorer App...');
    
    // Load button event listener
    const loadBtn = document.getElementById('loadContentBtn');
    loadBtn.addEventListener('click', () => {
        // Use parallel loading for better performance
        loadAllDataInParallel();
    });
    
    // Navigation smooth scroll
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({ behavior: 'smooth' });
                
                // Update active nav link
                document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            }
        });
    });
    
    // Auto-load content on page load
    setTimeout(() => {
        showToast('Welcome to TravelExplorer! 🌍', 2000);
        
        // Automatically load all data after 1 second
        setTimeout(() => {
            loadAllDataInParallel();
        }, 1000);
    }, 500);
    
    console.log('✅ App initialized successfully');
}

// ========================================
// Advanced Async Patterns
// ========================================

/**
 * Retry mechanism for failed API calls
 * @param {Function} asyncFn - Async function to retry
 * @param {number} maxRetries - Maximum retry attempts
 * @returns {Promise} - Resolved or rejected after retries
 */
async function retryAsync(asyncFn, maxRetries = 3) {
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`Attempt ${attempt}/${maxRetries}`);
            return await asyncFn();
        } catch (error) {
            lastError = error;
            if (attempt < maxRetries) {
                const delayTime = Math.pow(2, attempt) * 1000; // Exponential backoff
                console.log(`Retrying in ${delayTime}ms...`);
                await delay(delayTime);
            }
        }
    }
    
    throw lastError;
}

/**
 * Async iterator pattern example
 */
async function* dataGenerator() {
    yield await fetchDestinations();
    yield await fetchWeather();
    yield await fetchActivities();
}

/**
 * Load data using async iterator
 */
async function loadDataWithIterator() {
    for await (const data of dataGenerator()) {
        console.log('Data chunk received:', data);
    }
}

// ========================================
// Start the Application
// ========================================

// Wait for DOM to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

// Export functions for potential module use
window.TravelExplorer = {
    fetchDestinations,
    fetchWeather,
    fetchActivities,
    loadAllDataInParallel,
    loadAllDataWithPromiseChain,
    retryAsync
};

console.log('📦 TravelExplorer module loaded');
