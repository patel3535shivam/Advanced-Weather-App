// ============================================
// ELEMENTS
// ============================================

const cityInput =
    document.getElementById("cityInput");

const searchBtn =
    document.getElementById("searchBtn");

const locationBtn =
    document.getElementById("locationBtn");

const loading =
    document.getElementById("loading");

const errorBox =
    document.getElementById("error");

const themeBtn =
    document.getElementById("themeBtn");


// ============================================
// SEARCH CITY
// ============================================

searchBtn.addEventListener("click", () => {

    const city =
        cityInput.value.trim();

    if (city === "") {

        showError(
            "Please enter a city name."
        );

        return;
    }

    getWeatherByCity(city);

});


// ============================================
// ENTER KEY SEARCH
// ============================================

cityInput.addEventListener(
    "keydown",
    (event) => {

        if (event.key === "Enter") {

            searchBtn.click();

        }

    }
);


// ============================================
// CITY SEARCH
// ============================================

async function getWeatherByCity(city) {

    try {

        showLoading();

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const response =
            await fetch(geoURL);

        if (!response.ok) {

            throw new Error(
                "Location service unavailable."
            );

        }

        const data =
            await response.json();

        if (
            !data.results ||
            data.results.length === 0
        ) {

            throw new Error(
                "City not found. Please enter a valid city."
            );

        }

        const location =
            data.results[0];

        const latitude =
            location.latitude;

        const longitude =
            location.longitude;

        const cityName =
            location.name;

        const country =
            location.country;

        const displayName =
            `${cityName}, ${country}`;

        await getWeather(
            latitude,
            longitude,
            displayName
        );

    }

    catch (error) {

        hideLoading();

        showError(
            error.message
        );

    }

}


// ============================================
// CURRENT LOCATION
// ============================================

locationBtn.addEventListener(
    "click",
    () => {

        if (!navigator.geolocation) {

            showError(
                "Geolocation is not supported by your browser."
            );

            return;
        }

        showLoading();

        navigator.geolocation.getCurrentPosition(

            async (position) => {

                const latitude =
                    position.coords.latitude;

                const longitude =
                    position.coords.longitude;

                try {

                    let locationName =
                        "Your Current Location";

                    /*
                       Reverse geocoding
                    */

                    try {

                        const reverseURL =
                            `https://geocoding-api.open-meteo.com/v1/search?latitude=${latitude}&longitude=${longitude}&language=en&format=json`;

                        /*
                          If reverse endpoint is unavailable,
                          the default name is used.
                        */

                        const reverseResponse =
                            await fetch(
                                reverseURL
                            );

                        if (
                            reverseResponse.ok
                        ) {

                            const reverseData =
                                await reverseResponse.json();

                            if (
                                reverseData.results &&
                                reverseData.results.length > 0
                            ) {

                                const location =
                                    reverseData.results[0];

                                locationName =
                                    `${location.name}, ${location.country}`;

                            }

                        }

                    }

                    catch (error) {

                        console.log(
                            "Location name unavailable."
                        );

                    }

                    await getWeather(
                        latitude,
                        longitude,
                        locationName
                    );

                }

                catch (error) {

                    hideLoading();

                    showError(
                        error.message
                    );

                }

            },

            () => {

                hideLoading();

                showError(
                    "Unable to access your location. Please allow location permission."
                );

            }

        );

    }
);


// ============================================
// WEATHER API
// ============================================

async function getWeather(
    latitude,
    longitude,
    locationName
) {

    try {

        showLoading();

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?` +
            `latitude=${latitude}` +
            `&longitude=${longitude}` +
            `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day` +
            `&hourly=temperature_2m,precipitation_probability,weather_code` +
            `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max` +
            `&timezone=auto`;


        const airURL =
            `https://air-quality-api.open-meteo.com/v1/air-quality?` +
            `latitude=${latitude}` +
            `&longitude=${longitude}` +
            `&current=us_aqi,pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,ozone` +
            `&timezone=auto`;


        const [
            weatherResponse,
            airResponse
        ] = await Promise.all([

            fetch(weatherURL),

            fetch(airURL)

        ]);


        if (!weatherResponse.ok) {

            throw new Error(
                "Weather service unavailable."
            );

        }


        if (!airResponse.ok) {

            throw new Error(
                "Air quality service unavailable."
            );

        }


        const weatherData =
            await weatherResponse.json();

        const airData =
            await airResponse.json();


        displayCurrentWeather(
            weatherData,
            locationName
        );


        displayHourlyForecast(
            weatherData
        );


        displayDailyForecast(
            weatherData
        );


        displayAirQuality(
            airData
        );


        createWeatherAlerts(
            weatherData,
            airData
        );


        createWeatherTips(
            weatherData,
            airData
        );


        updateWeatherBackground(
            weatherData.current
        );


        hideLoading();

    }

    catch (error) {

        hideLoading();

        showError(
            error.message ||
            "Something went wrong."
        );

    }

}


