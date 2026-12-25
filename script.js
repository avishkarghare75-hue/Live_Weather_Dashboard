const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const weatherResult = document.getElementById("weatherResult");
const forecastSection = document.getElementById("forecastSection");

const weatherCodes = {
  0: ["Clear Sky", "01d"],
  1: ["Mainly Clear", "02d"],
  2: ["Partly Cloudy", "03d"],
  3: ["Overcast", "04d"],
  45: ["Foggy", "50d"],
  48: ["Foggy", "50d"],
  51: ["Light Drizzle", "09d"],
  53: ["Drizzle", "09d"],
  55: ["Heavy Drizzle", "09d"],
  61: ["Light Rain", "10d"],
  63: ["Rain", "10d"],
  65: ["Heavy Rain", "10d"],
  71: ["Light Snow", "13d"],
  73: ["Snow", "13d"],
  75: ["Heavy Snow", "13d"],
  80: ["Rain Showers", "09d"],
  81: ["Rain Showers", "09d"],
  82: ["Heavy Showers", "09d"],
  95: ["Thunderstorm", "11d"],
  96: ["Thunderstorm", "11d"],
  99: ["Thunderstorm", "11d"]
};

function getWeather(code) {
  return weatherCodes[code] || ["Unknown Weather", "03d"];
}

function getDay(dateString) {
  return new Date(dateString + "T12:00:00")
    .toLocaleDateString("en-US", {
      weekday: "long"
    });
}

async function getWeatherData() {
  const city = cityInput.value.trim();

  if (!city) {
    message.textContent = "Please enter a city name.";
    return;
  }

  message.textContent = "Loading weather data...";
  weatherResult.classList.add("hidden");
  forecastSection.classList.add("hidden");
  searchBtn.disabled = true;

  try {
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );

    if (!geoResponse.ok) {
      throw new Error("Unable to find location.");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found. Please enter a valid city.");
    }

    const location = geoData.results[0];

    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`
    );

    if (!weatherResponse.ok) {
      throw new Error("Unable to fetch weather data.");
    }

    const data = await weatherResponse.json();

    displayCurrentWeather(location, data);
    displayForecast(data);

    message.textContent = "";

  } catch (error) {
    message.textContent = error.message;

  } finally {
    searchBtn.disabled = false;
  }
}

function displayCurrentWeather(location, data) {
  const current = data.current;
  const weather = getWeather(current.weather_code);

  document.getElementById("cityName").textContent =
    location.name + ", " + (location.country || "");

  document.getElementById("temperature").textContent =
    Math.round(current.temperature_2m) + "°C";

  document.getElementById("weatherIcon").src =
    `https://openweathermap.org/img/wn/${weather[1]}@2x.png`;

  document.getElementById("description").textContent =
    weather[0];

  document.getElementById("feelsLike").textContent =
    Math.round(current.apparent_temperature) + "°C";

  document.getElementById("humidity").textContent =
    current.relative_humidity_2m + "%";

  document.getElementById("wind").textContent =
    current.wind_speed_10m + " km/h";

  weatherResult.classList.remove("hidden");
}

function displayForecast(data) {
  const forecast = document.getElementById("forecast");

  forecast.innerHTML = "";

  const daily = data.daily;

  daily.time.forEach((date, index) => {
    const weather = getWeather(daily.weather_code[index]);

    const card = document.createElement("div");
    card.className = "forecast-card";

    const day = document.createElement("h3");
    day.textContent = getDay(date);

    const icon = document.createElement("img");
    icon.src =
      `https://openweathermap.org/img/wn/${weather[1]}@2x.png`;
    icon.alt = weather[0];

    const condition = document.createElement("p");
    condition.textContent = weather[0];

    const temperature = document.createElement("strong");
    temperature.textContent =
      Math.round(daily.temperature_2m_max[index]) + "° / " +
      Math.round(daily.temperature_2m_min[index]) + "°";

    card.append(day, icon, condition, temperature);

    forecast.appendChild(card);
  });

  forecastSection.classList.remove("hidden");
}

searchBtn.addEventListener("click", getWeatherData);

cityInput.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    getWeatherData();
  }
});