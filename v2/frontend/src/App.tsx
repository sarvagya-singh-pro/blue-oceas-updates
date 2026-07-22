import { useState, useEffect, useRef } from 'react';
import { useUser, useAuth, useClerk, SignIn, SignUp } from '@clerk/clerk-react';
import {
  LayoutDashboard,
  ShieldAlert,
  TrendingUp,
  Coins,
  FishSymbol,
  Compass,
  MessageSquare,
  Building,
  LogOut,
  Terminal,
  RefreshCw,
  Send,
  Trash2,
  ChevronsRight,
  AlertTriangle,
  Users,
  Search,
  Briefcase,
  UserCheck,
  Bot,
  FlaskConical,
  FileText,
  BarChart3,
  Check,
  ArrowRight,
  Star
} from 'lucide-react';

// ==========================================
// Types & Interfaces
// ==========================================

interface Workspace {
  id: string;
  name: string;
  industry: string;
  stage: string;
  country: string;
  teamSize: string;
  revenue?: string;
  description?: string;
}

interface Competitor {
  id: string;
  name: string;
  domain: string;
  description: string;
  threatScore: number;
  growth: number;
  overview?: string;
  products?: string;
  pricing?: string;
  funding?: string;
  hiring?: string;
  news?: string;
  timelineEntries?: { date: string; title: string; type: string; description: string }[];
}

interface MarketTrend {
  id: string;
  trend: string;
  direction: 'rising' | 'falling' | 'stable';
  magnitude: 'high' | 'medium' | 'low';
  timeframe: string;
  implications_for_client: string;
}

interface FundingRound {
  id: string;
  companyName: string;
  roundType: string;
  amount: string;
  date: string;
  investors: string[];
  strategicImplications: string;
}

interface ThreatAlert {
  id: string;
  type: 'competitive' | 'market' | 'regulatory' | 'technology';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  source: string;
  competitor?: string;
  actionRequired: boolean;
  recommendations: string[];
}

interface MarketOpportunity {
  id: string;
  title: string;
  description: string;
  confidence: number;
  marketSize: string;
  difficulty: 'low' | 'medium' | 'high';
  timeframe: 'immediate' | 'short' | 'medium' | 'long';
  source: string;
  evidence: string[];
  recommendations: string[];
}

interface AgentLog {
  id: string;
  timestamp: string;
  agentName: string;
  type: 'info' | 'warning' | 'success' | 'error';
  message: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

interface CustomerProfile {
  id: string;
  personaName: string;
  roleType: string;
  demographics: string;
  painPoints: string[];
  resonanceDrivers: string[];
  buyingCriteria: string[];
}

interface ExecutiveBriefing {
  id: string;
  subject: string;
  summary: string;
  section1_threats: string;
  section2_opportunities: string;
  section3_recommendations: string;
}

interface StrategicReport {
  id: string;
  factors: { factor: string; clientScore: number; competitorScores: Record<string, number> }[];
  marketShareForecast: { name: string; share: number; trend: string }[];
}

interface DashboardMetrics {
  metrics: {
    totalCompetitors: number;
    avgThreatScore: number;
    totalThreats: number;
    criticalThreats: number;
    totalOpportunities: number;
    highConfidenceOpportunities: number;
    totalTrends: number;
    totalFundingRounds: number;
  } | null;
  latestFundingRound: FundingRound | null;
  latestOpportunity: MarketOpportunity | null;
  latestTrend: MarketTrend | null;
}

// ==========================================
// Inner App Component (with auth context)
// ==========================================

function MainApp() {
  const { isLoaded: userLoaded, getToken } = useAuth();
  const { user: clerkUser } = useUser();
  const { signOut } = useClerk();

  const user = clerkUser ? {
    id: clerkUser.id,
    email: clerkUser.primaryEmailAddress?.emailAddress || '',
    name: clerkUser.fullName || clerkUser.firstName || 'User',
    role: 'MEMBER' as const,
    organizationName: 'Clerk Sandbox',
    activeOrganizationId: clerkUser.id // use user ID as organization ID sync for simplicity
  } : null;

  const authLoading = !userLoaded;
  const logout = () => signOut();

  // Shadow the global fetch to inject Clerk auth headers automatically
  const fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    try {
      const token = await getToken();
      const headers = new Headers(init?.headers || {});
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return window.fetch(input, { ...init, headers });
    } catch (err) {
      console.error('Failed to append Clerk token:', err);
      return window.fetch(input, init);
    }
  };

  // Public Routing & App Navigation States
  const [currentRoute, setCurrentRoute] = useState<'landing' | 'pricing' | 'tos' | 'privacy' | 'app' | 'auth-login' | 'auth-register'>('landing');
  const [previewScenario, setPreviewScenario] = useState<'pricing' | 'funding' | 'vulnerability'>('pricing');

  const [activeTab, setActiveTab] = useState<
    | 'dashboard'
    | 'competitors'
    | 'market-intelligence'
    | 'trend-explorer'
    | 'opportunity-discovery'
    | 'threat-center'
    | 'customer-intelligence'
    | 'funding-intelligence'
    | 'ai-copilot'
    | 'strategy-simulator'
    | 'executive-briefings'
    | 'reports'
    | 'company-workspace'
    | 'system-dashboard'
  >('dashboard');
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [workspaceLoading, setWorkspaceLoading] = useState(true);

  // Onboarding Form States
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('Technology / SaaS');
  const [stage, setStage] = useState('Series A');
  const [country, setCountry] = useState('United States');
  const [teamSize, setTeamSize] = useState('11-50');
  const [revenue, setRevenue] = useState('$2.5M');
  const [description, setDescription] = useState('');
  const [knownCompetitors, setKnownCompetitors] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [fundingAmount, setFundingAmount] = useState('');
  const [techStack, setTechStack] = useState('');
  const [onboardingSubmitting, setOnboardingSubmitting] = useState(false);

  // Strategy Simulator & Search states
  const [trendSearch, setTrendSearch] = useState('');
  const [simulationScenario, setSimulationScenario] = useState('Competitor drops prices by 35%');
  const [simulationResult, setSimulationResult] = useState<string | null>(null);
  const [simulating, setSimulating] = useState(false);

  // Deep Data States
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [selectedCompetitor, setSelectedCompetitor] = useState<Competitor | null>(null);
  const [trends, setTrends] = useState<MarketTrend[]>([]);
  const [funding, setFunding] = useState<FundingRound[]>([]);
  const [threats, setThreats] = useState<ThreatAlert[]>([]);
  const [opportunities, setOpportunities] = useState<MarketOpportunity[]>([]);
  const [customerProfiles, setCustomerProfiles] = useState<CustomerProfile[]>([]);
  const [executiveBriefing, setExecutiveBriefing] = useState<ExecutiveBriefing | null>(null);
  const [strategicReport, setStrategicReport] = useState<StrategicReport | null>(null);
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatSending, setChatSending] = useState(false);
  const [reAnalyzing, setReAnalyzing] = useState(false);

  // Ref for logging scroll container
  const terminalScrollRef = useRef<HTMLDivElement>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Fetch Workspace details
  const fetchWorkspace = async () => {
    if (!user) return;
    try {
      const response = await fetch('/api/workspace');
      const data = await response.json();
      if (data && data.workspace) {
        setWorkspace(data.workspace);
        // Pre-fill edit settings form
        setCompanyName(data.workspace.name);
        setIndustry(data.workspace.industry);
        setStage(data.workspace.stage);
        setCountry(data.workspace.country);
        setTeamSize(data.workspace.teamSize);
        setRevenue(data.workspace.revenue || '');
        setDescription(data.workspace.description || '');
        setKnownCompetitors(data.workspace.knownCompetitors || '');
        setTargetAudience(data.workspace.targetAudience || '');
        setFundingAmount(data.workspace.fundingAmount || '');
        setTechStack(data.workspace.techStack || '');
      } else {
        setWorkspace(null);
      }
    } catch (err) {
      console.error('Failed to load workspace context:', err);
    } finally {
      setWorkspaceLoading(false);
    }
  };

  // Fetch dashboard aggregates & metrics
  const fetchDashboardMetrics = async () => {
    if (!workspace) return;
    try {
      const response = await fetch('/api/dashboard');
      const data = await response.json();
      setMetrics(data);
    } catch (err) {
      console.error('Error fetching dashboard aggregates:', err);
    }
  };

  // Fetch core modules
  const fetchCompetitors = async () => {
    if (!workspace) return;
    try {
      const res = await fetch('/api/competitors');
      const data = await res.json();
      setCompetitors(data.competitors || []);
    } catch (err) {
      console.error('Error fetching competitors:', err);
    }
  };

  const fetchTrends = async () => {
    if (!workspace) return;
    try {
      const res = await fetch('/api/trends');
      const data = await res.json();
      setTrends(data.trends || []);
    } catch (err) {
      console.error('Error fetching trends:', err);
    }
  };

  const fetchFunding = async () => {
    if (!workspace) return;
    try {
      const res = await fetch('/api/funding');
      const data = await res.json();
      setFunding(data.funding || []);
    } catch (err) {
      console.error('Error fetching funding:', err);
    }
  };

  const fetchThreats = async () => {
    if (!workspace) return;
    try {
      const res = await fetch('/api/threats');
      const data = await res.json();
      setThreats(data.threats || []);
    } catch (err) {
      console.error('Error fetching threats:', err);
    }
  };

  const fetchOpportunities = async () => {
    if (!workspace) return;
    try {
      const res = await fetch('/api/opportunities');
      const data = await res.json();
      setOpportunities(data.opportunities || []);
    } catch (err) {
      console.error('Error fetching opportunities:', err);
    }
  };

  const fetchLogs = async () => {
    if (!workspace) return;
    try {
      const res = await fetch('/api/logs');
      const data = await res.json();
      setLogs(data.logs || []);
    } catch (err) {
      console.error('Error fetching agent logs:', err);
    }
  };

  const fetchChatMessages = async () => {
    if (!workspace) return;
    try {
      const res = await fetch('/api/chat');
      const data = await res.json();
      setChatMessages(data.messages || []);
    } catch (err) {
      console.error('Error fetching chat history:', err);
    }
  };

  const fetchCustomerProfiles = async () => {
    if (!workspace) return;
    try {
      const res = await fetch('/api/customer-profiles');
      const data = await res.json();
      setCustomerProfiles(data.customerProfiles || []);
    } catch (err) {
      console.error('Error fetching customer profiles:', err);
    }
  };

  const fetchExecutiveBriefing = async () => {
    if (!workspace) return;
    try {
      const res = await fetch('/api/executive-briefings');
      const data = await res.json();
      setExecutiveBriefing(data.executiveBriefing || null);
    } catch (err) {
      console.error('Error fetching executive briefing:', err);
    }
  };

  const fetchStrategicReport = async () => {
    if (!workspace) return;
    try {
      const res = await fetch('/api/strategic-reports');
      const data = await res.json();
      setStrategicReport(data.strategicReport || null);
    } catch (err) {
      console.error('Error fetching strategic report:', err);
    }
  };

  // Run on load and after workspace updates
  useEffect(() => {
    if (user) {
      fetchWorkspace();
    }
  }, [user]);

  // Load all module data once workspace is active
  useEffect(() => {
    if (workspace) {
      fetchDashboardMetrics();
      fetchCompetitors();
      fetchTrends();
      fetchFunding();
      fetchThreats();
      fetchOpportunities();
      fetchCustomerProfiles();
      fetchExecutiveBriefing();
      fetchStrategicReport();
      fetchLogs();
      fetchChatMessages();
    }
  }, [workspace]);

  // Set up live orchestrator terminal polling ticker (polls every 3 seconds to update all strategic dashboard boards live)
  useEffect(() => {
    let interval: any;
    if (workspace) {
      interval = setInterval(() => {
        fetchLogs();
        fetchDashboardMetrics();
        fetchCustomerProfiles();
        fetchExecutiveBriefing();
        fetchStrategicReport();
        fetchCompetitors();
        fetchTrends();
        fetchFunding();
        fetchThreats();
        fetchOpportunities();
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [workspace]);

  // Scroll logging terminal down
  useEffect(() => {
    if (terminalScrollRef.current) {
      terminalScrollRef.current.scrollTop = terminalScrollRef.current.scrollHeight;
    }
  }, [logs]);

  // Scroll chat window down
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages]);



  // Handle Workspace Onboarding configuration
  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !industry.trim() || !stage.trim() || !country.trim() || !teamSize.trim()) {
      alert('Please fill in all core onboarding parameters');
      return;
    }

    setOnboardingSubmitting(true);
    try {
      const response = await fetch('/api/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: companyName,
          industry,
          stage,
          country,
          teamSize,
          revenue,
          description,
          knownCompetitors,
          targetAudience,
          fundingAmount,
          techStack
        })
      });

      const data = await response.json();
      if (response.ok && data.workspace) {
        setWorkspace(data.workspace);
        setActiveTab('dashboard');
      } else {
        alert(data.error || 'Failed to complete onboarding');
      }
    } catch (err) {
      console.error('Onboarding API error:', err);
      alert('Network communication failure during onboarding setup');
    } finally {
      setOnboardingSubmitting(false);
    }
  };

  // Handle manual Multi-Agent strategic refresh
  const triggerReAnalysis = async () => {
    if (reAnalyzing) return;
    setReAnalyzing(true);
    try {
      const res = await fetch('/api/workspace/re-analyze', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        alert('Strategic intelligence agents triggered. Review live status ticker on your dashboard!');
        fetchLogs();
      } else {
        alert(data.error || 'Re-analysis failed');
      }
    } catch {
      alert('Network failure triggering re-analysis');
    } finally {
      setReAnalyzing(false);
    }
  };

  // Run Strategic Game-Theoretic Simulation
  const handleRunSimulation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simulationScenario.trim()) return;

    setSimulating(true);
    setSimulationResult(null);
    try {
      const response = await fetch('/api/workspace/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: simulationScenario })
      });
      const data = await response.json();
      if (data && data.success) {
        setSimulationResult(data.simulationAnalysis);
      } else {
        setSimulationResult(`### ⚠️ Simulation Output Error\n\n${data.error || 'Failed to model scenario.'}`);
      }
    } catch (err) {
      console.error('Error running simulation:', err);
      setSimulationResult('### ⚠️ Connection Refused\n\nFailed to reach the strategic simulation engine port.');
    } finally {
      setSimulating(false);
    }
  };

  // Submit Executive Chat Message
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || chatSending) return;

    const currentInput = chatInput;
    setChatInput('');
    setChatSending(true);

    // Optimistically insert user message in local state
    const tempUserMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: currentInput,
      timestamp: new Date().toISOString()
    };
    setChatMessages((prev) => [...prev, tempUserMessage]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: currentInput })
      });

      const data = await response.json();
      if (response.ok && data.assistantMessage) {
        setChatMessages((prev) => [
          ...prev.filter((m) => m.id !== tempUserMessage.id), // replace optimism with actual db model
          data.userMessage,
          data.assistantMessage
        ]);
      } else {
        alert(data.error || 'Strategic copilot encountered a thinking blockage.');
      }
    } catch (err) {
      console.error('Chat error:', err);
      alert('Failed to transmit message to Copilot server.');
    } finally {
      setChatSending(false);
    }
  };

  const clearChatHistory = async () => {
    if (!confirm('Are you sure you want to clear your copilot conversation history?')) return;
    try {
      const response = await fetch('/api/chat', { method: 'DELETE' });
      if (response.ok) {
        setChatMessages([]);
      }
    } catch {
      alert('Failed to clear conversation logs.');
    }
  };

  // Redirect to app if signed in inside auth routes
  useEffect(() => {
    if (user && (currentRoute === 'auth-login' || currentRoute === 'auth-register')) {
      setCurrentRoute('app');
    }
  }, [user, currentRoute]);

  // ==========================================
  // Render Loading States
  // ==========================================

  if (authLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', width: '100vw', flexDirection: 'column', gap: '16px', backgroundColor: '#F6F5F1' }}>
        <RefreshCw style={{ animation: 'spin 1.5s linear infinite', color: '#4F46E5' }} size={40} />
        <h3 style={{ fontFamily: 'Outfit', fontWeight: 600, color: '#1A1815' }}>Verifying Security Session...</h3>
      </div>
    );
  }

  // ==========================================
  // Public Routing & Pages (Landing, Pricing, ToS, Privacy, Auth Login/Register)
  // ==========================================

 // ==========================================
