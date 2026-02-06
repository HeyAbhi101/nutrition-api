const PORT = process.env.PORT || 8000;
const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
app.use(cors());

// Free nutrition data sources
const nutritionSources = [
    {
        name: 'usda',
        searchUrl: 'https://fdc.nal.usda.gov/fdc-app.html#/?query='
    }
];

// Store nutrition data
const nutritionData = [];

// Home route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to Nutrition Facts API',
        endpoints: {
            getNutrition: '/nutrition/:foodItem',
            allSources: '/nutrition/all'
        }
    });
});

// Get nutrition for specific food item
app.get('/nutrition/:foodItem', async (req, res) => {
    const foodItem = req.params.foodItem;
    
    try {
        // Using CalorieNinjas API (free tier: 10,000 requests/month)
        const apiKey = 'YOUR_API_KEY_HERE'; // You'll replace this
        const response = await axios.get(`https://api.calorieninjas.com/v1/nutrition?query=${foodItem}`, {
            headers: { 'X-Api-Key': apiKey }
        });
        
        res.json({
            food: foodItem,
            nutrition: response.data.items,
            source: 'CalorieNinjas'
        });
    } catch (error) {
        res.status(500).json({ error: 'Could not fetch nutrition data' });
    }
});

// Get basic nutrition facts (simple version without external API)
app.get('/nutrition/simple/:foodItem', (req, res) => {
    const foodItem = req.params.foodItem.toLowerCase();
    
    // Basic nutrition database
    const basicNutrition = {
        'apple': { calories: 95, protein: 0.5, carbs: 25, fat: 0.3, fiber: 4.4 },
        'banana': { calories: 105, protein: 1.3, carbs: 27, fat: 0.4, fiber: 3.1 },
        'chicken breast': { calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
        'rice': { calories: 206, protein: 4.3, carbs: 45, fat: 0.4, fiber: 0.6 },
        'egg': { calories: 78, protein: 6.3, carbs: 0.6, fat: 5.3, fiber: 0 }
    };
    
    if (basicNutrition[foodItem]) {
        res.json({
            food: foodItem,
            nutrition: basicNutrition[foodItem],
            source: 'Built-in Database'
        });
    } else {
        res.status(404).json({ error: 'Food item not found in database' });
    }
});

app.listen(PORT, () => console.log(`Server running on PORT ${PORT}`));
