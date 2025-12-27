//  =====   LINKING BUTTONS/INPUTS =====
const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-input');
const locationBtn = document.getElementById('location-btn');

const apiBase = "getWeather.php";

//  =====   EVENT LISTENERS =====

//  -----   Manual Search by City, State, or ZIP Code  -----
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city) getWeatherByCity(city);
});

//  -----   Search By Pressing Enter    -----
cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        event.preventDefault();
        const city = cityInput.value.trim();
        if(city) getWeatherByCity(city);
    }
});

//  -----   Auto-detect User's Location -----
locationBtn.addEventListener("click", () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const { latitude, longitude } = position.coords;
                getWeatherByCoords(latitude, longitude);
            },
            error => {
                alert("Unable to acess location. Please allow permissions or search manually.");
                console.error(error);
            }
        );
    } else {
        alert("Geolocation is not supported by browser.");
    }
});


//  =====   GET WEATHER BY CITY, STATE, ZIP CODE  =====
async function getWeatherByCity(query) {
    const url = `${apiBase}?city=${encodeURIComponent(query)}`;
    const data = await fetchAndDisplay(url);

    if (data?.forecast) {
        display5DayForecast(data.forecast);
    }
}

//  =====   GET WEATHER BY GEOLOCATION  =====
async function getWeatherByCoords(lat, lon) {
    const url = `${apiBase}?lat=${lat}&lon=${lon}`;
    const data = await fetchAndDisplay(url);

    if (data?.forecast) {
        display5DayForecast(data.forecast);
    }
} 

//  =====   SHARED FETCH + DISPLAY FUNCTION =====
async function fetchAndDisplay(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Location not found. Please try again.");
        const data = await response.json();

        if (data.error) {
            alert(data.message);
            return null;
        }

        displayWeather(data);
        return data;
    // --- Return Fetched Data So Coordinates Are Available
    } catch (error) {
        alert(error.message);
        console.error(error);
        return null;
    }
}

//  =====   DISPLAY RESULTS IN THE UI   =====
function displayWeather(data) {
    const resultSection = document.getElementById("weather-result");
    resultSection.classList.remove("hidden");

    document.getElementById("city-name").textContent = data.city;
    document.getElementById("temperature").textContent = `${data.temp}°F`;
    document.getElementById("description").textContent = data.description;
    document.getElementById("weather-icon").src = `https://openweathermap.org/img/wn/${data.icon}@2x.png`;
}

//  =====   DISPLAY 5-DAY FORECAST  =====
function display5DayForecast(forecastData) {
    const container = document.getElementById("forecast");
    const wrapper = document.getElementById("forecast-wrapper");

    // Clear previous forecast
    container.innerHTML = "";

    forecastData.forEach(day => {
        const date = new Date(day.dt * 1000).toLocaleDateString("en-US", { 
            weekday: "short",
            month: "short",
            day: "numeric" 
        });

        const temp = Math.round(day.main.temp);
        const icon = day.weather[0].icon;
        const description = day.weather[0].description;

        const html = `
            <div class="forecast-day">
                <p>${date}</p>
                <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="${description}">
                <p>${temp}°F</p>
                <p>${description}</p>
            </div>
        `;
        container.insertAdjacentHTML("beforeend", html);
    });

    // Reveal Forecast section
    wrapper.classList.remove("hidden");
}