// Public Routing & Pages (Landing, Pricing, ToS, Privacy, Auth Login/Register)
// ==========================================

// ==========================================
// Public Routing & Pages (Landing, Pricing, ToS, Privacy, Auth Login/Register)
// ==========================================

if (currentRoute !== 'app') {
  return (
    <div className="public-layout">
      {/* Public Navbar */}
      <header className="public-navbar">
        <button onClick={() => setCurrentRoute('landing')} style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
          <div className="brand-logo" style={{ margin: 0, height: '36px', width: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FishSymbol size={18} />
          </div>
          <span style={{ fontSize: '20px', fontFamily: 'var(--font-display)', fontWeight: 800, color: 'var(--ink-900)' }}>Blue Ocean</span>
        </button>

        <nav className="public-nav-links">
          <button onClick={() => setCurrentRoute('landing')} className={`public-nav-link ${currentRoute === 'landing' ? 'active' : ''}`}>Features</button>
          <button onClick={() => setCurrentRoute('pricing')} className={`public-nav-link ${currentRoute === 'pricing' ? 'active' : ''}`}>Pricing</button>
          <button onClick={() => setCurrentRoute('tos')} className={`public-nav-link ${currentRoute === 'tos' ? 'active' : ''}`}>Terms</button>
          <button onClick={() => setCurrentRoute('privacy')} className={`public-nav-link ${currentRoute === 'privacy' ? 'active' : ''}`}>Privacy</button>
          
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: '12px' }}>
              <button onClick={() => setCurrentRoute('app')} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                Go to Dashboard <ArrowRight size={14} style={{ marginLeft: '4px' }} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginLeft: '12px' }}>
              <button onClick={() => setCurrentRoute('auth-login')} className="public-nav-link" style={{ fontSize: '0.9rem' }}>Sign In</button>
              <button onClick={() => setCurrentRoute('auth-register')} className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>Start Free Trial</button>
            </div>
          )}
        </nav>
      </header>

      {/* Public Body Content */}
      <main style={{ flex: 1 }}>
        {currentRoute === 'landing' && (
          <div>
            {/* 1. Spacious Widescreen Split Hero Section */}
            <section className="editorial-hero">
              <div className="hero-left-content">
                
                <h1 className="editorial-hero-title">
                  Autonomous intelligence <span className="serif-italic">orchestrated</span> for competitive advantage.
                </h1>
                <p className="editorial-hero-subtitle">
                  Configure background agent grids that continuously scan competitor moves, synthesize high-confidence GTM playbooks, and simulate market payoffs in real-time.
                </p>
                <div className="editorial-hero-ctas">
                  <button onClick={() => setCurrentRoute(user ? 'app' : 'auth-register')} className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '0.95rem', fontWeight: 600 }}>
                    {user ? 'Open Corporate Workspace' : 'Launch Free Agent Scanner'}
                    <ChevronsRight size={18} style={{ marginLeft: '6px' }} />
                  </button>
                  <button onClick={() => setCurrentRoute('pricing')} className="btn btn-secondary" style={{ padding: '14px 28px', fontSize: '0.95rem', fontWeight: 600, border: '1px solid rgba(138,132,120,0.25)', backgroundColor: 'transparent' }}>
                    Review Subscriptions
                  </button>
                </div>
              </div>

              <div className="hero-right-visual">
                <div className="floating-canvas-container">
                  {/* Floating abstract geometrical neon-and-gold Fish illustration */}
                  <svg className="geometric-fish-art" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="fishGrad" x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#4673e5" />
                        <stop offset="50%" stopColor="#8B5CF6" />
                        <stop offset="100%" stopColor="#F59E0B" />
                      </linearGradient>
                      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="8" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                    </defs>
                    <path d="M100 40 L160 100 L100 160 L40 100 Z" fill="url(#fishGrad)" opacity="0.15" />
                    <path d="M100 60 L140 100 L100 140 L60 100 Z" fill="url(#fishGrad)" opacity="0.8" filter="url(#glow)" />
                    <path d="M40 100 L10 70 L25 100 L10 130 Z" fill="url(#fishGrad)" opacity="0.9" />
                    <path d="M100 60 L120 20 L110 60 Z" fill="#F59E0B" opacity="0.8" />
                    <path d="M100 140 L120 180 L110 140 Z" fill="#4673e5" opacity="0.8" />
                    <circle cx="125" cy="100" r="6" fill="#FFFFFF" />
                    <circle cx="125" cy="100" r="2" fill="#1A1815" />
                  </svg>

                  {/* Glass Panel 1: Scanner radar pulse */}
                  <div className="layered-glass-panel panel-scanner-radar">
                    <div className="radar-pulse-ring"></div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '9px', fontWeight: 700, color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>ORCHESTRATOR STATUS</span>
                      <span style={{ fontSize: '11px', fontWeight: 800, color: 'var(--ink-900)' }}>Scanning Competitors</span>
                    </div>
                  </div>

                  {/* Glass Panel 2: Live rolling logs ticker */}
                  <div className="layered-glass-panel panel-terminal-logs">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '4px' }}>
                      <span style={{ color: '#8a8478', fontSize: '8px', fontWeight: 600 }}>AGENT LOG FEED</span>
                      <span style={{ color: 'var(--ocean-teal)', fontSize: '8px', fontWeight: 700 }}>ACTIVE</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', height: '62px', overflow: 'hidden', textAlign: 'left' }}>
                      <div style={{ color: 'var(--ocean-teal)' }}>&gt; CompetitorSweeper matched delta</div>
                      <div style={{ color: '#f59e0b' }}>&gt; ScenarioSimulator running matrix</div>
                      <div style={{ color: '#dfdbd3' }}>&gt; BriefingAgent building memo</div>
                    </div>
                  </div>

                  {/* Glass Panel 3: Real-time payoff summary */}
                  <div className="layered-glass-panel panel-payoff-gauge">
                    <span style={{ fontSize: '8px', fontWeight: 700, color: 'var(--ink-500)', textTransform: 'uppercase' }}>SIMULATION PAYOFF</span>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                      <span style={{ fontSize: '18px', fontWeight: 800, color: 'var(--ink-900)' }}>+18.4%</span>
                      <span style={{ fontSize: '9px', color: 'var(--ocean-teal)', fontWeight: 600 }}>▲ optimization</span>
                    </div>
                    <div style={{ height: '4px', backgroundColor: 'var(--ink-200)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: '78%', backgroundColor: 'var(--cornflower)', borderRadius: '2px' }} />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Structured Agent Showcase Grid */}
            <section className="public-section" style={{ borderTop: '1px solid rgba(138, 132, 120, 0.12)', paddingTop: '6rem' }}>
              <div className="public-section-header">
                <span className="editorial-badge" style={{ marginBottom: '1rem' }}>The Intelligence Grid</span>
                <h2 className="public-section-title">Fully Autonomous Strategic Specialists</h2>
                <p className="public-section-subtitle">
                  Six core agents running parallel search, synthesis, and quantitative modeling pipelines to feed your central dashboard.
                </p>
              </div>

              <div className="editorial-grid">
                <div className="editorial-card">
                  <span className="editorial-card-idx">01 / DISCOVERY</span>
                  <div className="editorial-card-icon"><Users size={18} /></div>
                  <h3>Competitor Sweeper</h3>
                  <p>Continuously indexes pricing endpoints, hiring patterns, and product updates to surface positioning vulnerabilities.</p>
                </div>

                <div className="editorial-card">
                  <span className="editorial-card-idx">02 / CAPITAL</span>
                  <div className="editorial-card-icon"><TrendingUp size={18} /></div>
                  <h3>Trend Analyst</h3>
                  <p>Aggregates market momentum, investment flows, and technological paradigm shifts to forecast disruption vectors.</p>
                </div>

                <div className="editorial-card">
                  <span className="editorial-card-idx">03 / POSITIONING</span>
                  <div className="editorial-card-icon"><Briefcase size={18} /></div>
                  <h3>GTM Playbooks</h3>
                  <p>Synthesizes defensive battle-cards, target pricing matrices, and step-by-step expansion checklists.</p>
                </div>

                <div className="editorial-card">
                  <span className="editorial-card-idx">04 / DEFENSE</span>
                  <div className="editorial-card-icon"><ShieldAlert size={18} /></div>
                  <h3>Mitigation Center</h3>
                  <p>Identifies structural exposures, organizational bottlenecks, and recommends protective operational strategies.</p>
                </div>

                <div className="editorial-card">
                  <span className="editorial-card-idx">05 / SYNDICATION</span>
                  <div className="editorial-card-icon"><UserCheck size={18} /></div>
                  <h3>ICP Profiler</h3>
                  <p>Constructs detailed buyer personas and identifies organizational pain points to maximize product resonance.</p>
                </div>

                <div className="editorial-card">
                  <span className="editorial-card-idx">06 / FORECASTING</span>
                  <div className="editorial-card-icon"><Bot size={18} /></div>
                  <h3>Game Simulator</h3>
                  <p>Applies game-theoretic modeling vectors to test market scenario pricing cuts, funding events, and regulatory shifts.</p>
                </div>
              </div>
            </section>

            {/* 3. Live Interactive Playroom/Simulator Sandbox Section */}
            <section className="public-section" style={{ borderTop: '1px solid rgba(138, 132, 120, 0.12)', paddingTop: '6rem' }}>
              <div className="public-section-header">
                <span className="editorial-badge" style={{ marginBottom: '1rem' }}>
                  <RefreshCw size={12} style={{ marginRight: '6px' }} />
                  <span>Interactive Agent Sandbox</span>
                </span>
                <h2 className="public-section-title">See the Multi-Agent Engine in Action</h2>
                <p className="public-section-subtitle">
                  Select a real-world strategic threat scenario below to witness how our underlying orchestrator synthesizes risk payloads and forecasts outcomes instantly.
                </p>
              </div>

              <div className="interactive-playground">
                <div className="playground-grid">
                  <div className="playground-selector">
                    <button 
                      onClick={() => setPreviewScenario('pricing')} 
                      className={`playground-option-btn ${previewScenario === 'pricing' ? 'active' : ''}`}
                    >
                      <span className="playground-option-title">01. Competitor Price Reductions</span>
                      <span className="playground-option-desc">A major venture-backed competitor cuts subscription pricing by 25% to force customer churn.</span>
                    </button>
                    <button 
                      onClick={() => setPreviewScenario('funding')} 
                      className={`playground-option-btn ${previewScenario === 'funding' ? 'active' : ''}`}
                    >
                      <span className="playground-option-title">02. Massive Capital Injection</span>
                      <span className="playground-option-desc">A parallel bootstrap competitor closes an unannounced $15,000,000 Series B funding round.</span>
                    </button>
                    <button 
                      onClick={() => setPreviewScenario('vulnerability')} 
                      className={`playground-option-btn ${previewScenario === 'vulnerability' ? 'active' : ''}`}
                    >
                      <span className="playground-option-title">03. Production Vulnerability Exposure</span>
                      <span className="playground-option-desc">An active vulnerability database scan logs critical API credentials exposure on a competitor core site.</span>
                    </button>
                  </div>

                  <div className="mockup-frame">
                    <div className="mockup-header">
                      <div className="mockup-dots">
                        <div className="mockup-dot"></div>
                        <div className="mockup-dot"></div>
                        <div className="mockup-dot"></div>
                      </div>
                      <span className="mockup-title">ORCHESTRATOR LIVE METRIC PORTAL</span>
                    </div>

                    <div className="mockup-metrics-grid">
                      <div className="mockup-metric-box">
                        <span className="mockup-metric-label">Calculated Risk Index</span>
                        <span className="mockup-metric-val" style={{ color: previewScenario === 'vulnerability' ? '#ef4444' : previewScenario === 'pricing' ? '#f59e0b' : '#3b82f6' }}>
                          {previewScenario === 'pricing' && '78%'}
                          {previewScenario === 'funding' && '62%'}
                          {previewScenario === 'vulnerability' && '91%'}
                        </span>
                        <span className="mockup-metric-desc" style={{ fontWeight: 600 }}>
                          {previewScenario === 'pricing' && '🚨 Critical Menace'}
                          {previewScenario === 'funding' && '⚠️ Elevated Exposure'}
                          {previewScenario === 'vulnerability' && '🔥 Defcon 1'}
                        </span>
                      </div>

                      <div className="mockup-metric-box">
                        <span className="mockup-metric-label">Estimated Share Drift</span>
                        <span className="mockup-metric-val" style={{ color: '#ef4444' }}>
                          {previewScenario === 'pricing' && '-4.8%'}
                          {previewScenario === 'funding' && '-2.5%'}
                          {previewScenario === 'vulnerability' && '-12.4%'}
                        </span>
                        <span className="mockup-metric-desc">Projected Q3 shift</span>
                      </div>
                    </div>

                    <div style={{ backgroundColor: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: '12px', padding: '1.25rem' }}>
                      <span className="mockup-metric-label" style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.7rem' }}>Suggested Defensive Playbook Directive</span>
                      <p style={{ fontSize: '0.9rem', lineHeight: 1.5, color: '#dfdbd3', margin: 0, fontFamily: 'Georgia, serif', fontStyle: 'italic' }}>
                        {previewScenario === 'pricing' && '"Recommend running GTM playbooks targeting enterprise retention. Recalibrate key value curves immediately with tactical value integrations."'}
                        {previewScenario === 'funding' && '"Deploy target-focused competitor sweep scans to assess expansion vectors. Trigger CustomerAgent review of enterprise contract friction terms."'}
                        {previewScenario === 'vulnerability' && '"Coordinate ThreatCenter mitigation pipelines. Formulate active customer trust briefs and initiate targeted sales campaigns targeting competitor migration routes."'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 4. Elegant Editorial Board Memo Section */}
            <section className="public-section" style={{ borderTop: '1px solid rgba(138, 132, 120, 0.12)', paddingTop: '6rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5rem', alignItems: 'center' }}>
                <div style={{ paddingRight: '1rem' }}>
                  <span className="editorial-badge" style={{ marginBottom: '1.25rem' }}>Boardroom Preparedness</span>
                  <h2 className="public-section-title" style={{ textAlign: 'left' }}>Executive briefings designed for the board.</h2>
                  <p style={{ fontSize: '1.05rem', lineHeight: 1.65, color: 'var(--ink-600)', marginBottom: '2rem' }}>
                    Our specialized multi-agent pipeline coordinates the synthesis of all scanner outputs into board-ready executive advisory PDFs. Skip manual data compilation; present high-fidelity risk indices, playbook actions, and competitive insights compiled automatically.
                  </p>
                  <ul style={{ listStyleType: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.95rem', color: 'var(--ink-700)' }}>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Check size={16} style={{ color: 'var(--ocean-teal)' }} /> Dynamic TO/FROM formal advisory formatting</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Check size={16} style={{ color: 'var(--ocean-teal)' }} /> Automated risk metrics with active scan references</li>
                    <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Check size={16} style={{ color: 'var(--ocean-teal)' }} /> Interactive, background PDF render generators</li>
                  </ul>
                  <button onClick={() => setCurrentRoute(user ? 'app' : 'auth-register')} className="btn btn-primary" style={{ marginTop: '2.5rem', padding: '12px 24px' }}>
                    Begin Executive Onboarding
                  </button>
                </div>
                
                {/* Desk Memo Mockup */}
                <div className="desk-memo-visual">
                  <div style={{ borderBottom: '2px solid var(--ink-900)', paddingBottom: '16px', marginBottom: '20px' }}>
                    <span style={{ fontSize: '10px', color: 'var(--ink-500)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>CONFIDENTIAL BOARD MEMORANDUM</span>
                    <h4 style={{ margin: '6px 0 0 0', fontSize: '20px', fontFamily: 'Georgia, serif', fontWeight: 700, color: 'var(--ink-900)' }}>Strategic Advisory Paper: Competitor Pricing Pressure</h4>
                  </div>
                  <p style={{ fontSize: '0.95rem', color: 'var(--ink-700)', fontStyle: 'italic', margin: '0 0 20px 0', lineHeight: 1.6, fontFamily: 'Georgia, serif' }}>
                    "This automated advisory memo coordinates background signals from CompetitorSweeper and ScenarioSimulator to map high-fidelity response options..."
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                    <div style={{ height: '7px', width: '90%', backgroundColor: '#f1f0ea', borderRadius: '3px' }} />
                    <div style={{ height: '7px', width: '75%', backgroundColor: '#f1f0ea', borderRadius: '3px' }} />
                    <div style={{ height: '7px', width: '80%', backgroundColor: '#f1f0ea', borderRadius: '3px' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--ink-400)', fontFamily: 'var(--font-mono)' }}>REPORT // ID_88290X</span>
                    <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--cornflower)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Star size={10} style={{ fill: 'currentColor' }} /> BOARD DIRECTIVE SIGNED
                    </span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {currentRoute === 'pricing' && (
          <section className="public-section">
            <div className="public-section-header">
              <span className="public-badge">Pricing Architecture</span>
              <h2 className="public-section-title">Enterprise Planning Subscriptions</h2>
              <p className="public-section-subtitle">Choose the strategic tier tailored to your corporate intelligence footprint.</p>
            </div>

            <div className="pricing-matrix-container">
              {/* Starter */}
              <div className="pricing-card">
                <div className="pricing-card-header">
                  <h3>Strategic Starter</h3>
                  <p>For independent founders tracking early-stage segments.</p>
                </div>
                <div className="pricing-price">$0 <span>/ month</span></div>
                <ul className="pricing-features-list">
                  <li><Check size={16} /> 1 Dynamic Corporate Workspace</li>
                  <li><Check size={16} /> Standard Competitor sweeps</li>
                  <li><Check size={16} /> Standard Macro shift reports</li>
                  <li><Check size={16} /> Standard AI Copilot chat</li>
                </ul>
                <button onClick={() => setCurrentRoute(user ? 'app' : 'auth-register')} className="btn btn-secondary" style={{ width: '100%', padding: '12px' }}>
                  {user ? 'Access Workspace' : 'Get Started Free'}
                </button>
              </div>

              {/* Professional */}
              <div className="pricing-card premium">
                <div className="pricing-card-badge">Most Popular</div>
                <div className="pricing-card-header">
                  <h3>Strategic Core (Pro)</h3>
                  <p>For high-growth scale-ups scaling market footprint.</p>
                </div>
                <div className="pricing-price">$149 <span>/ month</span></div>
                <ul className="pricing-features-list">
                  <li><Check size={16} /> 3 Active Workspaces</li>
                  <li><Check size={16} /> Priority Multi-Agent sweeps</li>
                  <li><Check size={16} /> Live ICP & Buyer Persona profiling</li>
                  <li><Check size={16} /> Strategic Scenario simulation sandboxes</li>
                  <li><Check size={16} /> Live-sync background orchestration logging</li>
                </ul>
                <button onClick={() => setCurrentRoute(user ? 'app' : 'auth-register')} className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
                  {user ? 'Upgrade Workspace' : 'Start 14-Day Trial'}
                </button>
              </div>

              {/* Enterprise */}
              <div className="pricing-card">
                <div className="pricing-card-header">
                  <h3>C-Suite Enterprise</h3>
                  <p>For modern corporations demanding real-time sweeps.</p>
                </div>
                <div className="pricing-price">$499 <span>/ month</span></div>
                <ul className="pricing-features-list">
                  <li><Check size={16} /> Unlimited Workspaces</li>
                  <li><Check size={16} /> Direct competitor scanners bypass</li>
                  <li><Check size={16} /> Automated Boardroom briefing memos</li>
                  <li><Check size={16} /> Custom Vertex AI / Gemini API key token bypass</li>
                  <li><Check size={16} /> Dedicated Support & GTM playbooks</li>
                </ul>
                <button onClick={() => alert('Contacting enterprise advisory team... We will coordinate a call!')} className="btn btn-secondary" style={{ width: '100%', padding: '12px' }}>
                  Contact Advisory Council
                </button>
              </div>
            </div>
          </section>
        )}

        {currentRoute === 'tos' && (
          <section className="public-section">
            <div className="legal-page-card">
              <h1 className="legal-title">Terms of Service</h1>
              <p className="legal-subtitle">Effective Date: July 22, 2026 • Version 2.0</p>
              
              <div className="legal-content">
                <p>Welcome to **Blue Ocean Strategic Intelligence Platform** ("Platform", "We", "Us"). By creating an account, configuring your workspace strategic parameters, or utilizing our autonomous multi-agent scanners, you agree to be bound by these Terms of Service. Please review them carefully.</p>
                
                <h2>1. Acceptable Strategic Platform Usage</h2>
                <p>Our platform uses advanced agentic models, including Vertex AI/Gemini, to sweep capital markets, competitor timeline networks, and macro environments in the background. You agree that:</p>
                <ul>
                  <li>You will not input proprietary trade secrets without authorization.</li>
                  <li>You will not use simulated payoff results as official financial or legal binding guarantees.</li>
                  <li>You are responsible for keeping your Clerk authentication tokens and JWT sessions secure.</li>
                </ul>

                <h2>2. Resource Allocation Limits</h2>
                <p>Workspace boundaries and agent run loops are determined by your active subscription plan. Free strategic starter plan slots are subject to standard liveness rate thresholds. Enterprise accounts may bypass standard token rules with custom bypass API integrations.</p>

                <h2>3. Limitation of Liabilities</h2>
                <p>All intelligence reports, strategic canvas curves, risk mitigation checklists, and briefing papers compiled by our agents are analytical syntheses. We do not guarantee the completeness or absolute real-world accuracy of third-party public timeline signals scanned during runs.</p>
              </div>
            </div>
          </section>
        )}

        {currentRoute === 'privacy' && (
          <section className="public-section">
            <div className="legal-page-card">
              <h1 className="legal-title">Privacy Policy</h1>
              <p className="legal-subtitle">Effective Date: July 22, 2026 • Version 2.0</p>
              
              <div className="legal-content">
                <p>At **Blue Ocean**, we hold your corporate privacy to the highest standard. We design, build, and deploy multi-agent planning frameworks to scan competitive spaces while strictly safeguarding your underlying business details.</p>
                
                <h2>1. Data Ingestion Boundaries</h2>
                <p>We only process business parameters (including ICP segments, stage, funding amount, country, and tech stack) configured inside your Workspace Profile to enrich background Vertex AI agent prompts. This information is stored securely in your private, isolated database instances.</p>

                <h2>2. Authentication & JWT Sessions</h2>
                <p>All login, registration, and session validations are performed securely using Clerk OAuth and JWT authorization tokens. We do not store, copy, or transmit raw security passwords on our local databases.</p>

                <h2>3. Third-Party API Signals</h2>
                <p>Background sweeps execute secure public REST and web lookups on competitor structures. Discovered signals are correlated, aggregated, and written directly to your workspace schemas, and are never shared or sold to outside directories.</p>
              </div>
            </div>
          </section>
        )}

        {currentRoute === 'auth-login' && (
          <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', padding: '40px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', maxWidth: '480px', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className="brand-logo" style={{ margin: 0, height: '36px', width: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FishSymbol size={18} />
                </div>
                <h1 style={{ fontSize: '24px', fontFamily: 'var(--font-display)', fontWeight: 700, margin: 0 }}>Sign In</h1>
              </div>
              <p style={{ color: 'var(--ink-500)', fontSize: '14px', marginTop: '-12px', textAlign: 'center', lineHeight: 1.4 }}>
                Access your secure multi-agent corporate strategic planner
              </p>
              <SignIn routing="hash" fallbackRedirectUrl="/#app" afterSignInUrl="/#app" />
            </div>
          </div>
        )}

        {currentRoute === 'auth-register' && (
          <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px', padding: '40px', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-lg)', maxWidth: '480px', width: '100%' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div className="brand-logo" style={{ margin: 0, height: '36px', width: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FishSymbol size={18} />
                </div>
                <h1 style={{ fontSize: '24px', fontFamily: 'var(--font-display)', fontWeight: 700, margin: 0 }}>Create Account</h1>
              </div>
              <p style={{ color: 'var(--ink-500)', fontSize: '14px', marginTop: '-12px', textAlign: 'center', lineHeight: 1.4 }}>
                Deploy your autonomous strategic planning workspace
              </p>
              <SignUp routing="hash" fallbackRedirectUrl="/#app" afterSignUpUrl="/#app" />
            </div>
          </div>
        )}
      </main>

      {/* Public Footer */}
      <footer className="public-footer">
        <div className="public-footer-grid">
          <div className="public-footer-brand">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="brand-logo" style={{ margin: 0, height: '32px', width: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255, 255, 255, 0.15)', color: 'white' }}>
                <FishSymbol size={16} />
              </div>
              <span style={{ fontSize: '18px', fontFamily: 'var(--font-display)', fontWeight: 800, color: 'white' }}>Blue Ocean</span>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--ink-400)', lineHeight: 1.5, marginTop: '0.5rem' }}>
              Automating strategic planning, competitor intelligence matrices, and scenario-modeling sandboxes continuously in the background.
            </p>
          </div>
          
          <div className="public-footer-col">
            <h4>Strategic Scanners</h4>
            <button onClick={() => { setCurrentRoute('landing'); setTimeout(() => window.scrollTo({ top: 400, behavior: 'smooth' }), 100); }} className="public-footer-link">Competitor Sweeper</button>
            <button onClick={() => { setCurrentRoute('landing'); setTimeout(() => window.scrollTo({ top: 400, behavior: 'smooth' }), 100); }} className="public-footer-link">Market Shift Analyst</button>
            <button onClick={() => { setCurrentRoute('landing'); setTimeout(() => window.scrollTo({ top: 400, behavior: 'smooth' }), 100); }} className="public-footer-link">Ideal Customer Profiler</button>
            <button onClick={() => { setCurrentRoute('landing'); setTimeout(() => window.scrollTo({ top: 400, behavior: 'smooth' }), 100); }} className="public-footer-link">GTM Playbook Discovery</button>
          </div>

          <div className="public-footer-col">
            <h4>Legal Policy</h4>
            <button onClick={() => setCurrentRoute('tos')} className="public-footer-link">Terms of Service</button>
            <button onClick={() => setCurrentRoute('privacy')} className="public-footer-link">Privacy Policy</button>
            <button onClick={() => setCurrentRoute('pricing')} className="public-footer-link">Pricing Models</button>
          </div>

          <div className="public-footer-col">
            <h4>Corporate Support</h4>
            <span style={{ fontSize: '0.9rem', color: 'var(--ink-400)' }}>Advisory Council:</span>
            <span style={{ fontSize: '0.9rem', color: 'white', fontWeight: 600 }}>council@blueocean.ai</span>
            <span style={{ fontSize: '0.9rem', color: 'var(--ink-400)', marginTop: '0.5rem' }}>Secure C-Suite Gateways:</span>
            <span style={{ fontSize: '0.9rem', color: 'white', fontWeight: 600 }}>C-Suite Port 443 Sync</span>
          </div>
        </div>

        <div className="public-footer-bottom">
          <span>© 2026 Blue Ocean AI Advisory Council. All rights reserved.</span>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <button onClick={() => setCurrentRoute('tos')} className="public-footer-link">Terms</button>
            <button onClick={() => setCurrentRoute('privacy')} className="public-footer-link">Privacy</button>
          </div>
        </div>
      </footer>
    </div>
  );
}

  // ==========================================
  // Private Application Workspace Gate (Ensure user is fully authenticated)
  // ==========================================

  if (!user) {
    setCurrentRoute('auth-login');
    return null;
  }

  // ==========================================
  // Render Onboarding Configuration Flow
  // ==========================================

  if (workspaceLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', width: '100vw', flexDirection: 'column', gap: '16px', backgroundColor: '#F6F5F1' }}>
        <RefreshCw style={{ animation: 'spin 1.5s linear infinite', color: '#4F46E5' }} size={40} />
        <h3 style={{ fontFamily: 'Outfit', fontWeight: 600 }}>Loading Strategic Workspaces...</h3>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="onboarding-container">
        <div className="onboarding-card">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
            <div className="brand-logo" style={{ height: '48px', width: '48px' }}>
              <FishSymbol size={24} />
            </div>
          </div>
          <h1 className="onboarding-title">Company Strategic Profile Setup</h1>
          <p className="onboarding-desc">
            To activate our multi-agent scanning scanners, input your core business parameters. We will synthesize competitor networks and threat matrix registries automatically.
          </p>

          <form onSubmit={handleOnboardingSubmit}>
            <div className="form-group">
              <label className="form-label">Client Company Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. BlueOcean Health"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Industry Classification</label>
                <select
                  className="form-select"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                >
                  <option value="Healthcare & Medical Workflows">Healthcare & Biotech</option>
                  <option value="Fintech & Treasury Ledgers">Fintech & Banking</option>
                  <option value="Technology / B2B SaaS">B2B SaaS / Software</option>
                  <option value="General Operations Automation">Operations SaaS</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Corporate Stage</label>
                <select
                  className="form-select"
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                >
                  <option value="Seed Stage">Seed Stage</option>
                  <option value="Series A">Series A</option>
                  <option value="Series B">Series B</option>
                  <option value="Series C+">Series C / Growth</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Corporate HQ Country</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. United States"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">FTE Team Size</label>
                <select
                  className="form-select"
                  value={teamSize}
                  onChange={(e) => setTeamSize(e.target.value)}
                >
                  <option value="1-10">1-10 Employees</option>
                  <option value="11-50">11-50 Employees</option>
                  <option value="51-200">51-200 Employees</option>
                  <option value="200+">200+ Employees</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Estimated ARR Revenue</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. $1.5M ARR"
                value={revenue}
                onChange={(e) => setRevenue(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Strategic Product Description</label>
              <textarea
                className="form-textarea"
                placeholder="Explain what your platform does, your target customers, and core value proposition..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Target Customer Segment / ICP</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. B2B DevOps, SMB Retailers"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Core Tech Stack</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. React, Python, Vertex AI"
                  value={techStack}
                  onChange={(e) => setTechStack(e.target.value)}
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Total Capital / Funding Raised</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. $4.2M"
                  value={fundingAmount}
                  onChange={(e) => setFundingAmount(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Known Direct Competitors (Optional)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Competitor X, Competitor Y (Max 3, comma-separated)"
                  value={knownCompetitors}
                  onChange={(e) => setKnownCompetitors(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '16px', padding: '14px' }}
              disabled={onboardingSubmitting}
            >
              {onboardingSubmitting ? (
                <RefreshCw style={{ animation: 'spin 1.5s linear infinite' }} size={16} />
              ) : (
                <>
                  <span>Activate Multi-Agent Scanners</span>
                  <ChevronsRight size={16} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Helper to safely resolve risk level badge styles
  const getRiskBadgeClass = (score: number) => {
    if (score >= 75) return 'badge-risk-critical';
    if (score >= 55) return 'badge-risk-high';
    if (score >= 35) return 'badge-risk-medium';
    return 'badge-risk-low';
  };

  // Helper for threat alerts severity badges
  const getSeverityBadgeClass = (sev: string) => {
    const s = sev.toLowerCase();
    if (s === 'critical') return 'badge-risk-critical';
    if (s === 'high') return 'badge-risk-high';
    if (s === 'medium') return 'badge-risk-medium';
    return 'badge-risk-low';
  };

  // Helper for simple raw text markdown formatting in chat bubbles
  const renderMarkdownText = (text: string) => {
    if (!text) return '';
    
    // Split into paragraphs or sections
    const lines = text.split('\n');
    let insideTable = false;
    let listOpen = false;
    let renderedElements: any[] = [];
    let currentBlock: string[] = [];

    lines.forEach((line, idx) => {
      const trimmed = line.trim();

      // Handle table borders
      if (trimmed.startsWith('|')) {
        if (!insideTable) {
          insideTable = true;
          // close previous lists
          if (listOpen) {
            listOpen = false;
            renderedElements.push(<ul key={`list-${idx}`}>{currentBlock.map((li, liIdx) => <li key={liIdx}>{li}</li>)}</ul>);
            currentBlock = [];
          }
        }
        currentBlock.push(line);
        return;
      } else if (insideTable && !trimmed.startsWith('|')) {
        insideTable = false;
        // Parse table block
        renderedElements.push(renderTableBlock(currentBlock, idx));
        currentBlock = [];
      }

      // Handle headers
      if (trimmed.startsWith('###')) {
        renderedElements.push(<h3 key={idx}>{trimmed.replace('###', '').trim()}</h3>);
        return;
      } else if (trimmed.startsWith('##')) {
        renderedElements.push(<h2 key={idx} style={{ marginTop: '20px', marginBottom: '8px', fontSize: '18px' }}>{trimmed.replace('##', '').trim()}</h2>);
        return;
      } else if (trimmed.startsWith('#')) {
        renderedElements.push(<h1 key={idx} style={{ fontSize: '22px', marginBottom: '12px' }}>{trimmed.replace('#', '').trim()}</h1>);
        return;
      }

      // Handle Lists
      if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
        if (!listOpen) {
          listOpen = true;
        }
        currentBlock.push(trimmed.substring(1).trim());
        return;
      } else if (listOpen && !trimmed.startsWith('*') && !trimmed.startsWith('-')) {
        listOpen = false;
        renderedElements.push(<ul key={`list-${idx}`} style={{ marginLeft: '20px', marginBottom: '12px' }}>{currentBlock.map((li, liIdx) => <li key={liIdx} style={{ marginBottom: '4px' }}>{li}</li>)}</ul>);
        currentBlock = [];
      }

      if (trimmed) {
        renderedElements.push(<p key={idx} style={{ marginBottom: '10px' }}>{trimmed}</p>);
      }
    });

    // Cleanup lingering blocks
    if (listOpen) {
      renderedElements.push(<ul key="list-last" style={{ marginLeft: '20px', marginBottom: '12px' }}>{currentBlock.map((li, liIdx) => <li key={liIdx} style={{ marginBottom: '4px' }}>{li}</li>)}</ul>);
    }
    if (insideTable) {
      renderedElements.push(renderTableBlock(currentBlock, 999));
    }

    return <div>{renderedElements}</div>;
  };

  const renderTableBlock = (rows: string[], key: number) => {
    const tableRows = rows.map(r => r.split('|').map(cell => cell.trim()).filter(Boolean));
    const headerCells = tableRows[0] || [];
    const bodyRows = tableRows.slice(2) || []; // skip divider line

    return (
      <div key={`table-${key}`} className="strategic-table-container" style={{ margin: '14px 0', maxWidth: '100%' }}>
        <table className="strategic-table">
          <thead>
            <tr>
              {headerCells.map((h, hIdx) => <th key={hIdx}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {bodyRows.map((row, rIdx) => (
              <tr key={rIdx}>
                {row.map((cell, cIdx) => <td key={cIdx}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  // ==========================================
  // Render Platform Workspace Dashboard
  // ==========================================

  return (
    <div className="app-container">
      {/* 1. Left Nav Sidebar */}
      <aside className="app-sidebar">
        <button className="brand-header" onClick={() => setCurrentRoute('landing')} style={{ background: 'none', border: 'none', width: '100%', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', padding: '0 12px', textAlign: 'left' }}>
          <div className="brand-logo" style={{ margin: 0 }}>
            <FishSymbol size={18} />
          </div>
          <span className="brand-title" style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--ink-900)', fontFamily: 'var(--font-display)' }}>Blue Ocean v2</span>
        </button>

        <nav className="sidebar-nav" style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 180px)', paddingRight: '4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'competitors', label: 'Competitors', icon: Users },
            { id: 'market-intelligence', label: 'Market Intelligence', icon: TrendingUp },
            { id: 'trend-explorer', label: 'Trend Explorer', icon: Search },
            { id: 'opportunity-discovery', label: 'Opportunity Discovery', icon: Briefcase },
            { id: 'threat-center', label: 'Threat Center', icon: ShieldAlert },
            { id: 'customer-intelligence', label: 'Customer Intelligence', icon: UserCheck },
            { id: 'funding-intelligence', label: 'Funding Intelligence', icon: FishSymbol },
            { id: 'ai-copilot', label: 'AI Copilot', icon: Bot },
            { id: 'strategy-simulator', label: 'Strategy Simulator', icon: FlaskConical },
            { id: 'executive-briefings', label: 'Executive Briefings', icon: FileText },
            { id: 'reports', label: 'Reports', icon: BarChart3 },
            { id: 'company-workspace', label: 'Company Workspace', icon: Briefcase },
            { id: 'system-dashboard', label: 'System Dashboard', icon: FlaskConical },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => { setSelectedCompetitor(null); setActiveTab(item.id as any); }}
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                style={{ padding: '8px 12px', fontSize: '13.5px' }}
              >
                <Icon size={16} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-user">
          <div className="user-avatar">
            {user.name.substring(0, 2).toUpperCase()}
          </div>
          <div className="user-info">
            <span className="user-name">{user.name}</span>
            <span className="user-org">{user.organizationName || 'Strategic Labs'}</span>
          </div>
          <button onClick={logout} className="btn-logout" title="Secure Logout">
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* 2. Main Work Content Area */}
      <main className="app-content">
        <header className="content-header">
          <div className="header-title-area">
            <h1 className="header-title">
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'competitors' && (selectedCompetitor ? `Competitor: ${selectedCompetitor.name}` : 'Competitors')}
              {activeTab === 'market-intelligence' && 'Market Intelligence'}
              {activeTab === 'trend-explorer' && 'Trend Explorer'}
              {activeTab === 'opportunity-discovery' && 'Opportunity Discovery'}
              {activeTab === 'threat-center' && 'Threat Center'}
              {activeTab === 'customer-intelligence' && 'Customer Intelligence'}
              {activeTab === 'funding-intelligence' && 'Funding Intelligence'}
              {activeTab === 'ai-copilot' && 'AI Copilot'}
              {activeTab === 'strategy-simulator' && 'Strategy Simulator'}
              {activeTab === 'executive-briefings' && 'Executive Briefings'}
              {activeTab === 'reports' && 'Reports'}
              {activeTab === 'company-workspace' && 'Company Workspace'}
              {activeTab === 'system-dashboard' && 'System Dashboard'}
            </h1>
            <span className="header-subtitle">
              Active Strategic Context: <strong>{workspace.name}</strong> • {workspace.industry} • {workspace.stage}
            </span>
          </div>

          <div className="header-actions">
            <button
              onClick={triggerReAnalysis}
              className="btn btn-secondary"
              disabled={reAnalyzing}
              title="Trigger active strategic multi-agent scans"
            >
              <RefreshCw style={{ animation: reAnalyzing ? 'spin 1.5s linear infinite' : 'none' }} size={15} />
              <span>{reAnalyzing ? 'Running Agents...' : 'Re-Run Agents'}</span>
            </button>
          </div>
        </header>

        <div className="content-body">
          {/* =========================================================
             A. PLATFORM DASHBOARD VIEW
             ========================================================= */}
          {activeTab === 'dashboard' && (
            <div>
              {/* Stat Cards Grid */}
              <div className="dashboard-grid">
                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-title">Tracking Competitors</span>
                    <Building size={16} />
                  </div>
                  <span className="metric-value">{metrics?.metrics?.totalCompetitors || 0}</span>
                  <span className="metric-sub">Active competitor profiles</span>
                </div>

                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-title">Avg Competitor Threat</span>
                    <ShieldAlert size={16} />
                  </div>
                  <span className="metric-value" style={{ color: (metrics?.metrics?.avgThreatScore || 0) >= 55 ? '#EF4444' : '#10B981' }}>
                    {metrics?.metrics?.avgThreatScore || 0}%
                  </span>
                  <span className="metric-sub">Weighted industry threat</span>
                </div>

                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-title">Vulnerability Risks</span>
                    <AlertTriangle size={16} />
                  </div>
                  <span className="metric-value" style={{ color: (metrics?.metrics?.criticalThreats || 0) > 0 ? '#F59E0B' : 'inherit' }}>
                    {metrics?.metrics?.totalThreats || 0}
                  </span>
                  <span className="metric-sub">{metrics?.metrics?.criticalThreats || 0} critical/high risks</span>
                </div>

                <div className="metric-card">
                  <div className="metric-header">
                    <span className="metric-title">Discovered Blue Oceans</span>
                    <Compass size={16} />
                  </div>
                  <span className="metric-value" style={{ color: '#10B981' }}>{metrics?.metrics?.totalOpportunities || 0}</span>
                  <span className="metric-sub">{metrics?.metrics?.highConfidenceOpportunities || 0} high-confidence niches</span>
                </div>
              </div>

              {/* Live Terminal Logging Monitor Ticker */}
              <div className="terminal-ticker">
                <div className="terminal-header">
                  <div className="terminal-title">
                    <Terminal size={15} style={{ animation: 'pulse 1.8s infinite' }} />
                    <span>Multi-Agent Orchestration Logs</span>
                  </div>
                  <span style={{ fontSize: '11px', color: '#666' }}>Polling Active • Port 3001</span>
                </div>
                <div className="terminal-body" ref={terminalScrollRef}>
                  {logs.length === 0 ? (
                    <div className="terminal-line" style={{ color: '#666' }}>
                      <span>&gt; Standby. No active logs registered. Click "Re-Run Agents" to trigger intelligence scanners...</span>
                    </div>
                  ) : (
                    logs.slice().reverse().map((log) => (
                      <div key={log.id} className="terminal-line">
                        <span className="line-timestamp">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                        <span className="line-agent">[{log.agentName}]:</span>
                        <span className={`line-msg-${log.type}`}>&gt; {log.message}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Lower Dashboard Summary Columns */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                {/* Latest Discovered Opportunity */}
                {metrics?.latestOpportunity && (
                  <div className="card" style={{ marginBottom: 0 }}>
                    <h3 className="card-title" style={{ color: '#059669' }}>
                      <Compass size={18} />
                      <span>Primary Discovered Blue Ocean</span>
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <span style={{ fontWeight: 700, fontSize: '16px' }}>{metrics.latestOpportunity.title}</span>
                      <span className="comp-badge badge-risk-low">Confidence: {(metrics.latestOpportunity.confidence * 100).toFixed(0)}%</span>
                    </div>
                    <p style={{ fontSize: '14.5px', color: '#4B5563', marginBottom: '16px', lineHeight: 1.5 }}>
                      {metrics.latestOpportunity.description}
                    </p>
                    <button onClick={() => setActiveTab('opportunity-discovery')} className="btn btn-secondary" style={{ width: '100%' }}>
                      <span>Review Opportunities Matrix</span>
                      <ChevronsRight size={14} />
                    </button>
                  </div>
                )}

                {/* Latest Funding Rounds News */}
                {metrics?.latestFundingRound && (
                  <div className="card" style={{ marginBottom: 0 }}>
                    <h3 className="card-title" style={{ color: '#4F46E5' }}>
                      <Coins size={18} />
                      <span>Latest Capital Infusion Event</span>
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                      <span style={{ fontWeight: 700, fontSize: '16px' }}>{metrics.latestFundingRound.companyName} • {metrics.latestFundingRound.roundType}</span>
                      <span className="comp-badge" style={{ backgroundColor: '#EEF2FF', color: '#4F46E5', fontWeight: 700 }}>{metrics.latestFundingRound.amount}</span>
                    </div>
                    <p style={{ fontSize: '14px', color: '#4B5563', marginBottom: '16px', lineHeight: 1.5 }}>
                      {metrics.latestFundingRound.strategicImplications}
                    </p>
                    <button onClick={() => setActiveTab('funding-intelligence')} className="btn btn-secondary" style={{ width: '100%' }}>
                      <span>Review Capital Intelligence</span>
                      <ChevronsRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =========================================================
             B. COMPETITORS MATRIX VIEW
             ========================================================= */}
          {activeTab === 'competitors' && !selectedCompetitor && (
            <div>
              {competitors.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <Building size={48} style={{ color: '#666', marginBottom: '16px' }} />
                  <h2>No Competitor Signals Scanned</h2>
                  <p style={{ color: '#666', marginTop: '4px' }}>Click "Re-Run Agents" in the header to synthesize competitor profiles.</p>
                </div>
              ) : (
                <div className="competitor-grid">
                  {competitors.map((c) => (
                    <div key={c.id} className="competitor-card">
                      <div className="competitor-head">
                        <span className="comp-name">{c.name}</span>
                        <span className={`comp-badge ${getRiskBadgeClass(c.threatScore)}`}>
                          Threat Level: {c.threatScore}%
                        </span>
                      </div>
                      <p className="comp-desc">{c.description}</p>
                      <div className="comp-stats">
                        <div>
                          <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#666' }}>Revenue Growth</span>
                          <div className="comp-stat-val" style={{ color: '#059669' }}>+{c.growth}%</div>
                        </div>
                        <div>
                          <span style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#666' }}>Product Status</span>
                          <div className="comp-stat-val">Active</div>
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedCompetitor(c)}
                        className="btn btn-secondary"
                        style={{ width: '100%', marginTop: '20px', padding: '8px' }}
                      >
                        Deep-Dive Intelligence
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Competitor deep dive sub-panel */}
          {activeTab === 'competitors' && selectedCompetitor && (
            <div>
              <button onClick={() => setSelectedCompetitor(null)} className="btn btn-secondary" style={{ marginBottom: '24px' }}>
                &larr; Back to Competitor Explorer
              </button>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Basic Card */}
                  <div className="card" style={{ marginBottom: 0 }}>
                    <h3 style={{ fontSize: '20px', marginBottom: '4px' }}>{selectedCompetitor.name}</h3>
                    <p style={{ fontSize: '13px', color: '#666', marginBottom: '16px' }}>Domain: {selectedCompetitor.domain}</p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', borderTop: '1px solid #D4D0C5', paddingTop: '16px' }}>
                      <div>
                        <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#666' }}>Competitor Threat Core</span>
                        <div style={{ fontSize: '24px', fontFamily: 'Outfit', fontWeight: 700, color: selectedCompetitor.threatScore >= 55 ? '#EF4444' : '#10B981' }}>
                          {selectedCompetitor.threatScore}%
                        </div>
                      </div>
                      <div>
                        <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#666' }}>Venture Growth Rate</span>
                        <div style={{ fontSize: '24px', fontFamily: 'Outfit', fontWeight: 700, color: '#059669' }}>
                          +{selectedCompetitor.growth}%
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Profile Context */}
                  <div className="card" style={{ marginBottom: 0 }}>
                    <h3 className="card-title">Market Indicators</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13.5px' }}>
                      <div>
                        <span style={{ fontWeight: 600 }}>Funding Structure:</span>
                        <p style={{ color: '#4B5563', marginTop: '2px' }}>{selectedCompetitor.funding || 'N/A'}</p>
                      </div>
                      <div>
                        <span style={{ fontWeight: 600 }}>Hiring Velocity:</span>
                        <p style={{ color: '#4B5563', marginTop: '2px' }}>{selectedCompetitor.hiring || 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {/* Strategy Deep Dive */}
                  <div className="card" style={{ marginBottom: 0 }}>
                    <h3 className="card-title">Strategic Overview</h3>
                    <p style={{ fontSize: '14.5px', color: '#374151', lineHeight: 1.6, marginBottom: '20px' }}>
                      {selectedCompetitor.overview}
                    </p>

                    <h4 style={{ fontSize: '15px', marginBottom: '8px' }}>Product Lineup</h4>
                    <p style={{ fontSize: '14px', color: '#4B5563', lineHeight: 1.5, marginBottom: '20px' }}>
                      {selectedCompetitor.products}
                    </p>

                    <h4 style={{ fontSize: '15px', marginBottom: '8px' }}>Pricing & Monetization Matrix</h4>
                    <p style={{ fontSize: '14px', color: '#4B5563', lineHeight: 1.5 }}>
                      {selectedCompetitor.pricing}
                    </p>
                  </div>

                  {/* Event Timeline */}
                  {selectedCompetitor.timelineEntries && selectedCompetitor.timelineEntries.length > 0 && (
                    <div className="card" style={{ marginBottom: 0 }}>
                      <h3 className="card-title">Observed Strategic Events</h3>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {selectedCompetitor.timelineEntries.map((entry, idx) => (
                          <div key={idx} style={{ paddingLeft: '16px', borderLeft: '3px solid #4F46E5' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                              <span style={{ fontSize: '12px', fontWeight: 700, color: '#4F46E5' }}>{entry.date}</span>
                              <span className="comp-badge" style={{ padding: '2px 8px', fontSize: '10px' }}>{entry.type}</span>
                            </div>
                            <h4 style={{ fontSize: '14.5px', fontWeight: 600 }}>{entry.title}</h4>
                            <p style={{ fontSize: '13.5px', color: '#4B5563', marginTop: '2px' }}>{entry.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
             C. MARKET INTELLIGENCE VIEW
             ========================================================= */}
          {activeTab === 'market-intelligence' && (
            <div>
              <div className="dashboard-grid" style={{ marginBottom: '24px' }}>
                <div className="metric-card" style={{ borderLeft: '4px solid var(--brand-color)' }}>
                  <span className="metric-title" style={{ fontSize: '12px' }}>Scanned Market Trends</span>
                  <span className="metric-value">{trends.length}</span>
                  <span className="metric-sub">Observed micro-shifts</span>
                </div>
                <div className="metric-card" style={{ borderLeft: '4px solid #EF4444' }}>
                  <span className="metric-title" style={{ fontSize: '12px' }}>Total Market Threats</span>
                  <span className="metric-value">{threats.length}</span>
                  <span className="metric-sub">Active corporate vulnerabilities</span>
                </div>
                <div className="metric-card" style={{ borderLeft: '4px solid #10B981' }}>
                  <span className="metric-title" style={{ fontSize: '12px' }}>Discovered Blue Oceans</span>
                  <span className="metric-value">{opportunities.length}</span>
                  <span className="metric-sub">Blue Ocean market niches</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                <div className="card">
                  <h3 className="card-title">Industry Shift Matrix</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
                    {trends.slice(0, 3).map((t) => (
                      <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #E5E7EB' }}>
                        <div>
                          <strong style={{ fontSize: '14px' }}>{t.trend}</strong>
                          <p style={{ fontSize: '12.5px', color: '#666', marginTop: '2px' }}>Timeframe: {t.timeframe}</p>
                        </div>
                        <span className={`comp-badge ${t.direction === 'rising' ? 'badge-risk-low' : 'badge-risk-medium'}`} style={{ textTransform: 'capitalize', height: 'fit-content' }}>
                          {t.direction}
                        </span>
                      </div>
                    ))}
                    {trends.length === 0 && <p style={{ color: '#666', fontSize: '13.5px' }}>No trends tracked yet. Run active agent scanners to compile metrics.</p>}
                  </div>
                </div>

                <div className="card">
                  <h3 className="card-title">Immediate Risk Matrix</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
                    {threats.slice(0, 3).map((t) => (
                      <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #E5E7EB' }}>
                        <div>
                          <strong style={{ fontSize: '14px' }}>{t.title}</strong>
                          <p style={{ fontSize: '12.5px', color: '#666', marginTop: '2px' }}>Category: {t.type}</p>
                        </div>
                        <span className={`comp-badge ${getSeverityBadgeClass(t.severity)}`} style={{ height: 'fit-content', textTransform: 'uppercase' }}>
                          {t.severity}
                        </span>
                      </div>
                    ))}
                    {threats.length === 0 && <p style={{ color: '#666', fontSize: '13.5px' }}>No active threats detected. Run scanners to monitor competitor launches.</p>}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
             D. TREND EXPLORER VIEW
             ========================================================= */}
          {activeTab === 'trend-explorer' && (
            <div>
              <div className="card" style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Search active market shifts, micro-trends, or technological movements..."
                    value={trendSearch}
                    onChange={(e) => setTrendSearch(e.target.value)}
                    style={{ flex: 1, margin: 0 }}
                  />
                </div>
              </div>

              {trends.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <TrendingUp size={48} style={{ color: '#666', marginBottom: '16px' }} />
                  <h2>No Trend Indicated</h2>
                  <p style={{ color: '#666', marginTop: '4px' }}>Click "Re-Run Agents" in the header to execute market intelligence scanners.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {trends
                    .filter((t) => t.trend.toLowerCase().includes(trendSearch.toLowerCase()) || t.implications_for_client.toLowerCase().includes(trendSearch.toLowerCase()))
                    .map((t) => (
                      <div key={t.id} className="card" style={{ marginBottom: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                          <h3 style={{ fontSize: '18px' }}>{t.trend}</h3>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <span className={`comp-badge ${t.direction === 'rising' ? 'badge-risk-low' : 'badge-risk-medium'}`} style={{ textTransform: 'capitalize' }}>
                              Trajectory: {t.direction}
                            </span>
                            <span className="comp-badge" style={{ backgroundColor: '#F3F4F6' }}>Timeframe: {t.timeframe}</span>
                          </div>
                        </div>
                        <div>
                          <strong style={{ fontSize: '12.5px', textTransform: 'uppercase', color: '#666' }}>Strategic Implications for client:</strong>
                          <p style={{ color: '#374151', fontSize: '14.5px', lineHeight: 1.5, marginTop: '4px' }}>{t.implications_for_client}</p>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* =========================================================
             E. OPPORTUNITIES FINDER VIEW
             ========================================================= */}
          {activeTab === 'opportunity-discovery' && (
            <div>
              {opportunities.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <Compass size={48} style={{ color: '#666', marginBottom: '16px' }} />
                  <h2>No White Spaces Discovered</h2>
                  <p style={{ color: '#666', marginTop: '4px' }}>Click "Re-Run Agents" in the header to run signal correlation calculations.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {opportunities.map((o) => (
                    <div key={o.id} className="card" style={{ borderLeft: '6px solid #10B981', marginBottom: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span className="comp-badge badge-risk-low">Confidence: {(o.confidence * 100).toFixed(0)}%</span>
                          <span className="comp-badge" style={{ backgroundColor: '#F3F4F6' }}>Difficulty: <strong style={{ textTransform: 'capitalize' }}>{o.difficulty}</strong></span>
                        </div>
                        <span className="comp-badge" style={{ backgroundColor: '#EEF2FF', color: '#4F46E5', fontWeight: 600 }}>Market Value: {o.marketSize}</span>
                      </div>

                      <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>{o.title}</h3>
                      <p style={{ fontSize: '14.5px', color: '#374151', lineHeight: 1.5, marginBottom: '20px' }}>
                        {o.description}
                      </p>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', borderTop: '1px solid #D4D0C5', paddingTop: '16px' }}>
                        <div>
                          <h4 style={{ fontSize: '13.5px', fontWeight: 700, marginBottom: '8px', color: '#666' }}>Scanned Evidence:</h4>
                          <ul style={{ marginLeft: '20px', fontSize: '13.5px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {o.evidence.map((ev, evIdx) => (
                              <li key={evIdx} style={{ color: '#4B5563' }}>{ev}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 style={{ fontSize: '13.5px', fontWeight: 700, marginBottom: '8px', color: '#059669' }}>Go-To-Market Playbook:</h4>
                          <ol style={{ marginLeft: '20px', fontSize: '13.5px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {o.recommendations.map((rec, recIdx) => (
                              <li key={recIdx} style={{ color: '#4B5563' }}>{rec}</li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =========================================================
             F. THREAT ASSESSMENT CENTER VIEW
             ========================================================= */}
          {activeTab === 'threat-center' && (
            <div>
              {threats.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <ShieldAlert size={48} style={{ color: '#666', marginBottom: '16px' }} />
                  <h2>No Vulnerabilities Flagged</h2>
                  <p style={{ color: '#666', marginTop: '4px' }}>Click "Re-Run Agents" in the header to calculate risk and threat indices.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {threats.map((t) => (
                    <div key={t.id} className="card" style={{ borderLeft: `6px solid ${t.severity === 'critical' || t.severity === 'high' ? '#EF4444' : '#F59E0B'}`, marginBottom: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <span className={`comp-badge ${getSeverityBadgeClass(t.severity)}`} style={{ textTransform: 'uppercase' }}>
                            [{t.severity}]
                          </span>
                          <span className="comp-badge" style={{ backgroundColor: '#F3F4F6', textTransform: 'capitalize' }}>Category: {t.type}</span>
                        </div>
                        <span style={{ fontSize: '12px', color: '#666' }}>Source indicator: {t.source}</span>
                      </div>

                      <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>{t.title}</h3>
                      <p style={{ fontSize: '14.5px', color: '#374151', lineHeight: 1.5, marginBottom: '20px' }}>
                        {t.description}
                      </p>

                      <div style={{ borderTop: '1px solid #D4D0C5', paddingTop: '16px' }}>
                        <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <ShieldAlert size={14} style={{ color: '#EF4444' }} />
                          <span>Executive Mitigation Action Steps:</span>
                        </h4>
                        <ol style={{ marginLeft: '24px', fontSize: '14px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {t.recommendations.map((rec, rIdx) => (
                            <li key={rIdx} style={{ color: '#4B5563', lineHeight: 1.4 }}>{rec}</li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =========================================================
             G. CUSTOMER INTELLIGENCE VIEW
             ========================================================= */}
          {activeTab === 'customer-intelligence' && (
            <div>
              <div className="card" style={{ marginBottom: '24px' }}>
                <h3 className="card-title">Synthesized Ideal Customer Profile (ICP)</h3>
                <p style={{ fontSize: '14.5px', color: '#4B5563', lineHeight: 1.5 }}>
                  Based on your configured workspace metrics (<strong>{companyName}</strong> • {industry}), our multi-agent model has synthesized key buyer personas, organizational alignments, and product drivers.
                </p>
              </div>

              {customerProfiles.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '60px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                  <Users size={48} style={{ color: 'var(--brand-color)', opacity: 0.8 }} />
                  <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 600 }}>Synthesizing ICP Target Personas...</h2>
                    <p style={{ color: '#6B7280', marginTop: '6px', fontSize: '14.5px', maxWidth: '480px', margin: '6px auto 0' }}>
                      Click <strong>"Re-Run Agents"</strong> in the main header of the dashboard to trigger the specialized Customer Intelligence Agent to index buyer profiles.
                    </p>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                  {customerProfiles.map((c, idx) => (
                    <div key={c.id || idx} className="card" style={{ borderTop: idx === 0 ? '4px solid var(--brand-color)' : '4px solid #10B981', display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className="user-avatar" style={{ margin: 0, backgroundColor: idx === 0 ? 'rgba(79, 70, 229, 0.1)' : 'rgba(16, 185, 129, 0.1)', color: idx === 0 ? 'var(--brand-color)' : '#10B981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                          {c.personaName.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h3 style={{ fontSize: '17px', margin: 0 }}>{c.personaName}</h3>
                          <span style={{ fontSize: '12px', color: '#666', fontWeight: 500 }}>{c.roleType}</span>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13.5px' }}>
                        <div>
                          <strong style={{ color: '#4B5563' }}>Demographic Context & Responsibilities:</strong>
                          <p style={{ marginTop: '2px', color: '#374151', lineHeight: 1.4 }}>{c.demographics}</p>
                        </div>
                        
                        <div>
                          <strong style={{ color: '#E11D48' }}>Critical Organization Pain Points:</strong>
                          <ul style={{ marginTop: '4px', paddingLeft: '18px', listStyleType: 'disc', display: 'flex', flexDirection: 'column', gap: '4px', color: '#374151' }}>
                            {c.painPoints.map((p, i) => <li key={i}>{p}</li>)}
                          </ul>
                        </div>

                        <div>
                          <strong style={{ color: '#16A34A' }}>Platform Resonance Drivers:</strong>
                          <ul style={{ marginTop: '4px', paddingLeft: '18px', listStyleType: 'disc', display: 'flex', flexDirection: 'column', gap: '4px', color: '#374151' }}>
                            {c.resonanceDrivers.map((p, i) => <li key={i}>{p}</li>)}
                          </ul>
                        </div>

                        <div>
                          <strong style={{ color: '#4F46E5' }}>Key Buying Criteria:</strong>
                          <ul style={{ marginTop: '4px', paddingLeft: '18px', listStyleType: 'disc', display: 'flex', flexDirection: 'column', gap: '4px', color: '#374151' }}>
                            {c.buyingCriteria.map((p, i) => <li key={i}>{p}</li>)}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =========================================================
             H. FUNDING DISCOVERY VIEW
             ========================================================= */}
          {activeTab === 'funding-intelligence' && (
            <div>
              {funding.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <Coins size={48} style={{ color: '#666', marginBottom: '16px' }} />
                  <h2>No Venture Funding Records</h2>
                  <p style={{ color: '#666', marginTop: '4px' }}>Click "Re-Run Agents" in the header to scan capital markets transaction feeds.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {funding.map((f) => (
                    <div key={f.id} className="card" style={{ marginBottom: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <h3 style={{ fontSize: '18px' }}>{f.companyName} — {f.roundType} Round</h3>
                        <span className="comp-badge" style={{ backgroundColor: '#EEF2FF', color: '#4F46E5', fontSize: '15px', padding: '6px 12px', fontWeight: 700 }}>
                          {f.amount}
                        </span>
                      </div>
                      <div style={{ fontSize: '13px', color: '#666', marginBottom: '14px' }}>
                        Closed on {f.date} • Lead Investors: <strong>{f.investors.join(', ')}</strong>
                      </div>
                      <div style={{ borderTop: '1px solid #D4D0C5', paddingTop: '12px' }}>
                        <strong style={{ fontSize: '12px', textTransform: 'uppercase', color: '#666' }}>Strategic Implications & client playbook:</strong>
                        <p style={{ color: '#374151', fontSize: '14.5px', lineHeight: 1.5, marginTop: '4px' }}>{f.strategicImplications}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =========================================================
             I. EXECUTIVE COPILOT CHAT VIEW
             ========================================================= */}
          {activeTab === 'ai-copilot' && (
            <div className="chat-container">
              <div className="chat-messages" ref={chatScrollRef}>
                {chatMessages.length === 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#666', padding: '24px', textAlign: 'center' }}>
                    <MessageSquare size={32} style={{ marginBottom: '12px' }} />
                    <h3>Secure Strategic Consulting Port</h3>
                    <p style={{ maxWidth: '440px', fontSize: '13.5px', marginTop: '4px', lineHeight: 1.5 }}>
                      Ask me direct queries about your competitor threat levels, market opportunities, or strategic blueprints. I have full context of all active agent models.
                    </p>
                  </div>
                ) : (
                  chatMessages.map((msg) => (
                    <div key={msg.id} className={`chat-bubble ${msg.role}`}>
                      {msg.role === 'assistant' ? (
                        renderMarkdownText(msg.content)
                      ) : (
                        <p>{msg.content}</p>
                      )}
                    </div>
                  ))
                )}

                {chatSending && (
                  <div className="chat-bubble assistant" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <RefreshCw style={{ animation: 'spin 1.5s linear infinite' }} size={14} />
                    <span>Copilot is formulating response blueprint...</span>
                  </div>
                )}
              </div>

              <form onSubmit={handleSendChatMessage} className="chat-input-area">
                <input
                  type="text"
                  placeholder="Ask about competitors, specific threat mitigation steps, or market opportunities..."
                  className="chat-input"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={chatSending}
                />
                <button type="submit" className="btn btn-primary" disabled={!chatInput.trim() || chatSending}>
                  <Send size={15} />
                </button>
                <button type="button" onClick={clearChatHistory} className="btn btn-secondary" title="Clear strategic chat history" disabled={chatMessages.length === 0}>
                  <Trash2 size={15} />
                </button>
              </form>
            </div>
          )}

          {/* =========================================================
             J. STRATEGY SIMULATION LABORATORY
             ========================================================= */}
          {activeTab === 'strategy-simulator' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div className="card" style={{ height: 'fit-content' }}>
                <h3 className="card-title">Interactive Game-Theoretic Simulation Laboratory</h3>
                <p style={{ fontSize: '13.5px', color: '#666', marginBottom: '16px', lineHeight: 1.4 }}>
                  Input a hypothetical strategic shift or competitor event (e.g. market launches, pricing cuts, regulatory updates). The simulation core models payoff structures to predict outcomes.
                </p>

                <form onSubmit={handleRunSimulation}>
                  <div className="form-group">
                    <label className="form-label">Simulation Scenario</label>
                    <textarea
                      className="form-textarea"
                      placeholder="e.g. Nexis Flow Tech drops their monthly seat subscription prices by 35% across the board..."
                      value={simulationScenario}
                      onChange={(e) => setSimulationScenario(e.target.value)}
                      style={{ height: '110px' }}
                      required
                    />
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <span className="form-label" style={{ display: 'block', marginBottom: '6px' }}>Quick Scenario Triggers:</span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {[
                        'Competitor slashes pricing by 35%',
                        'EU AI Act compliance enforcement begins',
                        'Incumbent competitor acquired by Salesforce',
                        'Market shifts from SaaS seat to Usage pricing'
                      ].map((sc) => (
                        <button
                          key={sc}
                          type="button"
                          onClick={() => setSimulationScenario(sc)}
                          className="comp-badge"
                          style={{ border: '1px solid #E5E7EB', backgroundColor: '#FAFBFC', cursor: 'pointer', textAlign: 'left' }}
                        >
                          {sc}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={simulating}>
                    {simulating ? (
                      <>
                        <RefreshCw style={{ animation: 'spin 1.5s linear infinite' }} size={14} />
                        <span>Simulating market dynamics...</span>
                      </>
                    ) : (
                      'Simulate Market Impact'
                    )}
                  </button>
                </form>
              </div>

              <div className="card" style={{ minHeight: '350px', display: 'flex', flexDirection: 'column' }}>
                <h3 className="card-title">Live Strategy Simulation Results</h3>
                {simulating ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, gap: '12px' }}>
                    <RefreshCw style={{ animation: 'spin 1.5s linear infinite', color: 'var(--brand-color)' }} size={32} />
                    <span style={{ fontSize: '13.5px', color: '#666' }}>Running game theoretic payoff models...</span>
                  </div>
                ) : simulationResult ? (
                  <div style={{ flex: 1, overflowY: 'auto', maxHeight: '500px' }}>
                    {renderMarkdownText(simulationResult)}
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, color: '#666', textAlign: 'center', padding: '24px' }}>
                    <FlaskConical size={36} style={{ marginBottom: '12px', color: '#9CA3AF' }} />
                    <h4 style={{ margin: 0 }}>Laboratory Idle</h4>
                    <p style={{ maxWidth: '320px', fontSize: '13px', color: '#9CA3AF', marginTop: '4px', lineHeight: 1.4 }}>
                      Input a custom scenario on the left and run simulation modeling to populate payoff matrices.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =========================================================
             K. EXECUTIVE BRIEFINGS VIEW
             ========================================================= */}
          {activeTab === 'executive-briefings' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div className="card" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div>
                    <h3 className="card-title" style={{ margin: 0 }}>Strategic Advisory Briefing Memo</h3>
                    <span style={{ fontSize: '12px', color: '#666' }}>CONFIDENTIAL • BOARD-LEVEL PREPARATION SHEET</span>
                  </div>
                  <button onClick={() => alert('Strategic Memo exported. Strategic briefings synced to drive!')} className="btn btn-primary" style={{ padding: '8px 14px', fontSize: '12.5px' }}>
                    Export Advisory Briefing
                  </button>
                </div>

                {!executiveBriefing ? (
                  <div style={{ textAlign: 'center', padding: '60px 20px', border: '1px dashed #D1D5DB', borderRadius: '8px', backgroundColor: '#F9FAFB' }}>
                    <FileText size={48} style={{ color: 'var(--brand-color)', marginBottom: '16px', opacity: 0.8 }} />
                    <h2 style={{ fontSize: '20px', fontWeight: 600 }}>Drafting Advisory Memo...</h2>
                    <p style={{ color: '#6B7280', marginTop: '6px', fontSize: '14.5px', maxWidth: '480px', margin: '6px auto 0' }}>
                      Click <strong>"Re-Run Agents"</strong> in the header of the dashboard to trigger the Advisory Briefings Agent. It will analyze competitor profiles and compile a board-ready executive memo.
                    </p>
                  </div>
                ) : (
                  <div style={{ border: '1px solid #E5E7EB', padding: '32px', borderRadius: '8px', backgroundColor: '#FAF9F6', fontFamily: 'Georgia, serif', color: '#111827', lineHeight: 1.6 }}>
                    <div style={{ borderBottom: '2px solid #111827', paddingBottom: '16px', marginBottom: '20px' }}>
                      <h2 style={{ fontSize: '26px', margin: '0 0 10px 0', fontFamily: 'Georgia', fontWeight: 'bold' }}>BOARD MEMORANDUM</h2>
                      <table style={{ width: '100%', fontSize: '13.5px', borderCollapse: 'collapse', fontFamily: 'sans-serif', color: '#4B5563' }}>
                        <tbody>
                          <tr>
                            <td style={{ padding: '4px 0', fontWeight: 700, width: '100px', color: '#111827' }}>TO:</td>
                            <td style={{ padding: '4px 0' }}>Founder & Executive C-Suite Team</td>
                          </tr>
                          <tr>
                            <td style={{ padding: '4px 0', fontWeight: 700, color: '#111827' }}>FROM:</td>
                            <td style={{ padding: '4px 0' }}>Blue Ocean AI Advisory Council</td>
                          </tr>
                          <tr>
                            <td style={{ padding: '4px 0', fontWeight: 700, color: '#111827' }}>DATE:</td>
                            <td style={{ padding: '4px 0' }}>{new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</td>
                          </tr>
                          <tr>
                            <td style={{ padding: '4px 0', fontWeight: 700, color: '#111827' }}>SUBJECT:</td>
                            <td style={{ padding: '4px 0', color: 'var(--brand-color)', fontWeight: 700 }}>{executiveBriefing.subject}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', fontSize: '15.5px' }}>
                      <div>
                        <h4 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6B7280', fontFamily: 'sans-serif', fontWeight: 'bold', margin: '0 0 6px 0' }}>I. Executive Abstract</h4>
                        <p style={{ fontStyle: 'italic', color: '#374151' }}>{executiveBriefing.summary}</p>
                      </div>

                      <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: '16px' }}>
                        <h4 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6B7280', fontFamily: 'sans-serif', fontWeight: 'bold', margin: '0 0 8px 0' }}>II. Threat Landscape & Risk Assessment</h4>
                        <div style={{ whiteSpace: 'pre-wrap', color: '#1F2937' }}>{executiveBriefing.section1_threats}</div>
                      </div>

                      <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: '16px' }}>
                        <h4 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6B7280', fontFamily: 'sans-serif', fontWeight: 'bold', margin: '0 0 8px 0' }}>III. Blue Ocean Opportunities & Strategic Moats</h4>
                        <div style={{ whiteSpace: 'pre-wrap', color: '#1F2937' }}>{executiveBriefing.section2_opportunities}</div>
                      </div>

                      <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: '16px' }}>
                        <h4 style={{ fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#6B7280', fontFamily: 'sans-serif', fontWeight: 'bold', margin: '0 0 8px 0' }}>IV. Boardroom Action Plan & Resource Allocations</h4>
                        <div style={{ whiteSpace: 'pre-wrap', color: '#1F2937' }}>{executiveBriefing.section3_recommendations}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =========================================================
             L. REPORTS VIEW
             ========================================================= */}
          {activeTab === 'reports' && (
            <div>
              {!strategicReport ? (
                <div className="card" style={{ textAlign: 'center', padding: '60px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                  <BarChart3 size={48} style={{ color: 'var(--brand-color)', opacity: 0.8 }} />
                  <div>
                    <h2 style={{ fontSize: '20px', fontWeight: 600 }}>Analyzing Strategy Value Curves...</h2>
                    <p style={{ color: '#6B7280', marginTop: '6px', fontSize: '14.5px', maxWidth: '480px', margin: '6px auto 0' }}>
                      Click <strong>"Re-Run Agents"</strong> in the main header of the dashboard to trigger the Strategic Reports Agent. It will benchmark value curves and calculate forecasted share metrics.
                    </p>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px' }}>
                  <div className="card" style={{ marginBottom: 0 }}>
                    <h3 className="card-title">Blue Ocean Strategic Canvas Matrix</h3>
                    <p style={{ fontSize: '13px', color: '#666', marginBottom: '16px' }}>
                      Value curve comparison rating key strategic industry factors (1-10 scale).
                    </p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px' }}>
                      {strategicReport.factors.map((f) => {
                        const colors = ['#F59E0B', '#10B981', '#EC4899', '#8B5CF6'];
                        return (
                          <div key={f.factor} style={{ fontSize: '13.5px', borderBottom: '1px solid #F3F4F6', paddingBottom: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontWeight: 600 }}>
                              <span style={{ color: '#111827' }}>{f.factor}</span>
                              <span style={{ color: 'var(--brand-color)' }}>{companyName}: {f.clientScore}/10</span>
                            </div>
                            
                            {/* Progress bar comparison */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                              {/* Client curve bar */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontSize: '11px', width: '90px', color: '#4B5563', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{companyName}</span>
                                <div style={{ flex: 1, height: '8px', backgroundColor: '#E5E7EB', borderRadius: '4px', overflow: 'hidden' }}>
                                  <div style={{ height: '100%', width: `${f.clientScore * 10}%`, backgroundColor: 'var(--brand-color)', borderRadius: '4px' }} />
                                </div>
                              </div>
                              
                              {/* Competitor curves */}
                              {Object.entries(f.competitorScores).map(([compName, score], compIdx) => (
                                <div key={compName} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <span style={{ fontSize: '11px', width: '90px', color: '#6B7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{compName}</span>
                                  <div style={{ flex: 1, height: '6px', backgroundColor: '#F3F4F6', borderRadius: '3px', overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${score * 10}%`, backgroundColor: colors[compIdx % colors.length], borderRadius: '3px' }} />
                                  </div>
                                  <span style={{ fontSize: '11px', color: '#4B5563', width: '30px', textAlign: 'right', fontWeight: 500 }}>{score}/10</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', marginBottom: 0 }}>
                    <div>
                      <h3 className="card-title">Competitor Share Forecast Projections</h3>
                      <p style={{ fontSize: '13px', color: '#666', marginBottom: '16px' }}>
                        Projected share shifts over a 24-month horizon based on strategic white-space captures.
                      </p>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginTop: '20px' }}>
                        {strategicReport.marketShareForecast.map((item, idx) => {
                          const colors = ['var(--brand-color)', '#6B7280', '#9CA3AF', '#D1D5DB'];
                          const isClient = item.name.toLowerCase() === companyName.toLowerCase();
                          return (
                            <div key={item.name} style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderBottom: '1px solid #F3F4F6', paddingBottom: '10px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                  <div style={{ height: '10px', width: '10px', borderRadius: '50%', backgroundColor: colors[idx % colors.length] }} />
                                  <span style={{ fontWeight: isClient ? 700 : 400, fontSize: '13.5px', color: '#111827' }}>{item.name}</span>
                                </div>
                                <span style={{ fontSize: '13.5px' }}>
                                  <strong>{item.share}%</strong> 
                                  <span style={{ color: item.trend === 'rising' ? '#059669' : item.trend === 'falling' ? '#EF4444' : '#6B7280', fontSize: '11px', marginLeft: '6px', fontWeight: 600 }}>
                                    ({item.trend === 'rising' ? '▲ rising' : item.trend === 'falling' ? '▼ falling' : '■ stable'})
                                  </span>
                                </span>
                              </div>
                              <div style={{ height: '6px', backgroundColor: '#E5E7EB', borderRadius: '3px', overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${item.share}%`, backgroundColor: colors[idx % colors.length] }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <button onClick={() => alert('Strategy canvas compilation downloaded as slide deck!')} className="btn btn-primary" style={{ width: '100%', marginTop: '20px' }}>
                      Download Strategic Report Slides
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* =========================================================
             M. COMPANY WORKSPACE PARAMETERS VIEW
             ========================================================= */}
          {activeTab === 'company-workspace' && (
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
              <div className="card" style={{ marginBottom: 0 }}>
                <h3 className="card-title">Edit Corporate Strategic Parameters</h3>
                <p style={{ fontSize: '13.5px', color: '#666', marginBottom: '20px' }}>
                  Update your enterprise configuration profile metrics to rerun specialized multi-agent scanners in the background.
                </p>

                <form onSubmit={handleOnboardingSubmit}>
                  <div className="form-group">
                    <label className="form-label">Client Company Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Industry Classification</label>
                      <select
                        className="form-select"
                        value={industry}
                        onChange={(e) => setIndustry(e.target.value)}
                      >
                        <option value="Healthcare & Medical Workflows">Healthcare & Biotech</option>
                        <option value="Fintech & Treasury Ledgers">Fintech & Banking</option>
                        <option value="Technology / B2B SaaS">B2B SaaS / Software</option>
                        <option value="General Operations Automation">Operations SaaS</option>
                      </select>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Corporate Stage</label>
                      <select
                        className="form-select"
                        value={stage}
                        onChange={(e) => setStage(e.target.value)}
                      >
                        <option value="Seed Stage">Seed Stage</option>
                        <option value="Series A">Series A</option>
                        <option value="Series B">Series B</option>
                        <option value="Series C+">Series C / Growth</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Corporate HQ Country</label>
                      <input
                        type="text"
                        className="form-input"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">FTE Team Size</label>
                      <select
                        className="form-select"
                        value={teamSize}
                        onChange={(e) => setTeamSize(e.target.value)}
                      >
                        <option value="1-10">1-10 Employees</option>
                        <option value="11-50">11-50 Employees</option>
                        <option value="51-200">51-200 Employees</option>
                        <option value="200+">200+ Employees</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Estimated ARR Revenue</label>
                    <input
                      type="text"
                      className="form-input"
                      value={revenue}
                      onChange={(e) => setRevenue(e.target.value)}
                    />
                  </div>

                   <div className="form-group">
                    <label className="form-label">Strategic Product Description</label>
                    <textarea
                      className="form-textarea"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Target Customer Segment / ICP</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. B2B DevOps, SMB Retailers"
                        value={targetAudience}
                        onChange={(e) => setTargetAudience(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Core Tech Stack</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. React, Python, Vertex AI"
                        value={techStack}
                        onChange={(e) => setTechStack(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Total Capital / Funding Raised</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. $4.2M"
                        value={fundingAmount}
                        onChange={(e) => setFundingAmount(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Known Direct Competitors (Optional)</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Competitor X, Competitor Y (Max 3, comma-separated)"
                        value={knownCompetitors}
                        onChange={(e) => setKnownCompetitors(e.target.value)}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '16px' }}
                    disabled={onboardingSubmitting}
                  >
                    {onboardingSubmitting ? (
                      <RefreshCw style={{ animation: 'spin 1.5s linear infinite' }} size={16} />
                    ) : (
                      'Save Changes & Rerun Agents'
                    )}
                  </button>
                </form>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div className="card" style={{ marginBottom: 0 }}>
                  <h3 className="card-title">User Account Info</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13.5px', marginTop: '14px' }}>
                    <div>
                      <span style={{ fontWeight: 600, color: '#666' }}>Name:</span>
                      <p>{user.name}</p>
                    </div>
                    <div>
                      <span style={{ fontWeight: 600, color: '#666' }}>Email:</span>
                      <p>{user.email}</p>
                    </div>
                    <div>
                      <span style={{ fontWeight: 600, color: '#666' }}>Security Role:</span>
                      <p style={{ textTransform: 'capitalize' }}>{user.role.toLowerCase()}</p>
                    </div>
                  </div>
                </div>

                <div className="card" style={{ marginBottom: 0 }}>
                  <h3 className="card-title">Enterprise License</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '14px' }}>
                    <div className="comp-badge badge-risk-low" style={{ display: 'inline-block', width: 'fit-content', padding: '6px 12px', fontWeight: 700 }}>
                      Starter Plan active
                    </div>
                    <p style={{ fontSize: '12.5px', color: '#666', lineHeight: 1.4 }}>
                      Organization Sync ID: <code style={{ backgroundColor: '#F3F4F6', padding: '2px 4px', borderRadius: '4px', fontSize: '11px' }}>{user.activeOrganizationId || 'None'}</code>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
             N. SYSTEM DASHBOARD VIEW
             ========================================================= */}
          {activeTab === 'system-dashboard' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div className="card">
                <h3 className="card-title">Orchestrator Worker Node Diagnostics</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
                  {[
                    { agent: 'Competitor Discovery Agent', status: 'Standby / Healthy', latency: '350ms', memory: '45MB' },
                    { agent: 'Market Trend Agent', status: 'Standby / Healthy', latency: '480ms', memory: '52MB' },
                    { agent: 'Venture Capital Signal Agent', status: 'Standby / Healthy', latency: '310ms', memory: '38MB' },
                    { agent: 'Threat & Risk Agent', status: 'Standby / Healthy', latency: '520ms', memory: '64MB' },
                    { agent: 'Blue Ocean Opportunity Agent', status: 'Standby / Healthy', latency: '410ms', memory: '42MB' }
                  ].map((node) => (
                    <div key={node.agent} style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '10px', borderBottom: '1px solid #E5E7EB', fontSize: '13.5px' }}>
                      <div>
                        <strong>{node.agent}</strong>
                        <div style={{ display: 'flex', gap: '12px', fontSize: '11px', color: '#666', marginTop: '2px' }}>
                          <span>Latency: {node.latency}</span>
                          <span>•</span>
                          <span>Allocated Memory: {node.memory}</span>
                        </div>
                      </div>
                      <span className="comp-badge badge-risk-low" style={{ height: 'fit-content' }}>{node.status}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 className="card-title">Model State & Gateway Logs</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '13.5px', marginTop: '16px' }}>
                  <div>
                    <span style={{ fontWeight: 600, color: '#666' }}>Active LLM Provider:</span>
                    <p style={{ fontFamily: 'monospace', fontSize: '12.5px', marginTop: '2px' }}>Vertex AI (Gemini 2.5 Flash / Pro)</p>
                  </div>
                  <div>
                    <span style={{ fontWeight: 600, color: '#666' }}>Cloud Region Gateway:</span>
                    <p style={{ fontFamily: 'monospace', fontSize: '12.5px', marginTop: '2px' }}>us-central1 (Iowa, USA)</p>
                  </div>
                  <div>
                    <span style={{ fontWeight: 600, color: '#666' }}>Active Database Pipeline:</span>
                    <p style={{ fontFamily: 'monospace', fontSize: '12.5px', marginTop: '2px' }}>FS JSON Workspace Store v2</p>
                  </div>
                  <div style={{ borderTop: '1px solid #E5E7EB', paddingTop: '12px', marginTop: '8px' }}>
                    <span style={{ fontWeight: 600, color: '#666' }}>Platform Metrics:</span>
                    <div style={{ display: 'flex', gap: '20px', marginTop: '6px' }}>
                      <div>
                        <strong style={{ fontSize: '20px', display: 'block' }}>100%</strong>
                        <span style={{ fontSize: '11px', color: '#666' }}>Agent Liveness</span>
                      </div>
                      <div>
                        <strong style={{ fontSize: '20px', display: 'block' }}>0.01s</strong>
                        <span style={{ fontSize: '11px', color: '#666' }}>Orchestration Lag</span>
                      </div>
                      <div>
                        <strong style={{ fontSize: '20px', display: 'block' }}>None</strong>
                        <span style={{ fontSize: '11px', color: '#666' }}>Active Alerts</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// Export the application
export default function App() {
  return <MainApp />;
}
