
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");

const errorMessage = document.getElementById("error-message");
const loading = document.getElementById("loading");

const dashboard = document.getElementById("weather-dashboard");
const welcomeMessage = document.getElementById("welcome-message");

const recentSearches = document.getElementById("recent-searches");
const forecastContainer = document.getElementById("forecast-container");

// Current weather elements
const cityName = document.getElementById("city-name");
const countryName = document.getElementById("country-name");
const temperature = document.getElementById("temperature");
const feelsLike = document.getElementById("feels-like");
const weatherIcon = document.getElementById("weather-icon");
const weatherDescription = document.getElementById("weather-description");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("wind-speed");
const precipitation = document.getElementById("precipitation");

// Recent searches from LocalStorage
let searchHistory = JSON.parse(
    localStorage.getItem("weatherHistory") || "[]"
);

// Weather code descriptions
function getWeatherInfo(code) {

    const weatherCodes = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Fog", "🌫️"],
        48: ["Rime Fog", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Moderate Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Slight Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Slight Snow", "🌨️"],
        73: ["Moderate Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Moderate Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm", "⛈️"]
    };

    return weatherCodes[code] || ["Unknown Weather", "🌤️"];
}


searchForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        showError("Please enter a city name.");
        return;
    }

    await getWeather(city);

});


// Get weather data
async function getWeather(city) {

    try {

        showLoading(true);
        showError("");

        searchButton.disabled = true;

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to search for this city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Try another city.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const weatherData = await weatherResponse.json();

        displayWeather(location, weatherData);

        saveSearch(location.name);

        dashboard.classList.remove("hidden");
        welcomeMessage.classList.add("hidden");

    } catch (error) {

        showError(error.message);

    } finally {

        showLoading(false);
        searchButton.disabled = false;

    }

}


function displayWeather(location, data) {

    const current = data.current;

    const weather = getWeatherInfo(current.weather_code);

    cityName.textContent = location.name;
    countryName.textContent =
        [location.admin1, location.country]
            .filter(Boolean)
            .join(", ");

    temperature.textContent =
        Math.round(current.temperature_2m);

    feelsLike.textContent =
        Math.round(current.apparent_temperature);

    weatherIcon.textContent = weather[1];

    weatherDescription.textContent = weather[0];

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;

    precipitation.textContent =
        `${current.precipitation} mm`;

    displayForecast(data.daily);

}


function displayForecast(daily) {

    forecastContainer.innerHTML = "";

    daily.time.forEach((date, index) => {

        const weather = getWeatherInfo(
            daily.weather_code[index]
        );

        const forecastCard = document.createElement("div");

        forecastCard.className = "forecast-card";

        const day = new Date(date + "T12:00:00");

        const dayName = day.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const dateText = day.toLocaleDateString("en-US", {
            day: "numeric",
            month: "short"
        });

        const dayElement = document.createElement("p");
        dayElement.className = "font-semibold text-slate-700";
        dayElement.textContent = dayName;

        const dateElement = document.createElement("p");
        dateElement.className = "text-xs text-slate-400 mt-1";
        dateElement.textContent = dateText;

        const iconElement = document.createElement("div");
        iconElement.className = "forecast-icon";
        iconElement.textContent = weather[1];

        const conditionElement = document.createElement("p");
        conditionElement.className = "text-xs text-slate-500";
        conditionElement.textContent = weather[0];

        const tempElement = document.createElement("p");
        tempElement.className = "font-bold text-slate-800 mt-3";

        tempElement.textContent =
            `${Math.round(daily.temperature_2m_max[index])}° / ${Math.round(daily.temperature_2m_min[index])}°`;

        forecastCard.append(
            dayElement,
            dateElement,
            iconElement,
            conditionElement,
            tempElement
        );

        forecastContainer.appendChild(forecastCard);

    });

}


function saveSearch(city) {

    searchHistory = [
        city,
        ...searchHistory.filter(
            item => item.toLowerCase() !== city.toLowerCase()
        )
    ].slice(0, 5);

    localStorage.setItem(
        "weatherHistory",
        JSON.stringify(searchHistory)
    );

    renderHistory();

}


function renderHistory() {

    recentSearches.innerHTML = "";

    searchHistory.forEach(city => {

        const button = document.createElement("button");

        button.textContent = city;
        button.className = "history-btn";

        button.addEventListener("click", function() {

            cityInput.value = city;

            getWeather(city);

        });

        recentSearches.appendChild(button);

    });

}


function showLoading(isLoading) {

    loading.classList.toggle("hidden", !isLoading);

}


function showError(message) {

    errorMessage.textContent = message;

}


renderHistory();
