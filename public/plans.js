
// Get plans saved from Supabase
async function getPlans () {
    const savedPlans = await fetch('/plans')
        .then((response) => response.json());

    console.log(savedPlans);

    if (savedPlans.message) {
        alert(savedPlans.message);
        return;
    }

    // Saved Plans Table Populated
    const savedPlansTableBody = document.getElementById('savedPlansTableBody');
    savedPlansTableBody.innerHTML = '';

    savedPlans.forEach(async (plan) => {
        // Create each row and cell
        const tableRow = document.createElement('tr');
        const locationCell = document.createElement('td');
        const activityCell = document.createElement('td');
        const startDateCell = document.createElement('td');
        const endDateCell = document.createElement('td');
        const savedRecommendationCell = document.createElement('td');
        const updatedRecommendationCell = document.createElement('td');
        const weatherAlertCell = document.createElement('td');

        // Fills each cell
        locationCell.textContent = plan.location;
        activityCell.textContent = plan.activity;

        const startDateParts = plan.start_date.split('-');
        startDateCell.textContent = `${startDateParts[1]}-${startDateParts[2]}-${startDateParts[0]}`;
        const endDateParts = plan.end_date.split('-');
        endDateCell.textContent = `${endDateParts[1]}-${endDateParts[2]}-${endDateParts[0]}`;

        savedRecommendationCell.textContent = plan.recommendation;
        updatedRecommendationCell.textContent = 'Not checked';
        weatherAlertCell.textContent = '-';

        // Add cells to the row
        tableRow.appendChild(locationCell);
        tableRow.appendChild(activityCell);
        tableRow.appendChild(startDateCell);
        tableRow.appendChild(endDateCell);
        tableRow.appendChild(savedRecommendationCell);
        tableRow.appendChild(updatedRecommendationCell);
        tableRow.appendChild(weatherAlertCell);

        // Add row to the table
        savedPlansTableBody.appendChild(tableRow);

        // Update Weather Recommendation
        const weatherUrl = `/weather?location=${encodeURIComponent(plan.location)}&activity=${encodeURIComponent(plan.activity)}&startDate=${plan.start_date}&endDate=${plan.end_date}`;

        console.log(weatherUrl)

        const weatherData = await fetch(weatherUrl)
            .then((response) => response.json());
        console.log(weatherData);

        if (weatherData.message) {
            updatedRecommendationCell.textContent = 'Unavailable';
            return;
        }

        // Saved vs Updated recommendation
        updatedRecommendationCell.textContent = weatherData.recommendation
        if (weatherData.recommendation === 'Pending') {
            weatherAlertCell.textContent = 'Forecast not available yet';
        } else if (plan.recommendation === 'Pending') {
            weatherAlertCell.textContent = 'Forecast is now available';
        } else if (weatherData.recommendation !== plan.recommendation) {
            weatherAlertCell.textContent = `Weather recommendation changed from ${plan.recommendation} to ${weatherData.recommendation}`;
        } else {
            weatherAlertCell.textContent = 'No change';
        }

        if(weatherData.recommendation !== plan.recommendation && weatherData.recommendation !== 'Pending') {
                const savedData = await fetch('/plans', {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        id: plan.id,
                        recommendation: weatherData.recommendation
                    })
                })
                    .then((response) => response.json());
            
                console.log(savedData);
            
                if (savedData.message) {
                    alert(savedData.message);
                    return;
                }
            }
        });
    };

window.onload = getPlans;