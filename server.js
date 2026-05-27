const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();

// 1. THIS IS THE MAGIC LINE: It allows GitHub Pages to access this server
app.use(cors({ origin: '*' }));

// 2. The public TM APIs we will scrape from
const TM_APIS = [
  'https://transfermarkt-api.vercel.app',
  'https://transfermarkt-api.fly.dev'
];

app.get('/*', async (req, res) => {
  const endpoint = req.originalUrl;
  
  // Try fetching from the first API, if it sleeps/fails, instantly fallback to the second
  for (let i = 0; i < TM_APIS.length; i++) {
    try {
      const targetUrl = `${TM_APIS[i]}${endpoint}`;
      console.log(`Fetching: ${targetUrl}`);
      
      const response = await axios.get(targetUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        timeout: 8000 // 8 second timeout per attempt
      });
      
      return res.json(response.data);
    } catch (error) {
      console.error(`Attempt ${i + 1} failed for ${endpoint}`);
      if (i === TM_APIS.length - 1) {
        return res.status(500).json({ error: 'All Transfermarkt scrapers failed or rate limited.' });
      }
    }
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`TM CORS Proxy running on port ${PORT}`));