// ============================================
// CURRENT WEATHER
// ============================================

function displayCurrentWeather(
    data,
    locationName
) {

    const current =
        data.current;

    const daily =
        data.daily;


    document.getElementById(
        "cityName"
    ).textContent =
        locationName;


    document.getElementById(
        "date"
    ).textContent =
        new Date().toLocaleDateString(
            "en-IN",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );


    document.getElementById(
        "temperature"
    ).textContent =
        `${Math.round(
            current.temperature_2m
        )}°C`;


    const weather =
        getWeatherInfo(
            current.weather_code
        );


    document.getElementById(
        "weatherIcon"
    ).textContent =
        weather.icon;


    document.getElementById(
        "condition"
    ).textContent =
        weather.text;


    document.getElementById(
        "feelsLike"
    ).textContent =
        `${Math.round(
            current.apparent_temperature
        )}°C`;


    document.getElementById(
        "humidity"
    ).textContent =
        `${current.relative_humidity_2m}%`;


    document.getElementById(
        "wind"
    ).textContent =
        `${Math.round(
            current.wind_speed_10m
        )} km/h`;


    document.getElementById(
        "uv"
    ).textContent =
        daily.uv_index_max[0];


    document.getElementById(
        "sunrise"
    ).textContent =
        formatTime(
            daily.sunrise[0]
        );


    document.getElementById(
        "sunset"
    ).textContent =
        formatTime(
            daily.sunset[0]
        );

}


// ============================================
// HOURLY FORECAST
// ============================================

function displayHourlyForecast(data) {

    const container =
        document.getElementById(
            "hourlyForecast"
        );

    container.innerHTML = "";


    const times =
        data.hourly.time;

    const temperatures =
        data.hourly.temperature_2m;

    const rain =
        data.hourly.precipitation_probability;

    const codes =
        data.hourly.weather_code;


    const currentTime =
        new Date();

    let startIndex = 0;


    for (
        let i = 0;
        i < times.length;
        i++
    ) {

        const forecastTime =
            new Date(times[i]);


        if (
            forecastTime >= currentTime
        ) {

            startIndex = i;

            break;

        }

    }


    for (
        let i = startIndex;

        i < startIndex + 24 &&
        i < times.length;

        i++
    ) {

        const weather =
            getWeatherInfo(
                codes[i]
            );


        const card =
            document.createElement(
                "div"
            );


        card.className =
            "hour-card";


        card.innerHTML = `

            <p>
                ${formatHour(times[i])}
            </p>

            <div class="icon">
                ${weather.icon}
            </div>

            <strong>
                ${Math.round(
                    temperatures[i]
                )}°C
            </strong>

            <div class="rain">
                💧 ${rain[i]}%
            </div>

        `;


        container.appendChild(
            card
        );

    }

}


// ============================================
// 7-DAY FORECAST
// ============================================

function displayDailyForecast(data) {

    const container =
        document.getElementById(
            "dailyForecast"
        );

    container.innerHTML = "";


    const days =
        data.daily.time;

    const maxTemp =
        data.daily.temperature_2m_max;

    const minTemp =
        data.daily.temperature_2m_min;

    const rain =
        data.daily.precipitation_probability_max;

    const codes =
        data.daily.weather_code;


    for (
        let i = 0;
        i < days.length;
        i++
    ) {

        const weather =
            getWeatherInfo(
                codes[i]
            );


        const card =
            document.createElement(
                "div"
            );


        card.className =
            "day-card";


        card.innerHTML = `

            <strong>
                ${formatDay(days[i])}
            </strong>

            <div class="icon">
                ${weather.icon}
            </div>

            <div class="max">
                ${Math.round(
                    maxTemp[i]
                )}°C
            </div>

            <div class="min">
                ${Math.round(
                    minTemp[i]
                )}°C
            </div>

            <div class="rain">
                💧 ${rain[i]}%
            </div>

        `;


        container.appendChild(
            card
        );

    }

}


