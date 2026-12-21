const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const  dotenv = require('dotenv');

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

app.get('/', (req, res) => {
  res.sendFile('public/index.html', { root: __dirname });
});

app.get('/plans', async (req, res) => {
  console.log('Attempting to get all Plans');

  const { data, error } = await supabase.from('plans').select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to retrieve your data',
    });
  } else {
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.post('/plans', async (req, res) => {
  console.log('Attempting to add Plan');
  console.log(`Request: ${JSON.stringify(req.body)}`);

  const location = req.body.location;
  const latitude = req.body.latitude;
  const longitude = req.body.longitude;
  const activity = req.body.activity;
  const startDate = req.body.startDate;
  const endDate = req.body.endDate;
  const recommendation = req.body.recommendation;

  if (!location || !activity || !startDate || !endDate || !recommendation) {
    console.log(`Missing plan information`);
    res.statusCode = 400;
    res.json({
      message: `Provide all required plan information`,
    });
    return;
  }

  const { data, error } = await supabase
    .from('plans')
    .insert([
      {
        location: location,
        latitude: latitude,
        longitude: longitude,
        activity: activity,
        start_date: startDate,
        end_date: endDate,
        recommendation: recommendation,
      },
    ])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to save your data',
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.get('/weather', async (req, res) => {
  console.log('Attempting to retrieve weather data');
  const location = req.query.location;
  const activity = req.query.activity;
  const startDate = req.query.startDate;
  const endDate = req.query.endDate;

  if (!location || !activity || !startDate || !endDate) {
    console.log(`Missing required information`);
    res.statusCode = 400;
    res.json({
      message: `Provide a location, activity, start date, and end date`,
    });
    return;
  }

  // All valid activities
  const validActivities = [
    'hiking',
    'biking',
    'camping',
    'running',
    'walking',
    'outdoorSports',
    'outdoorDining',
    'sightseeing'
];
  // Validates activity
  if (!validActivities.includes(activity)) {
    console.log(`Invalid activity`);
    res.statusCode = 400;
    res.json({
      message: `Please select a valid activity`,
    });
    return; 
  }

  // Validates date format
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(startDate) || !dateRegex.test(endDate)) {
    console.log(`Invalid date`);
    res.statusCode = 400;
    res.json({
      message: `Please enter dates in YYYY-MM-DD`,
    });
    return; 
  }

  // Validate start and end date
  if(startDate > endDate) {
    console.log(`Incorrect date range`);
    res.statusCode = 400;
    res.json({
      message: `Start date cannot be after end date`,
    });
    return;
  }

  const geocodingUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1`;
  const geocodingResponse = await fetch(geocodingUrl);
  const geocodingData = await geocodingResponse.json();

  if (!geocodingData.results || geocodingData.results.length === 0) {
    console.log(`Location Not Found`);
    res.statusCode = 404;
    res.json({
      message: `Location Not Found`,
    });
    return;
  }

  const latitude = geocodingData.results[0].latitude;
  const longitude = geocodingData.results[0].longitude;

  const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,precipitation,cloud_cover,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=auto&hourly=temperature_2m,precipitation_probability,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,weather_code&forecast_days=16`;
  const forecastResponse = await fetch(forecastUrl);
  const forecastData = await forecastResponse.json();

  const startIndex = forecastData.daily.time.indexOf(startDate);
  const endIndex = forecastData.daily.time.indexOf(endDate); 


// Weather recommendation based on activity & conditions
  let recommendation = 'Pending';
  if (startIndex !== -1 && endIndex !== -1) {
    recommendation = 'Good';
    forecastData.daily.time.forEach((day, i) => {
      if (day >= startDate && day <= endDate) {
        const maxTemp = forecastData.daily.temperature_2m_max[i];
        const minTemp = forecastData.daily.temperature_2m_min[i];
        const rainProabability = forecastData.daily.precipitation_probability_max[i];
        const windSpeed = forecastData.daily.wind_speed_10m_max[i];
        const weatherCode = forecastData.daily.weather_code[i];

        if (weatherCode === 56 || weatherCode === 57 || weatherCode === 66 || weatherCode === 67 ||weatherCode >= 95) {
          recommendation = 'Poor';
        } else if (activity === 'hiking') {
          if (maxTemp < 32 || maxTemp >= 95 || rainProabability >= 70 || windSpeed >= 30) {
            recommendation = 'Poor';
          } else if (maxTemp < 45 || maxTemp > 85 || rainProabability > 30 || windSpeed > 20) {
            if (recommendation === 'Good') {
              recommendation = 'Fair';
            }
          }
        } else if (activity === 'biking') {
          if (maxTemp < 32 || maxTemp >= 95 || rainProabability >= 60 || windSpeed >= 25) {
            recommendation = 'Poor';
          } else if (maxTemp < 50 || maxTemp > 85 || rainProabability > 20 || windSpeed > 15) {
            if (recommendation === 'Good') {
              recommendation = 'Fair';
            }
          } 
        } else if (activity === 'camping') {
          if (maxTemp < 32 || maxTemp >= 95 || minTemp < 32 || rainProabability >= 60 || windSpeed >= 25) {
            recommendation = 'Poor';
          } else if (maxTemp < 50 || maxTemp > 85 || minTemp < 45 || rainProabability > 20 || windSpeed > 15) {
            if (recommendation === 'Good') {
              recommendation = 'Fair';
            } 
          }
        } else if (activity === 'running') {
          if (maxTemp < 25 || maxTemp >= 90 || rainProabability >= 70 || windSpeed >= 30) {
            recommendation = 'Poor';
          } else if (maxTemp < 40 || maxTemp > 75 || rainProabability > 30 || windSpeed > 20) {
            if (recommendation === 'Good') {
              recommendation = 'Fair';
            } 
          } 
        } else if (activity === 'walking') {
          if (maxTemp < 25 || maxTemp >= 100 || rainProabability >= 80 || windSpeed >= 35) {
            recommendation = 'Poor';
          } else if (maxTemp < 40 || maxTemp > 90 || rainProabability > 40 || windSpeed > 25) {
            if (recommendation === 'Good') {
              recommendation = 'Fair';
            } 
          }  
        } else if (activity === 'outdoorSports') {
          if (maxTemp < 32 || maxTemp >= 95 || rainProabability >= 60 || windSpeed >= 25) {
            recommendation = 'Poor';
          } else if (maxTemp < 45 || maxTemp > 85 || rainProabability > 20 || windSpeed > 15) {
            if (recommendation === 'Good') {
              recommendation = 'Fair';
            } 
          }   
        } else if (activity === 'outdoorDining') {
          if (maxTemp < 45 || maxTemp >= 100 || rainProabability >= 50 || windSpeed >= 25) {
            recommendation = 'Poor';
          } else if (maxTemp < 60 || maxTemp > 90 || rainProabability > 20 || windSpeed > 15) {
            if (recommendation === 'Good') {
              recommendation = 'Fair';
            } 
          } 
        } else if (activity === 'sightseeing') {
          if (maxTemp < 25 || maxTemp >= 100 || rainProabability >= 80 || windSpeed >= 35) {
            recommendation = 'Poor';
          } else if (maxTemp < 40 || maxTemp > 90 || rainProabability > 40 || windSpeed > 25) {
            if (recommendation === 'Good') {
              recommendation = 'Fair';
            } 
          }  
        }
      }
    });
  }

  res.json({
    location: geocodingData.results[0],
    weather: forecastData,
    recommendation: recommendation
  });
});



// OPTIONAL: TO UPDATE CONSTANT WEATHER UPDATES FROM DATABASE
app.patch('/plans', async (req, res) => {
  console.log('Attempting to update plan');

  const id = req.body.id;
  const recommendation = req.body.recommendation;

  if (!id || !['Good', 'Fair', 'Poor'].includes(recommendation)) {
    console.log(`Invalid plan information`);
    res.statusCode = 400;
    res.json({
      message: `Provide valid plan ID and recommendation`,
    });
    return;
  }

  const { data, error } = await supabase
    .from('plans')
    // Change the current recommendation in Supabase
    .update(
      {
        recommendation: recommendation,
      })
      .eq('id', id)
      .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: 'An error occurred when attempting to update your data',
    });
  } else if (data.length === 0) {
    res.statusCode = 404;
    res.json({
      message: 'No plan was updated',
    });
  } else {
    console.log(`Updated Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});


app.listen(port, () => {
  console.log(`App is available on port: ${port}`);
});