import { NextRequest, NextResponse } from 'next/server';

// Mock database of companies, technologies, and industry data for intelligent autocomplete
const INDUSTRY_DATA = {
  competitors: {
    'technology': ['Salesforce', 'Microsoft', 'Oracle', 'SAP', 'Adobe', 'Atlassian', 'Slack', 'Zoom', 'Shopify', 'Square'],
    'fintech': ['Stripe', 'PayPal', 'Square', 'Robinhood', 'Coinbase', 'Plaid', 'Affirm', 'Klarna', 'SoFi', 'Chime'],
    'healthcare': ['Teladoc', 'Veracyte', '23andMe', 'Flatiron Health', 'Tempus', 'Oscar Health', 'Clover Health', 'Livongo'],
    'ecommerce': ['Amazon', 'Shopify', 'WooCommerce', 'BigCommerce', 'Magento', 'Etsy', 'eBay', 'Alibaba', 'Wayfair'],
    'ai': ['OpenAI', 'Anthropic', 'Cohere', 'Hugging Face', 'Stability AI', 'Midjourney', 'Jasper', 'Copy.ai', 'Synthesia'],
    'saas': ['Salesforce', 'HubSpot', 'Zendesk', 'Atlassian', 'Slack', 'Notion', 'Airtable', 'Monday.com', 'Asana'],
  },
  technologies: [
    // Frontend
    'React', 'Vue.js', 'Angular', 'Svelte', 'Next.js', 'Nuxt.js', 'TypeScript', 'JavaScript',
    // Backend
    'Node.js', 'Python', 'Java', 'Go', 'Rust', 'PHP', 'Ruby', 'C#', 'Scala',
    // Databases
    'PostgreSQL', 'MongoDB', 'Redis', 'MySQL', 'Elasticsearch', 'DynamoDB', 'Cassandra',
    // Cloud & Infrastructure
    'AWS', 'Google Cloud', 'Azure', 'Vercel', 'Netlify', 'Cloudflare', 'Docker', 'Kubernetes',
    // AI/ML
    'TensorFlow', 'PyTorch', 'OpenAI API', 'LangChain', 'Hugging Face', 'Pinecone', 'Weaviate',
    // Analytics
    'Google Analytics', 'Mixpanel', 'Amplitude', 'Segment', 'PostHog', 'Hotjar',
    // Payment
    'Stripe', 'PayPal', 'Plaid', 'Dwolla', 'Square API',
    // Communication
    'Twilio', 'SendGrid', 'Mailchimp', 'Slack API', 'Discord API',
  ],
  products: [
    'Platform', 'Suite', 'Pro', 'Enterprise', 'Cloud', 'Mobile App', 'Web App', 'API', 'SDK',
    'Analytics Dashboard', 'Admin Panel', 'Customer Portal', 'Developer Tools', 'Integration',
    'Marketplace', 'Workflow Automation', 'CRM System', 'ERP Solution', 'BI Tool',
  ],
  markets: [
    'Enterprise Software', 'SMB Solutions', 'Consumer Apps', 'Developer Tools', 'Healthcare IT',
    'Financial Services', 'E-commerce Platforms', 'Education Technology', 'Real Estate Tech',
    'Manufacturing Software', 'Supply Chain Management', 'Human Resources', 'Marketing Automation',
    'Customer Support', 'Sales Enablement', 'Project Management', 'Collaboration Tools',
  ],
};

