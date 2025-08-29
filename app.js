// API key for OpenWeatherMap (you'll need to sign up for a free API key at https://openweathermap.org/)
const apiKey = 'd6726cb0e727c07b39f39e07260e4fcd'; // Replace with your actual API key

// DOM Elements
const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-input');
const cityName = document.getElementById('city-name');
const temperature = document.getElementById('temperature');
const weatherDescription = document.getElementById('weather-description');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('wind-speed');

// Event Listeners
searchBtn.addEventListener('click', searchWeather);
cityInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
        searchWeather();
    }
});

// Default city on load
document.addEventListener('DOMContentLoaded', () => {
    getWeatherByLocation();
});

// Get weather by city name
async function searchWeather() {
    const city = cityInput.value.trim();
    if (!city) return;

    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`);
        
        if (!response.ok) {
            throw new Error('City not found');
        }
        
        const data = await response.json();
        updateWeatherUI(data);
    } catch (error) {
        alert('City not found. Please try again.');
        console.error('Error fetching weather data:', error);
    }
}

// Get weather by geolocation
function getWeatherByLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${apiKey}`);
                    const data = await response.json();
                    updateWeatherUI(data);
                } catch (error) {
                    console.error('Error getting location weather:', error);
                    // Default to a city if geolocation fails
                    getDefaultWeather();
                }
            },
            (error) => {
                console.error('Geolocation error:', error);
                getDefaultWeather();
            }
        );
    } else {
        getDefaultWeather();
    }
}

// Get weather for a default city (New York)
async function getDefaultWeather() {
    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=New York&units=metric&appid=${apiKey}`);
        const data = await response.json();
        updateWeatherUI(data);
    } catch (error) {
        console.error('Error getting default weather:', error);
    }
}

// Update the UI with weather data
function updateWeatherUI(data) {
    cityName.textContent = `${data.name}, ${data.sys.country}`;
    temperature.textContent = `${Math.round(data.main.temp)}°C`;
    weatherDescription.textContent = data.weather[0].description;
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`; // Convert m/s to km/h
    
    // Update background based on temperature
    updateBackground(data);
}

// Update background based on temperature
function updateBackground(weatherData) {
    const body = document.body;
    const temp = weatherData.main.temp;
    let gradient = '';
    
    // Temperature-based gradients (in Celsius)
    if (temp <= 0) {
        // Freezing - Icy blue
        gradient = 'linear-gradient(135deg, #83a4d4, #b6fbff)';
    } else if (temp > 0 && temp <= 10) {
        // Cold - Cool blue
        gradient = 'linear-gradient(135deg, #1e3c72, #2a5298)';
    } else if (temp > 10 && temp <= 20) {
        // Cool - Blue to teal
        gradient = 'linear-gradient(135deg, #2193b0, #6dd5ed)';
    } else if (temp > 20 && temp <= 30) {
        // Pleasant - Green to blue
        gradient = 'linear-gradient(135deg, #00b09b, #96c93d)';
    } else if (temp > 30 && temp <= 35) {
        // Warm - Orange to yellow
        gradient = 'linear-gradient(135deg, #f46b45, #eea849)';
    } else {
        // Hot - Red to orange
        gradient = 'linear-gradient(135deg, #ff4b1f, #ff9068)';
    }
    
    // Adjust for night time (18:00 - 06:00)
    const now = new Date();
    const hours = now.getHours();
    if (hours < 6 || hours >= 18) {
        // Darken the gradient for night time
        gradient = gradient.replace('135deg', '135deg, #000428,');
    }
    
    body.style.background = gradient;
}
