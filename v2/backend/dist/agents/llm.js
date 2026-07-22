"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.runStructuredPrompt = runStructuredPrompt;
const genai_1 = require("@google/genai");
let aiClient = null;
// Initialize the Google Gen AI Client with support for BOTH standard Gemini Developer Key and Vertex AI Enterprise
function getGoogleGenAIClient() {
    if (aiClient)
        return aiClient;
    const useVertex = process.env.USE_VERTEX_AI === 'true' ||
        process.env.GOOGLE_GENAI_USE_ENTERPRISE === 'true';
    if (useVertex) {
        try {
            console.log('🌐 Initializing Google GenAI client in Vertex AI (Enterprise) mode...');
            aiClient = new genai_1.GoogleGenAI({
                enterprise: true,
                project: process.env.GOOGLE_CLOUD_PROJECT || process.env.VERTEX_PROJECT,
                location: process.env.GOOGLE_CLOUD_LOCATION || process.env.VERTEX_LOCATION || 'us-central1'
            });
            return aiClient;
        }
        catch (err) {
            console.error('Failed to initialize GoogleGenAI in Vertex AI mode:', err);
        }
    }
    // Fallback/Default: Standard Developer API Key
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'demo-key-replace-with-real-key' && apiKey.trim() !== '') {
        try {
            console.log('🔑 Initializing Google GenAI client in Developer API Key mode...');
            aiClient = new genai_1.GoogleGenAI({ apiKey });
            return aiClient;
        }
        catch (err) {
            console.error('Failed to initialize GoogleGenAI Client with API Key:', err);
        }
    }
    return null;
}
/**
 * Runs a structured prompt against Gemini (either via Vertex AI or Developer API) if configured.
 * Otherwise, returns null, signaling the agent to use its high-fidelity local simulator.
 */
async function runStructuredPrompt(systemInstruction, prompt, schema) {
    const client = getGoogleGenAIClient();
    if (!client) {
        return null;
    }
    try {
        const chat = client.chats.create({
            model: 'gemini-2.5-flash-lite',
            config: {
                systemInstruction,
                temperature: 0.3,
                responseMimeType: 'application/json',
                responseSchema: schema,
            },
        });
        const response = await chat.sendMessage({ message: prompt });
        const text = response.text;
        if (!text)
            return null;
        // Parse the JSON output safely
        const cleanJson = text.trim();
        return JSON.parse(cleanJson);
    }
    catch (error) {
        console.warn('⚠️ Google Gen AI (LLM call) failed or timed out. Falling back to local agent simulator.', error);
        return null;
    }
}