// ============================================
// AIR QUALITY
// ============================================

function displayAirQuality(data) {

    const current =
        data.current;


    const aqi =
        current.us_aqi;


    document.getElementById(
        "aqiValue"
    ).textContent =
        Math.round(aqi);


    document.getElementById(
        "pm25"
    ).textContent =
        roundValue(
            current.pm2_5
        );


    document.getElementById(
        "pm10"
    ).textContent =
        roundValue(
            current.pm10
        );


    document.getElementById(
        "co"
    ).textContent =
        roundValue(
            current.carbon_monoxide
        );


    document.getElementById(
        "no2"
    ).textContent =
        roundValue(
            current.nitrogen_dioxide
        );


    document.getElementById(
        "o3"
    ).textContent =
        roundValue(
            current.ozone
        );


    const status =
        getAQIStatus(aqi);


    document.getElementById(
        "aqiText"
    ).textContent =
        status.text;


    document.getElementById(
        "aqiStatus"
    ).textContent =
        status.text;


    const circle =
        document.querySelector(
            ".aqi-circle"
        );


    circle.style.background =
        status.background;

}


// ============================================
// SMART WEATHER ALERTS
// ============================================

function createWeatherAlerts(
    weatherData,
    airData
) {

    const container =
        document.getElementById(
            "weatherAlerts"
        );


    container.innerHTML = "";


    const alerts = [];


    const current =
        weatherData.current;

    const hourly =
        weatherData.hourly;

    const daily =
        weatherData.daily;


    const currentTemp =
        current.temperature_2m;


    const maxTemp =
        Math.max(
            ...daily.temperature_2m_max
        );


    const minTemp =
        Math.min(
            ...daily.temperature_2m_min
        );


    const windSpeed =
        current.wind_speed_10m;


    const currentCode =
        current.weather_code;


    const rainValues =
        hourly.precipitation_probability.slice(
            0,
            24
        );


    const maxRain =
        Math.max(
            ...rainValues
        );


    const aqi =
        airData.current.us_aqi;


    // ----------------------------------------
    // THUNDERSTORM
    // ----------------------------------------

    if (
        currentCode >= 95 &&
        currentCode <= 99
    ) {

        alerts.push({

            icon: "⛈️",

            title:
                "Thunderstorm Alert",

            message:
                "Thunderstorm conditions are currently possible. Stay alert and avoid exposed areas.",

            type: "danger"

        });

    }


    // ----------------------------------------
    // HEAVY RAIN
    // ----------------------------------------

    if (maxRain >= 70) {

        alerts.push({

            icon: "🌧️",

            title:
                "Heavy Rain Expected",

            message:
                `${maxRain}% chance of rain in the next few hours. Consider carrying an umbrella.`,

            type: "warning"

        });

    }


    // ----------------------------------------
    // HIGH TEMPERATURE
    // ----------------------------------------

    if (maxTemp >= 38) {

        alerts.push({

            icon: "🌡️",

            title:
                "High Temperature",

            message:
                `Today's temperature may reach ${Math.round(maxTemp)}°C. Stay hydrated and avoid prolonged direct sunlight.`,

            type: "warning"

        });

    }


    // ----------------------------------------
    // VERY LOW TEMPERATURE
    // ----------------------------------------

    if (minTemp <= 5) {

        alerts.push({

            icon: "🥶",

            title:
                "Very Low Temperature",

            message:
                `Temperature may fall to ${Math.round(minTemp)}°C. Keep yourself warm.`,

            type: "info"

        });

    }


    // ----------------------------------------
    // STRONG WIND
    // ----------------------------------------

    if (windSpeed >= 40) {

        alerts.push({

            icon: "💨",

            title:
                "Strong Wind",

            message:
                `Current wind speed is ${Math.round(windSpeed)} km/h. Be careful around exposed areas and loose objects.`,

            type: "warning"

        });

    }


    // ----------------------------------------
    // POOR AIR QUALITY
    // ----------------------------------------

    if (aqi > 100) {

        const aqiStatus =
            getAQIStatus(aqi);


        alerts.push({

            icon: "🌫️",

            title:
                "Poor Air Quality",

            message:
                `AQI is ${Math.round(aqi)} — ${aqiStatus.text}. Consider reducing prolonged outdoor activity.`,

            type: "danger"

        });

    }


    // ----------------------------------------
    // NO ALERTS
    // ----------------------------------------

    if (alerts.length === 0) {

        alerts.push({

            icon: "✅",

            title:
                "No Major Weather Alerts",

            message:
                "Weather conditions look normal right now. Have a great day!",

            type: "success"

        });

    }


    // ----------------------------------------
    // CREATE CARDS
    // ----------------------------------------

    alerts.forEach(
        (alert) => {

            const card =
                document.createElement(
                    "div"
                );


            card.className =
                `alert-card alert-${alert.type}`;


            card.innerHTML = `

                <div class="alert-icon">
                    ${alert.icon}
                </div>

                <div class="alert-content">

                    <h3>
                        ${alert.title}
                    </h3>

                    <p>
                        ${alert.message}
                    </p>

                </div>

            `;


            container.appendChild(
                card
            );

        }
    );

}


