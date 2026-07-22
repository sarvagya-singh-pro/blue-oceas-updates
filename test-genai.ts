import { GoogleGenAI } from '@google/genai';

async function test() {
  const client = new GoogleGenAI({ apiKey: 'DUMMY_KEY' });
  const chat = client.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: 'You are an analyst.',
      temperature: 0.7,
      tools: [{ googleSearch: {} }]
    },
  });
  console.log("Config is valid");
}

test().catch(console.error);
