'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  Target, Fish, ChevronRight, Building2, Users, TrendingUp, DollarSign, Globe, Zap,
  Plus, X, Lightbulb, Shield, Eye, Bell, Settings, CheckCircle, AlertTriangle,
  Brain, Network, Radar, Database, Search, Bot, Activity, Briefcase, Award
} from 'lucide-react';

type Step = 'company' | 'market' | 'intelligence' | 'team' | 'monitoring' | 'review';

interface CompanyInfo {
  // Basic Company Info
  name: string;
  industry: string;
  stage: string;
  country: string;
  teamSize: string;
  website: string;
  description: string;
  
  // Market Context
  competitors: string[];
  targetMarkets: string[];
  businessModel: string;
  keyProducts: string[];
  technologies: string[];
  valueProposition: string;
  
  // Financial & Growth
  revenue: string;
  growth: string;
  customers: string;
  fundingHistory: Array<{
    round: string;
    amount: string;
    date: string;
    investors: string[];
  }>;
  
  // Strategic Intelligence
  competitiveAdvantages: string[];
  threats: string[];
  opportunities: string[];
  
  // Team & Operations
  keyPersonnel: Array<{
    name: string;
    role: string;
    linkedIn?: string;
  }>;
  partnerships: string[];
  distributionChannels: string[];
  
  // Privacy & Compliance
  dataPrivacyLevel: 'public' | 'internal' | 'confidential';
  complianceRequirements: string[];
  
  // Social Media & Digital Presence
  socialMediaHandles: {
    twitter?: string;
    linkedin?: string;
    github?: string;
  };
  
  // Auto-monitoring Settings
  autoMonitoringSettings: {
    competitorTracking: boolean;
    marketTrends: boolean;
    fundingEvents: boolean;
    talentMovements: boolean;
    patentFilings: boolean;
    productLaunches: boolean;
    pricingChanges: boolean;
    newsMonitoring: boolean;
    socialSentiment: boolean;
    acquisitionTargets: boolean;
    regulatoryChanges: boolean;
    technologyTrends: boolean;
    alertFrequency: 'realtime' | 'daily' | 'weekly';
    alertChannels: ('email' | 'dashboard' | 'slack' | 'webhook')[];
    keywordAlerts: string[];
    competitorAlerts: string[];
    geographicFocus: string[];
  };
}

const INDUSTRIES = [
  'Technology/SaaS',
  'Artificial Intelligence/ML',
  'Healthcare/Biotech',
  'Finance/Fintech',
  'E-commerce/Retail',
  'Manufacturing/Industrial',
  'Energy/Clean Tech',
  'Education/EdTech',
  'Real Estate/PropTech',
  'Media/Entertainment',
  'Transportation/Logistics',
  'Food & Beverage',
  'Agriculture/AgTech',
  'Construction',
  'Legal/LegalTech',
  'HR/Recruiting',
  'Marketing/AdTech',
  'Gaming',
  'Security/CyberSec',
  'Other',
];

const STAGES = [
  'Pre-seed',
  'Seed',
  'Series A',
  'Series B',
  'Series C',
  'Series D+',
  'Pre-IPO',
  'Public',
  'Bootstrapped',
  'Acquired',
];

const TEAM_SIZES = [
  '1-5',
  '6-10',
  '11-25',
  '26-50',
  '51-100',
  '101-250',
  '251-500',
  '501-1000',
  '1001-5000',
  '5000+',
];

const BUSINESS_MODELS = [
  'SaaS/Subscription',
  'Marketplace',
  'E-commerce',
  'Enterprise Software',
  'Consumer App',
  'Platform',
  'Service Provider',
  'Hardware',
  'Advertising',
  'Freemium',
  'Usage-based',
  'License/IP',
  'Consulting',
  'Other',
];

const PRIVACY_LEVELS = [
  { value: 'public', label: 'Public - Visible to all users' },
  { value: 'internal', label: 'Internal - Visible to team members' },
  { value: 'confidential', label: 'Confidential - Restricted access' },
];

const ALERT_FREQUENCIES = [
  { value: 'realtime', label: 'Real-time (as they happen)' },
  { value: 'daily', label: 'Daily digest' },
  { value: 'weekly', label: 'Weekly summary' },
];

const ALERT_CHANNELS = [
  { value: 'email', label: 'Email', icon: '📧' },
  { value: 'dashboard', label: 'Dashboard', icon: '📊' },
  { value: 'slack', label: 'Slack', icon: '💬' },
  { value: 'webhook', label: 'Webhook', icon: '🔗' },
];

