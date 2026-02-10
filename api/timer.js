// Vercel Serverless Function for Timer Management
// This will store timer data that persists across browsers

// Simple in-memory storage for local development
let localStore = {};

// Check if we're in production (Vercel) or local development
const isProduction = process.env.VERCEL_ENV === 'production' || 
                     (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

let kv;
if (isProduction) {
  // Use Vercel KV in production
  const { kv: vercelKv } = require('@vercel/kv');
  kv = vercelKv;
}

export default async function handler(req, res) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const SESSION_KEY = 'vel_timer_session';

  try {
    if (req.method === 'GET') {
      // Get timer data
      let data;
      
      if (isProduction) {
        data = await kv.get(SESSION_KEY);
      } else {
        // Local development - use in-memory storage
        data = localStore[SESSION_KEY];
      }
      
      return res.status(200).json(data || {
        timerStarted: false,
        timerStartTime: null,
        timerCompleted: false,
        herName: null,
        senderName: null,
        matchedVel: false,
        flowCompleted: false,
        userReply: null
      });
    }

    if (req.method === 'POST') {
      // Update timer data
      const updates = req.body;
      let currentData;
      
      if (isProduction) {
        currentData = await kv.get(SESSION_KEY) || {};
      } else {
        currentData = localStore[SESSION_KEY] || {};
      }
      
      const newData = {
        ...currentData,
        ...updates,
        lastUpdated: Date.now()
      };

      if (isProduction) {
        await kv.set(SESSION_KEY, newData);
      } else {
        localStore[SESSION_KEY] = newData;
      }
      
      return res.status(200).json(newData);
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Timer API Error:', error);
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
}