

let weatherChart;
let currentPlan;
// Retrieves weather data based on user input
async function getWeather() {
    const location = document.getElementById('location').value;
    const activity = document.getElementById('activity').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;

    const weatherUrl = `/weather?location=${encodeURIComponent(location)}&activity=${encodeURIComponent(activity)}&startDate=${startDate}&endDate=${endDate}`;

    const weatherData = await fetch(weatherUrl)
        .then((response) => response.json());
    console.log(weatherData);
    if (weatherData.message) {
        alert(weatherData.message);
        return;
    }

    document.getElementById('weatherLocation').textContent = weatherData.location.name;
    document.getElementById('temperature').textContent = `Temperature: ${weatherData.weather.current.temperature_2m} °F`;
    document.getElementById('feelsLike').textContent = `Feels Like: ${weatherData.weather.current.apparent_temperature} °F`;
    document.getElementById('precipitation').textContent = `Precipitation: ${weatherData.weather.current.precipitation} inches`;
    document.getElementById('cloudCover').textContent = `Cloud Cover: ${weatherData.weather.current.cloud_cover} %`;
    document.getElementById('windSpeed').textContent = `Wind Speed: ${weatherData.weather.current.wind_speed_10m} mph`;
    document.getElementById('recommendation').textContent = `Activity Recommendation: ${weatherData.recommendation}`;

    // Store current plan information
    currentPlan = {
        location: weatherData.location.name,
        latitude: weatherData.location.latitude,
        longitude: weatherData.location.longitude,
        activity: activity,
        startDate: startDate,
        endDate: endDate,
        recommendation: weatherData.recommendation
    };
    document.getElementById('savePlanButton').disabled = false;

    const hourlyTimes = [];
    const hourlyTemperatures = [];

    weatherData.weather.hourly.time.forEach((time, i) => {
        const date = time.split('T')[0];
        if (date >= startDate && date <= endDate) {
            const dateParts = date.split('-');
            const hour = time.split('T')[1];
            hourlyTimes.push(`${dateParts[1]}-${dateParts[2]}-${dateParts[0]} ${hour}`);
            hourlyTemperatures.push(weatherData.weather.hourly.temperature_2m[i]);
        }
    });

    console.log(hourlyTimes);
    console.log(hourlyTemperatures);

    // Destroy previous chart
    if (weatherChart) {
        weatherChart.destroy();
    }

    // Line Chart
    weatherChart = new Chart(document.getElementById('weatherChart'), {
        type: 'line',
        data: {
            labels: hourlyTimes,
            datasets: [{
                label: 'Hourly Temperature (°F)',
                data: hourlyTemperatures,
            }]
        }
    });

    // Daily Weather Forecast Table
    const forecastTableBody = document.getElementById('forecastTableBody');
    forecastTableBody.innerHTML = '';

    weatherData.weather.daily.time.forEach((day, i) => {
        if (day >= startDate && day <= endDate) {

            // Create each row and cell
            const tableRow = document.createElement('tr');
            const dateCell = document.createElement('td');
            const maxTempCell = document.createElement('td');
            const minTempCell = document.createElement('td');
            const precipitationCell = document.createElement('td');
            const windSpeedCell = document.createElement('td');

            // Format date
            const dateParts = day.split('-');
            dateCell.textContent = `${dateParts[1]}-${dateParts[2]}-${dateParts[0]}`;

            // Fill each cell of table
            maxTempCell.textContent = `${weatherData.weather.daily.temperature_2m_max[i]} °F`;
            minTempCell.textContent = `${weatherData.weather.daily.temperature_2m_min[i]} °F`;
            precipitationCell.textContent = `${weatherData.weather.daily.precipitation_probability_max[i]}%`;
            windSpeedCell.textContent = `${weatherData.weather.daily.wind_speed_10m_max[i]} mph`;

            // Add cells to the row
            tableRow.appendChild(dateCell);
            tableRow.appendChild(maxTempCell);
            tableRow.appendChild(minTempCell);
            tableRow.appendChild(precipitationCell);
            tableRow.appendChild(windSpeedCell);

            // Add row to the table
            forecastTableBody.appendChild(tableRow);
        }
    });
};

// Initialize date pickers
flatpickr('#startDate', {
    altInput: true,
    altFormat: 'm-d-Y',
    dateFormat: 'Y-m-d',
    disableMobile: true
});

flatpickr('#endDate', {
    altInput: true,
    altFormat: 'm-d-Y',
    dateFormat: 'Y-m-d',
    disableMobile: true
});


// Saves the current plan to Supabase
async function savePlan() {
    const savedData = await fetch('/plans', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(currentPlan)
    })
        .then((response) => response.json());

    console.log(savedData);

    if (savedData.message) {
        alert(savedData.message);
        return;
    }

    alert('Plan saved successfully!');
    document.getElementById('savePlanButton').disabled = true;
};
