const express = require('express');
const axios = require('axios');
const app = express();

const CONSUMER_KEY = 'VeKz3BgIHTxeQCvqYDDJfi6EFe47KxGnGrk2G31vOfIqSat6';
const CONSUMER_SECRET = 'y8YLPLFmzv7tdAX2FvxgZz0P77f4pwtmYJWHG3ufxApUdjKpshl6p8vWdir5t5mC';
const AUTH_URL = 'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials';

app.get('/token', async (req, res) => {
  try {
    const auth = Buffer.from(`${CONSUMER_KEY}:${CONSUMER_SECRET}`).toString('base64');
    const response = await axios.get(AUTH_URL, {
      headers: { Authorization: `Basic ${auth}` },
    });
    res.json({ access_token: response.data.access_token });
  } catch (error) {
    console.error('Token error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to obtain token' });
  }
});

app.listen(3000, () => console.log('✅ Token server running on http://localhost:3000'));