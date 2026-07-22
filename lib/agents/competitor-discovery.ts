/**
 * AI-powered competitor discovery — automatically identifies competitors
 * from company profile context during onboarding.
 * Uses Google Gen AI SDK (@google/genai) for agent-driven analysis.
 */

import { GoogleGenAI } from '@google/genai';

const INDUSTRY_COMPETITORS: Record<string, string[]> = {
  'artificial intelligence': ['OpenAI', 'Anthropic', 'Cohere', 'Hugging Face', 'Stability AI'],
  'technology': ['Microsoft', 'Google', 'Salesforce', 'Oracle', 'Atlassian'],
  'saas': ['Salesforce', 'HubSpot', 'Zendesk', 'Notion', 'Monday.com'],
  'fintech': ['Stripe', 'Plaid', 'Square', 'Robinhood', 'Chime'],
  'healthcare': ['Teladoc', 'Oscar Health', 'Tempus', 'Flatiron Health'],
  'ecommerce': ['Shopify', 'BigCommerce', 'WooCommerce', 'Amazon', 'Etsy'],
};

export interface CompanyProfileForDiscovery {
  name: string;
  industry: string;
  description?: string;
  valueProposition?: string;
  keyProducts?: string[];
  technologies?: string[];
  businessModel?: string;
  country?: string;
  website?: string;
}

function getIndustryFallback(industry: string, companyName: string): string[] {
  const industryLower = industry.toLowerCase();
  for (const [key, competitors] of Object.entries(INDUSTRY_COMPETITORS)) {
    if (industryLower.includes(key)) {
      return competitors.filter(c => c.toLowerCase() !== companyName.toLowerCase()).slice(0, 5);
    }
  }
  return INDUSTRY_COMPETITORS['technology'].filter(
    c => c.toLowerCase() !== companyName.toLowerCase()
  ).slice(0, 5);
}

export async function discoverCompetitors(
  profile: CompanyProfileForDiscovery
): Promise<string[]> {
  const fallback = getIndustryFallback(profile.industry, profile.name);

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY && !process.env.GOOGLE_CLOUD_PROJECT) {
    console.log('⚠️ No Google AI credentials set — using industry fallback for competitor discovery. Set GOOGLE_GENERATIVE_AI_API_KEY (Gemini) or GOOGLE_CLOUD_PROJECT + GOOGLE_CLOUD_LOCATION (Vertex AI)');
    return fallback;
  }

  try {
    // Use Vertex AI when project/location are configured (requires ADC: `gcloud auth application-default login`)
    const useVertex = process.env.GOOGLE_CLOUD_PROJECT && process.env.GOOGLE_CLOUD_LOCATION;
    
    let client: GoogleGenAI;
    if (useVertex) {
      client = new GoogleGenAI({ 
        project: process.env.GOOGLE_CLOUD_PROJECT!,
        location: process.env.GOOGLE_CLOUD_LOCATION!,
        vertexai: true,
        googleAuthOptions: {
          scopes: ['https://www.googleapis.com/auth/cloud-platform'],
        },
      });
    } else {
      // Fallback to Gemini API key only if Vertex AI is not configured
      client = new GoogleGenAI({ 
        apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY!,
      });
    }

    const chat = client.chats.create({
      model: 'gemini-2.5-flash-lite',
      config: {
        systemInstruction: `You are a competitive intelligence agent for Blue Ocean. Your job is to identify direct competitors for companies based on their profile. Always output valid JSON.`,
        temperature: 0.3,
      },
    });

    const prompt = `Identify the top 5-8 direct competitors for this company. Return real company names only — no placeholders.

Company: ${profile.name}
Industry: ${profile.industry}
Description: ${profile.description || 'N/A'}
Value Proposition: ${profile.valueProposition || 'N/A'}
Business Model: ${profile.businessModel || 'N/A'}
Products: ${(profile.keyProducts || []).join(', ') || 'N/A'}
Technologies: ${(profile.technologies || []).join(', ') || 'N/A'}
Country: ${profile.country || 'N/A'}
Website: ${profile.website || 'N/A'}

Rules:
- Do NOT include "${profile.name}" as a competitor
- Focus on direct competitors in the same market segment
- Prefer well-known companies that a founder would recognize
- Include both incumbents and emerging challengers

Respond in JSON format:
{
  "competitors": [
    { "name": "Company Name", "reason": "Why they are a competitor" }
  ]
}`;

    const response = await chat.sendMessage({ message: prompt });
    const text = response.text;
    if (!text) return fallback;

    // Parse JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return fallback;
    
    const parsed = JSON.parse(jsonMatch[0]);
    const competitors = Array.isArray(parsed.competitors) ? parsed.competitors : [];

    const names = competitors
      .map((c: any) => (c.name || '').trim())
      .filter((name: string) => name.toLowerCase() !== profile.name.toLowerCase());

    if (names.length >= 3) {
      console.log(`✅ AI discovered ${names.length} competitors for ${profile.name}:`, names.join(', '));
      return names;
    }

    return fallback;
  } catch (error) {
    console.warn('Competitor discovery AI failed, using industry fallback:', error);
    return fallback;
  }
}