"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CustomerAgent = void 0;
const db_1 = require("../db");
const llm_1 = require("./llm");
class CustomerAgent {
    async run(workspaceId, companyName, industry, description) {
        // 1. Initial Logs
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'CustomerIntelligence',
            type: 'info',
            message: `🔍 Customer Intelligence: Initiating Ideal Customer Profile (ICP) synthesis and persona discovery...`
        });
        await new Promise((resolve) => setTimeout(resolve, 600));
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'CustomerIntelligence',
            type: 'info',
            message: `📡 Persona mapping: Extracting decision drivers, high-resonance tech requirements, and budget friction limits...`
        });
        // Run Gemini
        const geminiResult = await this.runWithGemini(companyName, industry, description);
        await new Promise((resolve) => setTimeout(resolve, 500));
        if (geminiResult && geminiResult.length > 0) {
            await db_1.db.addAgentLog({
                id: crypto.randomUUID(),
                workspaceId,
                timestamp: new Date().toISOString(),
                agentName: 'CustomerIntelligence',
                type: 'success',
                message: `✅ Persona analysis complete! Successfully synthesized ${geminiResult.length} key buyer personas.`
            });
            return geminiResult;
        }
        // High-fidelity fallback
        const simulatedResult = this.runSimulation(companyName, industry, description);
        await db_1.db.addAgentLog({
            id: crypto.randomUUID(),
            workspaceId,
            timestamp: new Date().toISOString(),
            agentName: 'CustomerIntelligence',
            type: 'success',
            message: `✅ Simulation complete! Mapped ${simulatedResult.length} buyer persona models.`
        });
        return simulatedResult;
    }
    async runWithGemini(companyName, industry, description) {
        const systemInstruction = `You are an expert Customer Persona & Ideal Customer Profile (ICP) Synthesis Agent.
Based on the company name, industry, and description, identify exactly 2 rich buyer personas.
One should be the primary buyer (e.g. Director, VP, CTO) and one should be a key champion/influencer.
Return your response as a clean, structured JSON array matching CustomerAgentResult[].`;
        const prompt = `Company: "${companyName}"
Industry: "${industry}"
Description: "${description}"

Provide exactly 2 personas. Return a JSON array of objects with the exact schema:
[
  {
    "personaName": "Detailed title (e.g. VP of Technical Operations)",
    "roleType": "Primary Buyer" or "Key Influencer & Champion",
    "demographics": "Detailed context of their typical background, goals, and organizational scope...",
    "painPoints": ["Specific pain point 1", "Specific pain point 2", "Specific pain point 3"],
    "resonanceDrivers": ["How your solution directly solves pain 1", "Value driver 2", "Moat driver 3"],
    "buyingCriteria": ["Must-have criteria 1", "Criteria 2", "Criteria 3"]
  }
]`;
        return (0, llm_1.runStructuredPrompt)(systemInstruction, prompt);
    }
    runSimulation(companyName, industry, description) {
        const ind = industry.toLowerCase();
        if (ind.includes('health') || ind.includes('med') || ind.includes('biotech')) {
            return [
                {
                    personaName: 'Chief Medical Information Officer (CMIO)',
                    roleType: 'Primary Buyer',
                    demographics: 'Typically a senior clinician with 15+ years of experience who bridges clinical practice and IT strategy. Manages vendor selection pipelines for EHR, diagnostics, and patient safety systems.',
                    painPoints: [
                        'Severe clinical staff burnout due to cognitive load from clunky UI workflow systems.',
                        'Severe interoperability drag between Epic, Cerner, and specialized departmental software.',
                        'HIPAA and security compliance bottlenecks stalling speed-to-market of new digital initiatives.'
                    ],
                    resonanceDrivers: [
                        `Direct workflow optimization matching ${companyName}'s clinical automation rules.`,
                        'Zero-friction API connectors that securely bridge legacy EHR data pipelines on-demand.',
                        'Built-in SOC2 and HIPAA-compliant data lakes that shorten compliance reviews.'
                    ],
                    buyingCriteria: [
                        '100% HIPAA compliance & direct Epic/Cerner API verification.',
                        'Minimal training time for clinical staff (proven less than 2 hours).',
                        'SLA-backed uptime guarantees exceeding 99.95%.'
                    ]
                },
                {
                    personaName: 'VP of Clinical Operations & Staffing',
                    roleType: 'Key Influencer & Champion',
                    demographics: 'Focuses on hospital productivity, nurse scheduling efficiency, and patient discharge velocities. Highly protective of staff time and operational budgets.',
                    painPoints: [
                        'Unplanned nurse staff churn due to volatile scheduling and overload.',
                        'Lack of real-time operational dashboard indicators to predict clinical bottlenecks.',
                        'Long patient discharge backlogs dragging down beds utility metrics.'
                    ],
                    resonanceDrivers: [
                        `Dynamic predictive analytics built inside the ${companyName} operations layer.`,
                        'Automated, zero-touch scheduling modules that respect clinical shift constraints.',
                        'Collaborative workflow alerts keeping care teams synchronized in real-time.'
                    ],
                    buyingCriteria: [
                        'Immediate reduction in administrative scheduling times.',
                        'Clean, beautiful, mobile-first design for clinical workers on-the-go.',
                        'Direct integrations with existing scheduling registries.'
                    ]
                }
            ];
        }
        else if (ind.includes('fin') || ind.includes('bank') || ind.includes('pay')) {
            return [
                {
                    personaName: 'Head of Corporate Treasury & Finance',
                    roleType: 'Primary Buyer',
                    demographics: 'Senior finance leader responsible for asset-liability management, liquidity risk, and capital allocations. Prefers rigid, secure, auditable tools with strict access permissions.',
                    painPoints: [
                        'Manual cash sweeps and high capital fragmentation across multiple regional bank accounts.',
                        'Low yields on corporate reserves leading to capital depreciation.',
                        'Inefficient reconciliation timelines dragging down monthly closing books.'
                    ],
                    resonanceDrivers: [
                        `Automated algorithmic cash routing pipelines developed by ${companyName}.`,
                        'Real-time automated reconciliation with ledger entries sync in QuickBooks/NetSuite.',
                        'Unified cash dashboard displaying real-time global capital allocations.'
                    ],
                    buyingCriteria: [
                        'Advanced multi-signature security permissions and audit trails.',
                        'Direct, certified API links with tier-1 banking institutions.',
                        'Zero-friction, instant capital sweeps without liquidity locks.'
                    ]
                },
                {
                    personaName: 'VP of Product Engineering / CTO',
                    roleType: 'Key Influencer & Champion',
                    demographics: 'Leads tech and engineering for high-growth tech platforms. Focuses heavily on payment throughputs, API ledger stability, and ledger stability.',
                    painPoints: [
                        'Double-entry booking errors in legacy internal database pipelines.',
                        'High API latencies dragging down checkout conversions on-site.',
                        'Complex regional compliance rules (PSD2, PCI-DSS) stalling global expansion.'
                    ],
                    resonanceDrivers: [
                        `High-throughput ledger infrastructure backed by ${companyName}'s framework.`,
                        'Low-latency APIs that scale effortlessly during peak sales traffic.',
                        'Pre-packaged internationalization rules and localized compliance shields.'
                    ],
                    buyingCriteria: [
                        'Well-documented developer SDKs and RESTful API endpoints.',
                        'Direct support for high-throughput concurrency workloads.',
                        'Real-time webhooks with robust retry strategies.'
                    ]
                }
            ];
        }
        else {
            return [
                {
                    personaName: 'Director of Technical Operations / Platform Lead',
                    roleType: 'Primary Buyer',
                    demographics: 'Infrastructure operator focused on workflow efficiency, cloud compute costs, and multi-tenant tool consolidation across SaaS platforms.',
                    painPoints: [
                        'Data silos across separate project boards, causing workflow fragmentation.',
                        'Lack of unified observability over cross-department automation flows.',
                        'High software licensing fees due to seat-based pricing structures.'
                    ],
                    resonanceDrivers: [
                        `Unified operational board architecture optimized by ${companyName}.`,
                        'Centralized control board to build and audit multi-channel automated workflows.',
                        'Flexible usage-based pricing models that scale on compute consumption.'
                    ],
                    buyingCriteria: [
                        'Seamless SOC2 Type II compliance credentials.',
                        'Direct integrations with Slack, GitHub, Teams, and Jira.',
                        'High developer customization capabilities via custom JS or Webhooks.'
                    ]
                },
                {
                    personaName: 'Lead Product Manager / Scrum Master',
                    roleType: 'Key Influencer & Champion',
                    demographics: 'Day-to-day organizer of engineering, product design, and delivery sprints. Highly active in collaborative workspaces.',
                    painPoints: [
                        'Out-of-date project trackers requiring constant manual updates.',
                        'Poor cross-functional visibility causing misalignments on sprint objectives.',
                        'Onboarding drag for newly hired team members on internal software setups.'
                    ],
                    resonanceDrivers: [
                        `Automated status log tickers and liveness indicators from ${companyName}.`,
                        'Interactive collaborative dashboards that represent the strategy canvas directly.',
                        'Super intuitive self-serve onboarding that gets teams up and running in minutes.'
                    ],
                    buyingCriteria: [
                        'Beautiful, engaging, responsive UI design.',
                        'No-code interactive workflow templates.',
                        'High speed page transitions and instant updates.'
                    ]
                }
            ];
        }
    }
}
exports.CustomerAgent = CustomerAgent;
