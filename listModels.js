const fetch = require("node-fetch");

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

(async () => {
  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1/models?key=" + GEMINI_API_KEY
  );

  const text = await res.text();
  console.log(text);
})();
