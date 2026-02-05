import { Router } from "express";
import "dotenv/config";
import { authenticate, isAllowed } from "../middlewares/common.middleware.js";

const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;
const MISTRAL_MODEL = process.env.MISTRAL_MODEL;
const MISTRAL_BASE_URL = process.env.MISTRAL_BASE_URL;


// Helper function to call Mistral
// ------------------------------
async function callMistral(prompt) {
  const response = await fetch(`${MISTRAL_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${MISTRAL_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: MISTRAL_MODEL,
      messages: [
        { role: "user", content: prompt }
      ]
    })
  });

  const data = await response.json();
  return data?.choices?.[0]?.message?.content ?? "";
}


// Pub Router (no token required)
// -------------------------------
export const publicRouter = Router();

publicRouter.post("/prompt", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) return res.status(400).json({ error: "Missing prompt" });

  const text = await callMistral(prompt);
  res.json({ text });
});


//  Protected Router (requires login + admin)
// ------------------------------------------
export const protectedRouter = Router();

protectedRouter.post(
  "/spellcheck",
  isAllowed("admin"),
  async (req, res) => {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: "Missing text" });

    const prompt = `Corrige les fautes d'orthographe du texte suivant sans changer le sens :\n\n${text}`;
    const corrected = await callMistral(prompt);

    res.json({ text: corrected });
  }
);

protectedRouter.post(
  "/translate",
  isAllowed("admin"),
  async (req, res) => {
    const { text, lang } = req.body;
    if (!text || !lang) {
      return res.status(400).json({ error: "Missing text or lang" });
    }

    const prompt = `Traduis ce texte en ${lang} sans ajouter de commentaire :\n\n${text}`;
    const translated = await callMistral(prompt);

    res.json({ text: translated });
  }
);
