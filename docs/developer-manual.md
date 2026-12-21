
# Developer Manual

## Installation
1. Install Node.js and npm
2. Clone the project repository from GitHub
3. Open the project folder in Visual Studio Code
4. Open an integrated terminal in the project directory
5. Install the required dependencies using: npm install
6. Create a supabase project and database table titles `plans`
7. Create a `.env` fule in the root project directory containing: 
    SUPABASE_URL=your_supabase_url
    SUPABASE_KEY=your_supabase_key

## Running the Application
To start the Express server run:
```bash
node index.js
```
Open a web browser and naviate to:
http://localhost:3000

## API Endpoints

### GET /weather
Retrives the location and weather forecast information from Open-Meteo and generates a weather recommendation based on the activity selected
### GET /plans
Retrieves the saved acitvity plans from Supabase
### POST /plans
Adds a new activity plan to the Supabase database everytime someone saves an activity over a range of dates
### PATCH /plans
Updates the weather recommendation for an already existing plan that is saved in Supabase

## Testing
The application can be tested manually by:
1. Searching for a valid city zipcode
2. Selecting different activities
3. Checking valid and invalid date ranges
4. Saving an activity plan
5. Testing the navigation between all four pages
6. Checking updated weather recommendations and alerts

## Known Bugs and Limitiations
- Weather forcasts are limited to the available 16 day forecast
- Plans outside the forecast days will receive a pending notification
- Application currently does not support individual user accounts


## Future Development
- Adding individual user accounts and private saved plans
- Allow feature to allow users to modify or delete saved plans
- Add more activity categories