export default function RegisterPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [step, setStep] = useState<Step>('company');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [competitorSuggestions, setCompetitorSuggestions] = useState<string[]>([]);
  const [completionProgress, setCompletionProgress] = useState(0);
  const [currentInput, setCurrentInput] = useState('');
  const [inputField, setInputField] = useState('');
  
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>({
    // Basic Company Info
    name: '',
    industry: '',
    stage: '',
    country: '',
    teamSize: '',
    website: '',
    description: '',
    
    // Market Context
    competitors: [],
    targetMarkets: [],
    businessModel: '',
    keyProducts: [],
    technologies: [],
    valueProposition: '',
    
    // Financial & Growth
    revenue: '',
    growth: '',
    customers: '',
    fundingHistory: [],
    
    // Strategic Intelligence
    competitiveAdvantages: [],
    threats: [],
    opportunities: [],
    
    // Team & Operations
    keyPersonnel: [],
    partnerships: [],
    distributionChannels: [],
    
    // Privacy & Compliance
    dataPrivacyLevel: 'internal',
    complianceRequirements: [],
    
    // Social Media & Digital Presence
    socialMediaHandles: {},
    
    // Auto-monitoring Settings
    autoMonitoringSettings: {
      competitorTracking: true,
      marketTrends: true,
      fundingEvents: true,
      talentMovements: false,
      patentFilings: true,
      productLaunches: true,
      pricingChanges: true,
      newsMonitoring: true,
      socialSentiment: false,
      acquisitionTargets: true,
      regulatoryChanges: false,
      technologyTrends: true,
      alertFrequency: 'daily',
      alertChannels: ['email', 'dashboard'],
      keywordAlerts: [],
      competitorAlerts: [],
      geographicFocus: [],
    },
  });

  useEffect(() => {
    // If Clerk is not loaded yet, wait
    if (!isLoaded) return;
    
    // If user is not authenticated, redirect to signup with a message
    if (!user) {
      router.push('/signup?message=profile-setup-required');
      return;
    }
    
    // If user is authenticated, check if they already have a workspace
    // This prevents users from re-registering if they already completed setup
    checkExistingWorkspace();
  }, [isLoaded, user, router]);

  const checkExistingWorkspace = async () => {
    try {
      const response = await fetch('/api/workspaces');
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.workspace) {
          // User already has a workspace, redirect to dashboard
          router.push('/dashboard');
        }
      }
    } catch (error) {
      console.error('Error checking existing workspace:', error);
      // If there's an error, allow them to continue with registration
    }
  };

  // Calculate completion progress
  useEffect(() => {
    const calculateProgress = () => {
      const fields = [
        companyInfo.name, companyInfo.industry, companyInfo.stage, companyInfo.country,
        companyInfo.teamSize, companyInfo.description, companyInfo.valueProposition,
        companyInfo.businessModel,
      ];
      
      const arrayFields = [
        companyInfo.competitors, companyInfo.targetMarkets, companyInfo.keyProducts,
        companyInfo.technologies,
      ];
      
      let completed = 0;
      let total = fields.length + arrayFields.length;
      
      fields.forEach(field => {
        if (field && field.trim()) completed++;
      });
      
      arrayFields.forEach(arr => {
        if (arr && arr.length > 0) completed++;
      });
      
      setCompletionProgress(Math.round((completed / total) * 100));
    };
    
    calculateProgress();
  }, [companyInfo]);

  const validateStep = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 'company') {
      if (!companyInfo.name.trim()) newErrors.name = 'Company name is required';
      if (!companyInfo.industry) newErrors.industry = 'Please select an industry';
      if (!companyInfo.stage) newErrors.stage = 'Please select your stage';
      if (!companyInfo.country.trim()) newErrors.country = 'Country is required';
      if (!companyInfo.teamSize) newErrors.teamSize = 'Please select team size';
      if (companyInfo.website && !isValidUrl(companyInfo.website)) {
        newErrors.website = 'Please enter a valid URL';
      }
    }

    if (step === 'market') {
      if (!companyInfo.description.trim()) {
        newErrors.description = 'Please describe your company';
      }
      if (!companyInfo.valueProposition.trim()) {
        newErrors.valueProposition = 'Please describe your value proposition';
      }
      if (!companyInfo.businessModel) {
        newErrors.businessModel = 'Please select your business model';
      }
    }

    if (step === 'intelligence') {
      if (companyInfo.competitors.length === 0) {
        newErrors.competitors = 'Please add at least one competitor for intelligence gathering';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (url: string): boolean => {
    try {
      new URL(url.startsWith('http') ? url : `https://${url}`);
      return true;
    } catch {
      return false;
    }
  };

  const handleNext = () => {
    if (validateStep()) {
      const steps: Step[] = ['company', 'market', 'intelligence', 'team', 'monitoring', 'review'];
      const currentIndex = steps.indexOf(step);
      if (currentIndex < steps.length - 1) {
        setStep(steps[currentIndex + 1]);
      }
    }
  };

  const handleBack = () => {
    const steps: Step[] = ['company', 'market', 'intelligence', 'team', 'monitoring', 'review'];
    const currentIndex = steps.indexOf(step);
    if (currentIndex > 0) {
      setStep(steps[currentIndex - 1]);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;

    setIsSubmitting(true);

    try {
      // Create workspace with enhanced company profile
      const response = await fetch('/api/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...companyInfo,
          // Ensure proper data format
          competitors: companyInfo.competitors,
          keyProducts: companyInfo.keyProducts,
          technologies: companyInfo.technologies,
          targetMarkets: companyInfo.targetMarkets,
          // Add completion tracking
          profileCompleteness: completionProgress,
          autoMonitoringEnabled: true,
          createdAt: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create workspace');
      }

      // Initialize auto-monitoring systems
      await fetch('/api/monitoring/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyId: (await response.json()).companyId,
          settings: companyInfo.autoMonitoringSettings,
        }),
      });

      // Redirect to dashboard with collection status
      router.push('/dashboard?onboarding=complete&collection=starting');
    } catch (error) {
      console.error('Error creating workspace:', error);
      setErrors({ submit: 'Failed to create workspace. Please try again.' });
      setIsSubmitting(false);
    }
  };

  const handleAutoComplete = async (value: string, field: string) => {
    setCurrentInput(value);
    setInputField(field);
    
    if (value.length > 2) {
      try {
        // Simulate API call for intelligent suggestions
        const response = await fetch(`/api/autocomplete?field=${field}&query=${encodeURIComponent(value)}`);
        if (response.ok) {
          const suggestions = await response.json();
          setCompetitorSuggestions(suggestions);
        } else {
          // Fallback suggestions
          const fallbackSuggestions = generateFallbackSuggestions(value, field);
          setCompetitorSuggestions(fallbackSuggestions);
        }
        setShowAutocomplete(true);
      } catch {
        // Generate smart fallback suggestions
        const fallbackSuggestions = generateFallbackSuggestions(value, field);
        setCompetitorSuggestions(fallbackSuggestions);
        setShowAutocomplete(true);
      }
    } else {
      setShowAutocomplete(false);
    }
  };

  const generateFallbackSuggestions = (value: string, field: string): string[] => {
    if (field === 'competitors') {
      return [
        `${value} Inc.`,
        `${value} Technologies`,
        `${value} Solutions`,
        `${value} Labs`,
        `${value} Corp`,
      ];
    }
    if (field === 'technologies') {
      const techSuffixes = ['React', 'Node.js', 'Python', 'API', 'Cloud', 'AI'];
      return techSuffixes.filter(tech => 
        tech.toLowerCase().includes(value.toLowerCase())
      );
    }
    if (field === 'products') {
      return [
        `${value} Platform`,
        `${value} Suite`,
        `${value} Pro`,
        `${value} Enterprise`,
        `${value} Cloud`,
      ];
    }
    return [];
  };

  const addArrayItem = (field: keyof CompanyInfo, value: string) => {
    if (!value.trim()) return;
    
    const currentArray = companyInfo[field] as string[];
    if (!currentArray.includes(value.trim())) {
      setCompanyInfo({
        ...companyInfo,
        [field]: [...currentArray, value.trim()],
      });
    }
    setShowAutocomplete(false);
  };

  const removeArrayItem = (field: keyof CompanyInfo, index: number) => {
    const currentArray = companyInfo[field] as string[];
    setCompanyInfo({
      ...companyInfo,
      [field]: currentArray.filter((_, i) => i !== index),
    });
  };

  const selectSuggestion = (suggestion: string) => {
    if (inputField === 'competitors') {
      addArrayItem('competitors', suggestion);
    } else if (inputField === 'technologies') {
      addArrayItem('technologies', suggestion);
    } else if (inputField === 'products') {
      addArrayItem('keyProducts', suggestion);
    }
    setCurrentInput('');
  };

  const updateField = (field: keyof CompanyInfo, value: any) => {
    setCompanyInfo({ ...companyInfo, [field]: value });
    if (errors[field as string]) {
      setErrors({ ...errors, [field as string]: undefined });
    }
  };

  const updateNestedField = (parentField: keyof CompanyInfo, childField: string, value: any) => {
    const parent = companyInfo[parentField] as any;
    setCompanyInfo({
      ...companyInfo,
      [parentField]: { ...parent, [childField]: value },
    });
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <div className="text-center">
          <div className="w-8 h-8 bg-periwinkle rounded-card flex items-center justify-center mx-auto mb-3 animate-pulse">
            <Fish className="w-4 h-4 text-white" />
          </div>
          <div className="text-ink-500">Loading...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper">
        <div className="text-center max-w-md">
          <div className="w-12 h-12 bg-periwinkle rounded-card flex items-center justify-center mx-auto mb-4">
            <Fish className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-xl font-semibold text-ink-900 mb-2">Sign Up Required</h2>
          <p className="text-ink-600 mb-6">
            You need to create an account before setting up your company profile. 
            Don't worry - it only takes a minute!
          </p>
          <Link 
            href="/signup" 
            className="inline-flex items-center gap-2 bg-periwinkle hover:bg-periwinkle/90 text-white px-6 py-3 rounded-card font-medium transition-colors"
          >
            Create Account
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const stepTitles = {
    company: 'Company Information',
    market: 'Market & Business Model',
    intelligence: 'Competitive Intelligence',
    team: 'Team & Operations',
    monitoring: 'Auto-Monitoring Setup',
    review: 'Review & Complete',
  };

  const stepDescriptions = {
    company: 'Basic details about your organization',
    market: 'Your business model and market context',
    intelligence: 'Competitors and strategic positioning',
    team: 'Key personnel and partnerships',
    monitoring: 'Configure automatic completion detection',
    review: 'Review your profile and complete setup',
  };

  return (
    <div className="min-h-screen flex bg-paper">
      {/* Left panel - Registration form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-lg">
          <div className="mb-10">
            <Link href="/" className="flex items-center gap-2 mb-8">
              <div className="w-8 h-8 bg-periwinkle rounded-card flex items-center justify-center">
                <Fish className="w-4 h-4 text-white" />
              </div>
              <span className="font-sans font-semibold text-lg text-ink-800">Blue Ocean</span>
            </Link>
            <h1 className="font-sans text-3xl font-semibold text-ink-900 mb-2">
              {stepTitles[step]}
            </h1>
            <p className="text-sm text-ink-500 mb-4">
              {stepDescriptions[step]}
            </p>
            
            {/* Completion Progress */}
            <div className="bg-ink-50 border border-ink-200 rounded-card p-3 mb-6">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-ink-600">Profile Completion</span>
                <span className="font-medium text-ink-900">{completionProgress}%</span>
              </div>
              <div className="w-full bg-ink-200 rounded-full h-2">
                <div 
                  className="bg-periwinkle h-2 rounded-full transition-all duration-300"
                  style={{ width: `${completionProgress}%` }}
                />
              </div>
              {completionProgress >= 80 && (
                <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Great! Your profile is comprehensive for AI agents
                </p>
              )}
            </div>
          </div>

          {/* Step Progress indicator */}
          <div className="flex items-center gap-2 mb-8">
            {(['company', 'market', 'intelligence', 'team', 'monitoring', 'review'] as Step[]).map((s, idx) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    step === s || (idx < ['company', 'market', 'intelligence', 'team', 'monitoring', 'review'].indexOf(step))
                      ? 'bg-periwinkle'
                      : 'bg-ink-200'
                  }`}
                />
                {idx < 5 && <div className="w-1" />}
              </div>
            ))}
          </div>

          <div className="space-y-5">
            {step === 'company' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">
                    <Building2 className="w-4 h-4 inline mr-1.5" />
                    Company Name *
                  </label>
                  <input
                    type="text"
                    value={companyInfo.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                    placeholder="Acme Inc."
                  />
                  {errors.name && (
                    <p className="text-red-600 text-xs mt-1">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">
                    Industry *
                  </label>
                  <select
                    value={companyInfo.industry}
                    onChange={(e) => updateField('industry', e.target.value)}
                    className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                  >
                    <option value="">Select industry</option>
                    {INDUSTRIES.map((industry) => (
                      <option key={industry} value={industry}>
                        {industry}
                      </option>
                    ))}
                  </select>
                  {errors.industry && (
                    <p className="text-red-600 text-xs mt-1">{errors.industry}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-ink-700 mb-1.5">
                      Stage *
                    </label>
                    <select
                      value={companyInfo.stage}
                      onChange={(e) => updateField('stage', e.target.value)}
                      className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                    >
                      <option value="">Select stage</option>
                      {STAGES.map((stage) => (
                        <option key={stage} value={stage}>
                          {stage}
                        </option>
                      ))}
                    </select>
                    {errors.stage && (
                      <p className="text-red-600 text-xs mt-1">{errors.stage}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-ink-700 mb-1.5">
                      <Users className="w-4 h-4 inline mr-1.5" />
                      Team Size *
                    </label>
                    <select
                      value={companyInfo.teamSize}
                      onChange={(e) => updateField('teamSize', e.target.value)}
                      className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                    >
                      <option value="">Select size</option>
                      {TEAM_SIZES.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                    {errors.teamSize && (
                      <p className="text-red-600 text-xs mt-1">{errors.teamSize}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-ink-700 mb-1.5">
                      <Globe className="w-4 h-4 inline mr-1.5" />
                      Country *
                    </label>
                    <input
                      type="text"
                      value={companyInfo.country}
                      onChange={(e) => updateField('country', e.target.value)}
                      className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                      placeholder="United States"
                    />
                    {errors.country && (
                      <p className="text-red-600 text-xs mt-1">{errors.country}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-ink-700 mb-1.5">
                      Website
                    </label>
                    <input
                      type="url"
                      value={companyInfo.website}
                      onChange={(e) => updateField('website', e.target.value)}
                      className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                      placeholder="https://acme.com"
                    />
                    {errors.website && (
                      <p className="text-red-600 text-xs mt-1">{errors.website}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">
                    Company Description *
                  </label>
                  <textarea
                    value={companyInfo.description}
                    onChange={(e) => updateField('description', e.target.value)}
                    rows={4}
                    className="w-full rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                    placeholder="Describe what your company does, your value proposition, and what makes you unique..."
                  />
                  {errors.description && (
                    <p className="text-red-600 text-xs mt-1">{errors.description}</p>
                  )}
                </div>
              </>
            )}

            {step === 'market' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">
                    <Lightbulb className="w-4 h-4 inline mr-1.5" />
                    Value Proposition *
                  </label>
                  <textarea
                    value={companyInfo.valueProposition}
                    onChange={(e) => updateField('valueProposition', e.target.value)}
                    rows={3}
                    className="w-full rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                    placeholder="What unique value do you provide to customers? How do you solve their problems better than alternatives?"
                  />
                  {errors.valueProposition && (
                    <p className="text-red-600 text-xs mt-1">{errors.valueProposition}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">
                    Business Model *
                  </label>
                  <select
                    value={companyInfo.businessModel}
                    onChange={(e) => updateField('businessModel', e.target.value)}
                    className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                  >
                    <option value="">Select business model</option>
                    {BUSINESS_MODELS.map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                  </select>
                  {errors.businessModel && (
                    <p className="text-red-600 text-xs mt-1">{errors.businessModel}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">
                    Key Products/Services
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={currentInput}
                      onChange={(e) => {
                        setCurrentInput(e.target.value);
                        handleAutoComplete(e.target.value, 'products');
                      }}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addArrayItem('keyProducts', currentInput);
                          setCurrentInput('');
                        }
                      }}
                      className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2 pr-10"
                      placeholder="Type a product name and press Enter"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        addArrayItem('keyProducts', currentInput);
                        setCurrentInput('');
                      }}
                      className="absolute right-2 top-2 text-ink-500 hover:text-periwinkle"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    {showAutocomplete && competitorSuggestions.length > 0 && inputField === 'products' && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-ink-200 rounded-card shadow-lg">
                        {competitorSuggestions.map((suggestion, idx) => (
                          <button
                            key={idx}
                            onMouseDown={() => selectSuggestion(suggestion)}
                            className="w-full text-left px-3 py-2 text-sm hover:bg-ink-50 first:rounded-t-card last:rounded-b-card"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {companyInfo.keyProducts.map((product, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-periwinkle/10 text-periwinkle text-xs rounded-full"
                      >
                        {product}
                        <button
                          type="button"
                          onClick={() => removeArrayItem('keyProducts', idx)}
                          className="hover:bg-periwinkle/20 rounded-full p-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">
                    Technologies Used
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={currentInput}
                      onChange={(e) => {
                        setCurrentInput(e.target.value);
                        handleAutoComplete(e.target.value, 'technologies');
                      }}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addArrayItem('technologies', currentInput);
                          setCurrentInput('');
                        }
                      }}
                      className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2 pr-10"
                      placeholder="e.g., React, Python, AWS (press Enter to add)"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        addArrayItem('technologies', currentInput);
                        setCurrentInput('');
                      }}
                      className="absolute right-2 top-2 text-ink-500 hover:text-periwinkle"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {companyInfo.technologies.map((tech, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                      >
                        {tech}
                        <button
                          type="button"
                          onClick={() => removeArrayItem('technologies', idx)}
                          className="hover:bg-blue-200 rounded-full p-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-ink-700 mb-1.5">
                      <DollarSign className="w-4 h-4 inline mr-1.5" />
                      Annual Revenue
                    </label>
                    <input
                      type="text"
                      value={companyInfo.revenue}
                      onChange={(e) => updateField('revenue', e.target.value)}
                      className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                      placeholder="e.g., $2.5M"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-ink-700 mb-1.5">
                      <TrendingUp className="w-4 h-4 inline mr-1.5" />
                      Growth Rate
                    </label>
                    <input
                      type="text"
                      value={companyInfo.growth}
                      onChange={(e) => updateField('growth', e.target.value)}
                      className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                      placeholder="e.g., +45%"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">
                    <Zap className="w-4 h-4 inline mr-1.5" />
                    Customer Count
                  </label>
                  <input
                    type="text"
                    value={companyInfo.customers}
                    onChange={(e) => updateField('customers', e.target.value)}
                    className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                    placeholder="e.g., 1,247"
                  />
                </div>
              </>
            )}

            {step === 'intelligence' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">
                    <Radar className="w-4 h-4 inline mr-1.5" />
                    Key Competitors *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={currentInput}
                      onChange={(e) => {
                        setCurrentInput(e.target.value);
                        handleAutoComplete(e.target.value, 'competitors');
                      }}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addArrayItem('competitors', currentInput);
                          setCurrentInput('');
                        }
                      }}
                      className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2 pr-10"
                      placeholder="Start typing competitor names..."
                    />
                    <button
                      type="button"
                      onClick={() => {
                        addArrayItem('competitors', currentInput);
                        setCurrentInput('');
                      }}
                      className="absolute right-2 top-2 text-ink-500 hover:text-periwinkle"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    {showAutocomplete && competitorSuggestions.length > 0 && inputField === 'competitors' && (
                      <div className="absolute z-10 w-full mt-1 bg-white border border-ink-200 rounded-card shadow-lg">
                        {competitorSuggestions.map((suggestion, idx) => (
                          <button
                            key={idx}
                            onMouseDown={() => selectSuggestion(suggestion)}
                            className="w-full text-left px-3 py-2 text-sm hover:bg-ink-50 first:rounded-t-card last:rounded-b-card"
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {companyInfo.competitors.map((competitor, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full"
                      >
                        {competitor}
                        <button
                          type="button"
                          onClick={() => removeArrayItem('competitors', idx)}
                          className="hover:bg-red-200 rounded-full p-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-ink-500 mt-1">
                    Our agents will continuously monitor these companies for strategic intelligence
                  </p>
                  {errors.competitors && (
                    <p className="text-red-600 text-xs mt-1">{errors.competitors}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">
                    Target Markets
                  </label>
                  <input
                    type="text"
                    value={currentInput}
                    onChange={(e) => setCurrentInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addArrayItem('targetMarkets', currentInput);
                        setCurrentInput('');
                      }
                    }}
                    className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                    placeholder="e.g., Enterprise SaaS, SMB Healthcare (press Enter to add)"
                  />
                  <div className="flex flex-wrap gap-2 mt-2">
                    {companyInfo.targetMarkets.map((market, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full"
                      >
                        {market}
                        <button
                          type="button"
                          onClick={() => removeArrayItem('targetMarkets', idx)}
                          className="hover:bg-green-200 rounded-full p-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </>
            )}

            {step === 'team' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">
                    <Briefcase className="w-4 h-4 inline mr-1.5" />
                    Key Personnel
                  </label>
                  <p className="text-xs text-ink-500 mb-3">
                    Add key team members for talent intelligence and network mapping
                  </p>
                  <div className="space-y-3">
                    {companyInfo.keyPersonnel.map((person, idx) => (
                      <div key={idx} className="p-3 border border-ink-200 rounded-card bg-ink-50">
                        <div className="flex items-start justify-between">
                          <div className="flex-1 grid grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={person.name}
                              onChange={(e) => {
                                const updated = [...companyInfo.keyPersonnel];
                                updated[idx].name = e.target.value;
                                updateField('keyPersonnel', updated);
                              }}
                              className="h-8 rounded border border-ink-200 bg-white px-2 py-1 text-xs"
                              placeholder="Full name"
                            />
                            <input
                              type="text"
                              value={person.role}
                              onChange={(e) => {
                                const updated = [...companyInfo.keyPersonnel];
                                updated[idx].role = e.target.value;
                                updateField('keyPersonnel', updated);
                              }}
                              className="h-8 rounded border border-ink-200 bg-white px-2 py-1 text-xs"
                              placeholder="Role/Title"
                            />
                            <input
                              type="url"
                              value={person.linkedIn || ''}
                              onChange={(e) => {
                                const updated = [...companyInfo.keyPersonnel];
                                updated[idx].linkedIn = e.target.value;
                                updateField('keyPersonnel', updated);
                              }}
                              className="h-8 rounded border border-ink-200 bg-white px-2 py-1 text-xs col-span-2"
                              placeholder="LinkedIn URL (optional)"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const updated = companyInfo.keyPersonnel.filter((_, i) => i !== idx);
                              updateField('keyPersonnel', updated);
                            }}
                            className="ml-2 text-red-500 hover:text-red-700"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        updateField('keyPersonnel', [
                          ...companyInfo.keyPersonnel,
                          { name: '', role: '', linkedIn: '' }
                        ]);
                      }}
                      className="w-full h-10 border-2 border-dashed border-ink-300 rounded-card text-ink-500 hover:border-periwinkle hover:text-periwinkle transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Team Member
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">
                    <Shield className="w-4 h-4 inline mr-1.5" />
                    Data Privacy Level
                  </label>
                  <select
                    value={companyInfo.dataPrivacyLevel}
                    onChange={(e) => updateField('dataPrivacyLevel', e.target.value as any)}
                    className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                  >
                    {PRIVACY_LEVELS.map((level) => (
                      <option key={level.value} value={level.value}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-ink-500 mt-1">
                    Controls how much information is shared with AI agents and other users
                  </p>
                </div>
              </>
            )}

            {step === 'monitoring' && (
              <>
                <div className="p-4 bg-periwinkle/5 border border-periwinkle/20 rounded-card mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Bot className="w-5 h-5 text-periwinkle" />
                    <h3 className="font-sans font-semibold text-ink-900">
                      Automatic Completion Detection System
                    </h3>
                  </div>
                  <p className="text-sm text-ink-600">
                    Configure how our AI agents monitor your competitive landscape and detect market opportunities automatically.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-3">
                    <Activity className="w-4 h-4 inline mr-1.5" />
                    Monitoring Categories
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { key: 'competitorTracking', label: 'Competitor Tracking', icon: '🎯' },
                      { key: 'marketTrends', label: 'Market Trends', icon: '📊' },
                      { key: 'fundingEvents', label: 'Funding Events', icon: '💰' },
                      { key: 'productLaunches', label: 'Product Launches', icon: '🚀' },
                      { key: 'pricingChanges', label: 'Pricing Changes', icon: '💲' },
                      { key: 'newsMonitoring', label: 'News Monitoring', icon: '📰' },
                      { key: 'patentFilings', label: 'Patent Filings', icon: '📋' },
                      { key: 'acquisitionTargets', label: 'M&A Activity', icon: '🤝' },
                      { key: 'technologyTrends', label: 'Tech Trends', icon: '⚡' },
                      { key: 'regulatoryChanges', label: 'Regulatory Changes', icon: '⚖️' },
                    ].map((category) => (
                      <label key={category.key} className="flex items-center gap-3 p-3 border border-ink-200 rounded-card hover:bg-ink-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={companyInfo.autoMonitoringSettings[category.key as keyof typeof companyInfo.autoMonitoringSettings] as boolean}
                          onChange={(e) => {
                            updateNestedField('autoMonitoringSettings', category.key, e.target.checked);
                          }}
                          className="w-4 h-4 text-periwinkle border-ink-300 rounded focus:ring-periwinkle"
                        />
                        <span className="text-sm">{category.icon}</span>
                        <span className="text-sm font-medium text-ink-700">{category.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">
                    <Bell className="w-4 h-4 inline mr-1.5" />
                    Alert Frequency
                  </label>
                  <select
                    value={companyInfo.autoMonitoringSettings.alertFrequency}
                    onChange={(e) => updateNestedField('autoMonitoringSettings', 'alertFrequency', e.target.value)}
                    className="w-full h-10 rounded-card border border-ink-200 bg-white px-3 py-2 text-sm font-sans text-ink-900 focus:outline-none focus:ring-2 focus:ring-periwinkle focus:ring-offset-2"
                  >
                    {ALERT_FREQUENCIES.map((freq) => (
                      <option key={freq.value} value={freq.value}>
                        {freq.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-3">
                    Alert Channels
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {ALERT_CHANNELS.map((channel) => (
                      <label key={channel.value} className="flex items-center gap-3 p-3 border border-ink-200 rounded-card hover:bg-ink-50 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={companyInfo.autoMonitoringSettings.alertChannels.includes(channel.value as any)}
                          onChange={(e) => {
                            const current = companyInfo.autoMonitoringSettings.alertChannels;
                            if (e.target.checked) {
                              updateNestedField('autoMonitoringSettings', 'alertChannels', [...current, channel.value]);
                            } else {
                              updateNestedField('autoMonitoringSettings', 'alertChannels', current.filter(c => c !== channel.value));
                            }
                          }}
                          className="w-4 h-4 text-periwinkle border-ink-300 rounded focus:ring-periwinkle"
                        />
                        <span className="text-sm">{channel.icon}</span>
                        <span className="text-sm font-medium text-ink-700">{channel.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}

            {step === 'review' && (
              <div className="space-y-6">
                <div className="p-4 bg-green-50 border border-green-200 rounded-card">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <h3 className="font-sans font-semibold text-green-900">
                      Profile Complete ({completionProgress}%)
                    </h3>
                  </div>
                  <p className="text-sm text-green-700">
                    Your comprehensive company profile will enable our AI agents to provide highly targeted competitive intelligence and market insights.
                  </p>
                </div>

                <div className="grid gap-4">
                  <div className="p-3 border border-ink-200 rounded-card">
                    <h4 className="font-medium text-ink-900 mb-2">Company Overview</h4>
                    <div className="text-sm text-ink-600 space-y-1">
                      <p><span className="font-medium">Name:</span> {companyInfo.name}</p>
                      <p><span className="font-medium">Industry:</span> {companyInfo.industry}</p>
                      <p><span className="font-medium">Stage:</span> {companyInfo.stage}</p>
                      <p><span className="font-medium">Team Size:</span> {companyInfo.teamSize}</p>
                    </div>
                  </div>

                  {companyInfo.competitors.length > 0 && (
                    <div className="p-3 border border-ink-200 rounded-card">
                      <h4 className="font-medium text-ink-900 mb-2">Intelligence Targets</h4>
                      <div className="flex flex-wrap gap-1">
                        {companyInfo.competitors.slice(0, 5).map((competitor, idx) => (
                          <span key={idx} className="inline-flex items-center px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">
                            {competitor}
                          </span>
                        ))}
                        {companyInfo.competitors.length > 5 && (
                          <span className="text-xs text-ink-500">+{companyInfo.competitors.length - 5} more</span>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="p-3 border border-ink-200 rounded-card">
                    <h4 className="font-medium text-ink-900 mb-2">Auto-Monitoring</h4>
                    <div className="text-sm text-ink-600">
                      <p className="mb-1">
                        <span className="font-medium">Alert Frequency:</span> {companyInfo.autoMonitoringSettings.alertFrequency}
                      </p>
                      <p>
                        <span className="font-medium">Active Categories:</span> {
                          Object.entries(companyInfo.autoMonitoringSettings)
                            .filter(([key, value]) => typeof value === 'boolean' && value)
                            .length
                        } monitoring systems enabled
                      </p>
                    </div>
                  </div>
                </div>

                {errors.submit && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-card">
                    <p className="text-red-700 text-sm">{errors.submit}</p>
                  </div>
                )}
              </div>
            )}</div>

          {/* Navigation buttons */}
          <div className="flex gap-3 pt-6">
            {step !== 'company' && (
              <button
                type="button"
                onClick={handleBack}
                className="flex-1 h-10 px-4 border border-ink-200 rounded-card text-sm font-medium text-ink-700 hover:bg-ink-50 transition-colors"
              >
                Back
              </button>
            )}
            {step !== 'review' ? (
              <button
                type="button"
                onClick={handleNext}
                className="flex-1 h-10 px-4 bg-periwinkle hover:bg-periwinkle/90 text-white rounded-card text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="flex-1 h-10 px-4 bg-periwinkle hover:bg-periwinkle/90 text-white rounded-card text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Creating Workspace...' : 'Complete Setup'}
              </button>
            )}
          </div>

          <p className="text-center text-sm text-ink-500 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-periwinkle font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right panel - Feature highlight */}
      <div className="hidden lg:flex w-1/2 bg-ink-900 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 depth-lines opacity-20" />
        <div className="relative z-10 text-center px-12 max-w-lg">
          <div className="w-16 h-16 bg-periwinkle/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Brain className="w-8 h-8 text-periwinkle" />
          </div>
          <h2 className="font-sans text-2xl font-semibold text-white mb-4">
            AI Agents That Learn Your Business
          </h2>
          <p className="text-ink-300 text-lg mb-6">
            The more context you provide, the better our agents understand your market, competitors, and opportunities.
          </p>
          <div className="space-y-3 text-left text-sm text-ink-300">
            <div className="flex items-start">
              <div className="w-2 h-2 bg-periwinkle rounded-full mt-1.5 mr-3 flex-shrink-0" />
              <span>Continuous competitor monitoring with AI analysis</span>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-periwinkle rounded-full mt-1.5 mr-3 flex-shrink-0" />
              <span>Smart completion detection for market opportunities</span>
            </div>
            <div className="flex items-start">
              <div className="w-2 h-2 bg-periwinkle rounded-full mt-1.5 mr-3 flex-shrink-0" />
              <span>Personalized strategic intelligence reports</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}