// ============================================
// WEATHER TIPS
// ============================================

function createWeatherTips(
    weatherData,
    airData
) {

    const container =
        document.getElementById(
            "weatherTips"
        );


    container.innerHTML = "";


    const tips = [];


    const current =
        weatherData.current;

    const daily =
        weatherData.daily;


    const temperature =
        current.temperature_2m;


    const humidity =
        current.relative_humidity_2m;


    const wind =
        current.wind_speed_10m;


    const uv =
        daily.uv_index_max[0];


    const rain =
        Math.max(
            ...weatherData.hourly
                .precipitation_probability
                .slice(0, 24)
        );


    const aqi =
        airData.current.us_aqi;


    // High temperature

    if (temperature >= 35) {

        tips.push({

            icon: "💧",

            text:
                "Stay hydrated and drink plenty of water because temperatures are high."

        });

    }


    // Rain

    if (rain >= 50) {

        tips.push({

            icon: "☔",

            text:
                "Rain is possible soon. Carry an umbrella if you are going outside."

        });

    }


    // UV

    if (uv >= 6) {

        tips.push({

            icon: "🧴",

            text:
                "UV levels are high. Consider sunscreen and limiting prolonged sun exposure."

        });

    }


    // AQI

    if (aqi > 100) {

        tips.push({

            icon: "😷",

            text:
                "Air quality is not ideal. Consider limiting prolonged outdoor activity."

        });

    }


    // Humidity

    if (humidity >= 80) {

        tips.push({

            icon: "💦",

            text:
                "Humidity is high, so the weather may feel warmer and less comfortable."

        });

    }


    // Wind

    if (wind >= 30) {

        tips.push({

            icon: "💨",

            text:
                "Winds are strong today. Be careful with lightweight or unsecured objects."

        });

    }


    // Default tip

    if (tips.length === 0) {

        tips.push({

            icon: "🌤️",

            text:
                "Weather conditions look comfortable. Enjoy your day!"

        });

    }


    tips.forEach(
        (tip) => {

            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "tip-card";


            card.innerHTML = `

                <div class="tip-icon">
                    ${tip.icon}
                </div>

                <p>
                    ${tip.text}
                </p>

            `;


            container.appendChild(
                card
            );

        }
    );

}


// ============================================
// AQI STATUS
// ============================================

function getAQIStatus(aqi) {

    if (aqi <= 50) {

        return {

            text: "Good",

            background: "#dcfce7"

        };

    }


    if (aqi <= 100) {

        return {

            text: "Moderate",

            background: "#fef9c3"

        };

    }


    if (aqi <= 150) {

        return {

            text:
                "Unhealthy for Sensitive Groups",

            background: "#ffedd5"

        };

    }


    if (aqi <= 200) {

        return {

            text: "Unhealthy",

            background: "#fee2e2"

        };

    }


    if (aqi <= 300) {

        return {

            text: "Very Unhealthy",

            background: "#f3e8ff"

        };

    }


    return {

        text: "Hazardous",

        background: "#e5e7eb"

    };

}


// ============================================
// WEATHER INFORMATION
// ============================================

