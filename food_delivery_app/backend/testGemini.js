// testGemini.js  —  works with AI Studio keys (v1 endpoint)
import dotenv from "dotenv";
import fetch from "node-fetch";
dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL;

async function runTest() {
  try {
    const url = `https://generativelanguage.googleapis.com/v1/${MODEL}:generateContent?key=${GEMINI_API_KEY}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: "Say hello from Gemini Pro API v1 with an emoji!" }
            ]
          }
        ]
      }),
    });

    const data = await response.json();

    if (data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      console.log("✅ Gemini response:", data.candidates[0].content.parts[0].text);
    } else {
      console.error("❌ Gemini error:", JSON.stringify(data, null, 2));
    }
  } catch (err) {
    console.error("❌ Connection error:", err);
  }
}

runTest();