// Company name patterns for intelligent suggestions
const COMPANY_PATTERNS = {
  suffixes: ['Inc.', 'Corp', 'LLC', 'Technologies', 'Systems', 'Solutions', 'Labs', 'AI', 'Tech', 'Software', 'Digital', 'Analytics', 'Data', 'Cloud', 'Works', 'Hub', 'Studio', 'Group', 'Ventures'],
  prefixes: ['Meta', 'Super', 'Ultra', 'Smart', 'Auto', 'Pro', 'Max', 'Elite', 'Prime', 'Core', 'Apex', 'Alpha', 'Beta', 'Zeta', 'Quantum'],
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const field = searchParams.get('field');
    const query = searchParams.get('query');

    if (!field || !query) {
      return NextResponse.json(
        { success: false, message: 'Missing field or query parameter' },
        { status: 400 }
      );
    }

    const queryLower = query.toLowerCase();
    let suggestions: string[] = [];

    switch (field) {
      case 'competitors':
        // Search across all industry categories
        const allCompetitors = Object.values(INDUSTRY_DATA.competitors).flat();
        
        // Exact matches first
        const exactMatches = allCompetitors.filter(company => 
          company.toLowerCase().includes(queryLower)
        );
        
        // Generate smart suggestions based on query
        const smartSuggestions = [
          `${query} Inc.`,
          `${query} Technologies`,
          `${query} Solutions`,
          `${query} Labs`,
          `${query} AI`,
          `${query} Corp`,
          `${query} Systems`,
        ];
        
        // Combine and deduplicate
        suggestions = [...new Set([...exactMatches.slice(0, 3), ...smartSuggestions])].slice(0, 8);
        break;

      case 'technologies':
        // Filter technologies that match the query
        const matchingTech = INDUSTRY_DATA.technologies.filter(tech =>
          tech.toLowerCase().includes(queryLower)
        );
        
        // Add some smart suggestions if query is short
        if (query.length <= 3) {
          const techSuggestions = INDUSTRY_DATA.technologies.filter(tech =>
            tech.toLowerCase().startsWith(queryLower)
          );
          suggestions = [...new Set([...techSuggestions, ...matchingTech])].slice(0, 8);
        } else {
          suggestions = matchingTech.slice(0, 8);
        }
        break;

      case 'products':
        // Generate product suggestions
        const productSuggestions = INDUSTRY_DATA.products.map(suffix => `${query} ${suffix}`);
        const matchingProducts = INDUSTRY_DATA.products.filter(product =>
          product.toLowerCase().includes(queryLower)
        );
        
        suggestions = [...new Set([...matchingProducts, ...productSuggestions])].slice(0, 8);
        break;

      case 'markets':
        // Filter market segments
        const matchingMarkets = INDUSTRY_DATA.markets.filter(market =>
          market.toLowerCase().includes(queryLower)
        );
        
        suggestions = matchingMarkets.slice(0, 8);
        break;

      case 'partnerships':
        // Suggest well-known partner companies
        const partnerSuggestions = [
          'Microsoft', 'Google', 'Amazon', 'Salesforce', 'Oracle', 'SAP', 'Adobe',
          'IBM', 'Cisco', 'VMware', 'Slack', 'Zoom', 'HubSpot', 'Zendesk',
        ].filter(partner => partner.toLowerCase().includes(queryLower));
        
        suggestions = partnerSuggestions.slice(0, 8);
        break;

      case 'advantages':
        // Suggest competitive advantages
        const advantageSuggestions = [
          'Patent-protected technology',
          'First-mover advantage',
          'Network effects',
          'Exclusive partnerships',
          'Proprietary data',
          'Superior user experience',
          'Cost leadership',
          'Brand recognition',
          'Regulatory compliance',
          'Technical expertise',
        ].filter(advantage => advantage.toLowerCase().includes(queryLower));
        
        suggestions = advantageSuggestions.slice(0, 8);
        break;

      default:
        // Generic suggestions
        suggestions = [
          `${query} Solution`,
          `${query} Platform`,
          `${query} System`,
          `${query} Service`,
        ];
    }

    // Add intelligent context-based suggestions
    if (suggestions.length < 5) {
      // Fill with more creative suggestions based on query patterns
      const creativeSuggestions = generateCreativeSuggestions(query, field);
      suggestions = [...suggestions, ...creativeSuggestions].slice(0, 8);
    }

    // Remove duplicates and empty entries
    suggestions = [...new Set(suggestions)].filter(s => s.trim().length > 0);

    return NextResponse.json(suggestions, { status: 200 });
  } catch (error: any) {
    console.error('Error generating autocomplete suggestions:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to generate suggestions' },
      { status: 500 }
    );
  }
}

function generateCreativeSuggestions(query: string, field: string): string[] {
  const suggestions: string[] = [];
  
  switch (field) {
    case 'competitors':
      // Generate variations with common company suffixes
      COMPANY_PATTERNS.suffixes.forEach(suffix => {
        if (Math.random() > 0.7) { // Only add some randomly for variety
          suggestions.push(`${query} ${suffix}`);
        }
      });
      break;
      
    case 'technologies':
      // Add version numbers and popular combinations
      if (query.toLowerCase().includes('js') || query.toLowerCase().includes('javascript')) {
        suggestions.push('Node.js', 'React.js', 'Vue.js', 'Next.js');
      }
      if (query.toLowerCase().includes('python')) {
        suggestions.push('Django', 'Flask', 'FastAPI', 'PyTorch');
      }
      if (query.toLowerCase().includes('cloud')) {
        suggestions.push('AWS Lambda', 'Google Cloud Functions', 'Azure Functions');
      }
      break;
      
    case 'products':
      // Add industry-specific product types
      const productTypes = ['API', 'SDK', 'Platform', 'Dashboard', 'Analytics', 'Automation'];
      productTypes.forEach(type => {
        suggestions.push(`${query} ${type}`);
      });
      break;
  }
  
  return suggestions.slice(0, 5); // Limit creative suggestions
}