function getWeatherInfo(code) {

    if (code === 0) {

        return {
            text: "Clear Sky",
            icon: "☀️"
        };

    }


    if (code === 1) {

        return {
            text: "Mainly Clear",
            icon: "🌤️"
        };

    }


    if (code === 2) {

        return {
            text: "Partly Cloudy",
            icon: "⛅"
        };

    }


    if (code === 3) {

        return {
            text: "Overcast",
            icon: "☁️"
        };

    }


    if (
        code === 45 ||
        code === 48
    ) {

        return {
            text: "Fog",
            icon: "🌫️"
        };

    }


    if (
        code >= 51 &&
        code <= 57
    ) {

        return {
            text: "Drizzle",
            icon: "🌦️"
        };

    }


    if (
        code >= 61 &&
        code <= 67
    ) {

        return {
            text: "Rain",
            icon: "🌧️"
        };

    }


    if (
        code >= 71 &&
        code <= 77
    ) {

        return {
            text: "Snow",
            icon: "❄️"
        };

    }


    if (
        code >= 80 &&
        code <= 82
    ) {

        return {
            text: "Rain Showers",
            icon: "🌦️"
        };

    }


    if (
        code >= 85 &&
        code <= 86
    ) {

        return {
            text: "Snow Showers",
            icon: "🌨️"
        };

    }


    if (code === 95) {

        return {
            text: "Thunderstorm",
            icon: "⛈️"
        };

    }


    if (
        code === 96 ||
        code === 99
    ) {

        return {
            text:
                "Thunderstorm + Hail",
            icon: "⛈️"
        };

    }


    return {

        text: "Unknown",

        icon: "🌍"

    };

}


// ============================================
// DYNAMIC BACKGROUND
// ============================================

function updateWeatherBackground(
    current
) {

    document.body.classList.remove(
        "sunny",
        "cloudy",
        "rainy",
        "storm",
        "night"
    );


    // Night

    if (current.is_day === 0) {

        document.body.classList.add(
            "night"
        );

        return;

    }


    const code =
        current.weather_code;


    // Clear

    if (code === 0) {

        document.body.classList.add(
            "sunny"
        );

        return;

    }


    // Cloudy

    if (
        code >= 1 &&
        code <= 3
    ) {

        document.body.classList.add(
            "cloudy"
        );

        return;

    }


    // Rain

    if (
        code >= 51 &&
        code <= 82
    ) {

        document.body.classList.add(
            "rainy"
        );

        return;

    }


    // Storm

    if (
        code >= 95 &&
        code <= 99
    ) {

        document.body.classList.add(
            "storm"
        );

        return;

    }


    document.body.classList.add(
        "cloudy"
    );

}


// ============================================
// TIME FORMAT
// ============================================

function formatTime(time) {

    return new Date(time)
        .toLocaleTimeString(
            [],
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );

}


function formatHour(time) {

    return new Date(time)
        .toLocaleTimeString(
            [],
            {
                hour: "numeric",
                minute: "2-digit"
            }
        );

}


function formatDay(date) {

    return new Date(date)
        .toLocaleDateString(
            [],
            {
                weekday: "short"
            }
        );

}


// ============================================
// ROUND VALUE
// ============================================

function roundValue(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "--";

    }


    return Math.round(value);

}


// ============================================
// LOADING
// ============================================

function showLoading() {

    loading.style.display =
        "block";

    errorBox.style.display =
        "none";

}


function hideLoading() {

    loading.style.display =
        "none";

}


// ============================================
// ERROR
// ============================================

function showError(message) {

    loading.style.display =
        "none";

    errorBox.textContent =
        message;

    errorBox.style.display =
        "block";

}


// ============================================
// DARK MODE
// ============================================

themeBtn.addEventListener(
    "click",
    () => {

        document.body.classList.toggle(
            "dark-mode"
        );


        const isDark =
            document.body.classList.contains(
                "dark-mode"
            );


        if (isDark) {

            themeBtn.textContent =
                "☀️ Light Mode";

            localStorage.setItem(
                "weatherTheme",
                "dark"
            );

        }

        else {

            themeBtn.textContent =
                "🌙 Dark Mode";

            localStorage.setItem(
                "weatherTheme",
                "light"
            );

        }

    }
);


// ============================================
// LOAD SAVED THEME
// ============================================

const savedTheme =
    localStorage.getItem(
        "weatherTheme"
    );


if (savedTheme === "dark") {

    document.body.classList.add(
        "dark-mode"
    );

    themeBtn.textContent =
        "☀️ Light Mode";

}


// ============================================
// DEFAULT CITY
// ============================================

getWeatherByCity("Varanasi");