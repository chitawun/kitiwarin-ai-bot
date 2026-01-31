const fetch = require("node-fetch");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

async function askAI(prompt) {
  const url =
    "https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=" +
    GEMINI_API_KEY;

  const body = {
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }]
      }
    ]
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });

  const data = await res.json();
  return data.candidates[0].content.parts[0].text;
}

module.exports = askAI;
