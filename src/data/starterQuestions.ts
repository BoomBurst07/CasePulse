import type { CaseItem } from "../types/case";

export const starterQuestions: CaseItem[] = [
  {
    id: "CP-001",
    publishedDate: "2026-12-10",
    title: "Profitable on Paper, Short on Cash",
    scenario:
      "A mid-sized precision component manufacturer posted a 22% jump in annual net income to ₹18.4 crore. Over the same period, operating cash flow swung from +₹14.1 crore to -₹3.6 crore, and its revolving credit line hit 88% utilization. Accounts receivable days rose from 42 to 76, while inventory days climbed from 55 to 89. The board asks for the single most accurate diagnosis before approving next year's expansion capex.",
    format: "MCQ",
    options: [
      {
        id: "A",
        text: "The company is likely overstating revenue through improper cut-off entries.",
        trapExplanation:
          "Jumping straight to accounting impropriety ignores the clear working capital math visible on the balance sheet. Longer receivables and rising inventory explain the cash drain without assuming fraud.",
      },
      {
        id: "B",
        text: "Rapid growth is trapped in working capital expansion, creating a cash conversion squeeze.",
        trapExplanation:
          "Correct diagnosis. A 34-day jump in DSO and 34-day jump in DIO tie up months of revenue in unpaid invoices and unsold stock—classic profitable insolvency risk if capex proceeds unbuffered.",
      },
      {
        id: "C",
        text: "Depreciation charges declined this year, inflating net income relative to cash flow.",
        trapExplanation:
          "Lower depreciation actually increases net income and taxes, not operating cash flow deficits of this magnitude; depreciation is a non-cash add-back.",
      },
      {
        id: "D",
        text: "Gross margins must have compressed because revenue rose faster than collections.",
        trapExplanation:
          "Net income grew 22%, which contradicts a severe gross margin collapse unless non-operating gains occurred—and the scenario points squarely to DSO and DIO expansion.",
      },
    ],
    correctOptionIds: ["B"],
    difficulty: "Foundational",
    questionType: "New Question",
    domain: "Finance",
    profession: "Financial Analyst",
    keyFramework: "Cash Conversion Cycle (DSO + DIO − DPO)",
    executiveDebrief:
      "Growth consumes cash before it generates cash whenever customers pay slower and inventory sits longer. Adding 68 combined days to the Cash Conversion Cycle turns a healthy income statement into a liquidity crunch. Before greenlighting expansion capex, management must tighten credit terms, introduce milestone billing, and trim slow-moving SKUs to release trapped working capital.",
    companyContext: "",
    evolvesFromId: "",
  },
  {
    id: "CP-002",
    publishedDate: "2026-12-11",
    title: "The Middle-Tier Cannibalization Trap",
    scenario:
      "A B2B analytics SaaS firm currently sells two plans: Starter ($49/seat) and Enterprise ($149/seat). To lift mid-market conversion, the team introduces a Pro tier at $89/seat bundling SSO, scheduled exports, and Slack alerts—features that previously drove 62% of Enterprise upgrades. After 90 days, total new logo signups rose 18%, yet blended ARPU dropped 14% and net new ARR missed plan. Which actions directly address the core economic flaw?",
    format: "MSQ",
    options: [
      {
        id: "A",
        text: "Move SSO and audit-ready security controls back exclusively into the Enterprise tier.",
        trapExplanation:
          "Correct. Enterprise buyers pay a premium for governance and IT-mandated controls (the 'value fence'). Giving away SSO in Pro lets high-willingness-to-pay buyers trade down.",
      },
      {
        id: "B",
        text: "Eliminate the Pro tier immediately and return to only Starter and Enterprise.",
        trapExplanation:
          "Overcorrection. New logo signups grew 18%, proving real mid-market demand exists—the problem is poor feature fencing, not the existence of a middle tier.",
      },
      {
        id: "C",
        text: "Segment Pro by usage or team-size ceilings (e.g., max 15 seats or 10 scheduled exports).",
        trapExplanation:
          "Correct. Clear quantity and scale fences allow growing teams to adopt Pro smoothly while naturally graduating to Enterprise once usage validates ROI.",
      },
      {
        id: "D",
        text: "Drop the Enterprise price to $119/seat to narrow the gap with Pro.",
        trapExplanation:
          "Price cuts shrink revenue from existing high-value accounts without fixing the missing differentiation between tiers.",
      },
      {
        id: "E",
        text: "Re-examine upgrade cohorts to verify which features truly trigger IT procurement vs. end-user adoption.",
        trapExplanation:
          "Correct. Packaging decisions must separate bottom-up product-led triggers (Slack alerts) from top-down compliance triggers (SSO, SOC-2 logs, RBAC).",
      },
    ],
    correctOptionIds: ["A", "C", "E"],
    difficulty: "Intermediate",
    questionType: "New Question",
    domain: "Marketing",
    profession: "Product Manager",
    keyFramework: "Good-Better-Best Value Fencing",
    executiveDebrief:
      "A middle tier fails when it bundles the primary fence that kept Enterprise buyers paying a premium. Smart packaging separates usage-expanding features (which fuel adoption in Pro) from governance and scale thresholds (which lock high-value companies into Enterprise). Fix the fence before cutting list prices or killing a tier that already expanded top-of-funnel velocity.",
    companyContext: "",
    evolvesFromId: "",
  },
  {
    id: "CP-003",
    publishedDate: "2026-12-12",
    title: "Four Stations, One Real Output",
    scenario:
      "A specialty coffee roaster fulfills wholesale orders across four sequential stations: Roasting (220 bags/hr), Cooling & Degassing (180 bags/hr), Valve Sealing (95 bags/hr), and Carton Packing (200 bags/hr). Sales expects a 30% holiday surge next month. An investor offers funds to upgrade only one station this quarter. Which decision delivers the highest immediate increase in finished bags shipped per hour?",
    format: "MCQ",
    options: [
      {
        id: "A",
        text: "Upgrade Roasting from 220 to 300 bags/hr because flavor quality starts upstream.",
        trapExplanation:
          "Adding upstream capacity when downstream sealing handles only 95 bags/hr just piles roasted beans on the floor, raising work-in-process inventory and staleness.",
      },
      {
        id: "B",
        text: "Expand Carton Packing from 200 to 260 bags/hr to accelerate outbound trucks.",
        trapExplanation:
          "Packing is already running at under 50% utilization waiting for sealed bags. Faster packing produces zero extra output.",
      },
      {
        id: "C",
        text: "Upgrade Valve Sealing from 95 to at least 180 bags/hr to match the next tightest stage.",
        trapExplanation:
          "Correct. System throughput equals the slowest step (the constraint). Elevating Valve Sealing lifts total output from 95 to 180 bags/hr—nearly doubling shipments from one investment.",
      },
      {
        id: "D",
        text: "Split the budget evenly to boost all four stations by 12% each.",
        trapExplanation:
          "Uniform investment wastes 75% of the capital on non-bottleneck stations while only raising system throughput from 95 to 106 bags/hr.",
      },
    ],
    correctOptionIds: ["C"],
    difficulty: "Foundational",
    questionType: "New Question",
    domain: "Operations",
    profession: "Manager",
    keyFramework: "Theory of Constraints (TOC)",
    executiveDebrief:
      "An hour lost at a non-bottleneck is a mirage; an hour lost at the bottleneck is an hour lost for the entire factory. Valve Sealing caps the roaster at 95 bags/hr regardless of how fast Roasting or Packing run. Concentrate capital exclusively on elevating the constraint until it shifts—here, moving Valve Sealing to 180 bags/hr unlocks an 89% jump in throughput.",
    companyContext: "",
    evolvesFromId: "",
  },
  {
    id: "CP-004",
    publishedDate: "2026-12-13",
    title: "EBITDA Optics vs. Software Capitalization",
    scenario:
      "Two comparable enterprise software companies generate $40M in annual revenue and spend $12M in cash on engineering payroll. Company Alpha capitalizes $6M of qualifying application-development costs on the balance sheet and amortizes it over 3 years. Company Beta expenses the entire $12M immediately. Before adjusting for accounting policy differences, how does Company Alpha compare to Company Beta in Year 1?",
    format: "MCQ",
    options: [
      {
        id: "A",
        text: "Alpha reports higher operating cash flow and higher net income.",
        trapExplanation:
          "Partially true on cash-flow classification, yet incomplete as a comparative statement. Under US GAAP, capitalizing moves cash outflows to Investing Cash Flow (raising CFO and net income), while leaving Free Cash Flow completely unchanged—which Option C captures fully alongside EBITDA.",
      },
      {
        id: "B",
        text: "Alpha reports identical EBITDA and identical free cash flow.",
        trapExplanation:
          "EBITDA is NOT identical! Beta subtracts $12M from EBITDA, while Alpha subtracts only $6M from EBITDA (putting the other $6M in amortization, which sits below EBITDA).",
      },
      {
        id: "C",
        text: "Alpha reports $6M higher EBITDA, higher operating cash flow, and identical free cash flow.",
        trapExplanation:
          "Correct. Capitalizing shifts $6M of cash outflow from Operating Cash Flow (CFO) to Investing Cash Flow (CapEx). EBITDA rises by $6M, CFO rises by $6M, but Free Cash Flow (CFO − CapEx) stays completely unchanged!",
      },
      {
        id: "D",
        text: "Alpha reports higher free cash flow because amortization is a non-cash deduction.",
        trapExplanation:
          "Amortization is non-cash, so it never creates cash—and the $6M cash paid to engineers still left the bank account inside Investing Cash Flow.",
      },
    ],
    correctOptionIds: ["C"],
    difficulty: "Intermediate",
    questionType: "New Question",
    domain: "Accounting",
    profession: "Accountant",
    keyFramework: "Free Cash Flow Neutrality (CFO − CapEx)",
    executiveDebrief:
      "Software capitalization changes *where* engineering cash outflows appear on the financial statements, never *whether* the cash was spent. Alpha looks more profitable on EBITDA and stronger on Operating Cash Flow, which is why disciplined analysts always compare software peers on Free Cash Flow (or expense-adjusted EBIT) to strip out capitalization policy distortion.",
    companyContext: "",
    evolvesFromId: "",
  },
  {
    id: "CP-005",
    publishedDate: "2026-12-14",
    title: "Instant Payouts on a Thin-Margin Marketplace",
    scenario:
      "A freelance services marketplace charges sellers a 3.5% take rate and historically settled payouts in T+5 business days. Competitors launch free 'Instant Payouts' to attract top contractors. The CFO warns that settling in real time exposes the platform to chargeback losses before disputes appear, wipes out float interest, and triggers card-network push-to-debit fees of 0.45% per transfer. Which design choices make Instant Payouts economically sustainable?",
    format: "MSQ",
    options: [
      {
        id: "A",
        text: "Offer instant settlement exclusively to verified sellers with established tenure and low dispute history.",
        trapExplanation:
          "Correct. Risk-gating instant liquidity filters out synthetic identity fraud and first-time-seller bust-out attacks, protecting contribution margin.",
      },
      {
        id: "B",
        text: "Match competitors by waiving all instant payout fees across 100% of users on day one.",
        trapExplanation:
          "Absorbing 0.45% push fees plus chargeback losses out of a 3.5% take rate compresses gross margin sharply while inviting fraudsters to target your platform.",
      },
      {
        id: "C",
        text: "Introduce a rolling reserve or dynamic holdback on unusually large transactions.",
        trapExplanation:
          "Correct. Partial holdbacks (e.g., 80% instant, 20% released in T+5) deliver liquidity urgency while retaining a cushion for refunds or disputes.",
      },
      {
        id: "D",
        text: "Price instant transfers explicitly (e.g., 1.0%–1.5% optional fee) while keeping T+3 ACH free.",
        trapExplanation:
          "Correct. Optional convenience pricing self-selects sellers who genuinely value same-hour cash flow and turns a cost center into a profitable fintech attach product.",
      },
      {
        id: "E",
        text: "Stop monitoring chargebacks after payout completion since funds have already left the marketplace.",
        trapExplanation:
          "Once funds leave via push-to-debit, recoveries drop sharply; post-payout velocity monitoring and negative-balance recovery rules become even more critical.",
      },
    ],
    correctOptionIds: ["A", "C", "D"],
    difficulty: "Intermediate",
    questionType: "New Question",
    domain: "Fintech",
    profession: "Entrepreneur",
    keyFramework: "Risk-Adjusted Unit Economics",
    executiveDebrief:
      "In payments, speed is a credit decision. Paying out a seller before a buyer's bank or card settlement becomes final effectively extends an unsecured short-term loan. Sustainable instant-payout programs gate access by trust tier, price urgency transparently, and reserve holdbacks for anomalous spikes—turning a defensive feature request into a defensible fintech revenue stream.",
    companyContext: "",
    evolvesFromId: "",
  },
  {
    id: "CP-006",
    publishedDate: "2026-12-15",
    title: "Own the Stores or Franchise the Flag?",
    scenario:
      "A fast-growing urban wellness café chain operates 42 company-owned stores with 24% store-level EBITDA margins and a 26-month payback on $380K buildout costs. Demand from real-estate partners is surging across 12 tier-1 and tier-2 cities. The board debates pivoting entirely to an asset-light franchising model (6% royalty on gross sales, $40K franchise fee). Which condition most strongly justifies keeping flagship metro stores company-owned while franchising secondary markets?",
    format: "MCQ",
    options: [
      {
        id: "A",
        text: "Company-owned stores always deliver higher Return on Invested Capital (ROIC) than franchised royalties.",
        trapExplanation:
          "Actually the opposite is usually true: franchisees supply the buildout capital, so franchising generates far higher ROIC on corporate capital than owning every store.",
      },
      {
        id: "B",
        text: "Flagship control safeguards brand standards, menu innovation, and unit-economic proof points that anchor franchise value.",
        trapExplanation:
          "Correct. Retaining top-volume urban stores lets headquarters test products, maintain quality perception, and collect rich customer data—making the franchise rights more valuable across secondary markets.",
      },
      {
        id: "C",
        text: "Franchising eliminates all corporate legal and supply-chain liability immediately.",
        trapExplanation:
          "Brand damage from inconsistent franchisees still spills over to the parent, and franchisors must manage disclosure regulations, supply logistics, and quality audits.",
      },
      {
        id: "D",
        text: "Secondary cities never generate enough gross sales to cover a 6% royalty fee.",
        trapExplanation:
          "Lower rents and labor in tier-2 cities often allow strong unit profitability even with a 6% royalty—provided the core format stays simple.",
      },
    ],
    correctOptionIds: ["B"],
    difficulty: "Executive",
    questionType: "New Question",
    domain: "Strategy",
    profession: "Strategy Consultant",
    keyFramework: "Hybrid Asset-Light Strategy & ROIC",
    executiveDebrief:
      "Franchising shines on capital efficiency, not brand experimentation. Pure franchisors often lose touch with store-level execution and face friction when testing new digital workflows. A hybrid model—owning high-visibility flagship markets while franchising capital-intensive expansion corridors—captures both operational learning and high-ROIC growth.",
    companyContext: "",
    evolvesFromId: "",
  },
  {
    id: "CP-007",
    publishedDate: "2026-12-16",
    title: "The Early-Payment Discount Trade-Off",
    scenario:
      "Returning to the precision manufacturer from CP-001 (DSO at 76 days, revolver 88% drawn at 9.2% annual interest), the largest OEM customer now offers a deal: it will settle invoices in 16 days instead of 76 days in exchange for a 2% early-payment discount ('2/16, net 76'). Meanwhile, a bank proposes raising the revolver limit with stricter debt-service covenants. Which analytical conclusions are sound?",
    format: "MSQ",
    options: [
      {
        id: "A",
        text: "The annualized implied cost of taking the 2% discount is roughly 12.4%, which is more expensive than the 9.2% revolver.",
        trapExplanation:
          "Correct. Formula: (0.02 / 0.98) × (365 / 60) ≈ 12.4%. Strictly on interest rate math, the 2% discount costs ~320 bps more per year than existing bank debt.",
      },
      {
        id: "B",
        text: "A 2% discount is automatically cheaper than a 9.2% annual interest rate because 2 is smaller than 9.2.",
        trapExplanation:
          "Classic finance trap: comparing a 60-day flat discount against an annual percentage rate ignores compounding duration over 365 days.",
      },
      {
        id: "C",
        text: "Taking the discount could still be strategically justified if it avoids breaching bank covenants or unlocks capacity headroom.",
        trapExplanation:
          "Correct. When liquidity headroom is near exhaustion (88% drawn), avoiding a covenant default or equity dilution carries option value far exceeding a 320 bps spread.",
      },
      {
        id: "D",
        text: "Negotiating a 1% discount for 60-day acceleration (≈6.1% annualized) would beat the revolver rate outright.",
        trapExplanation:
          "Correct. (0.01 / 0.99) × (365 / 60) ≈ 6.1%, making it ~310 bps cheaper than drawing the revolver while instantly shrinking DSO.",
      },
      {
        id: "E",
        text: "Accepting the 2% discount permanently increases gross margin once cash arrives sooner.",
        trapExplanation:
          "Sales discounts reduce net revenue and gross margin dollar-for-dollar; faster cash helps liquidity and interest expense, never gross margin.",
      },
    ],
    correctOptionIds: ["A", "C", "D"],
    difficulty: "Executive",
    questionType: "Nuanced Take",
    domain: "Finance",
    profession: "Advisor",
    keyFramework: "Effective Annual Cost of Trade Credit",
    executiveDebrief:
      "First-order math compares nominal rates; executive judgment annualizes trade discounts *and* weighs covenant risk. At 2/16 net 76, the effective annual cost is ~12.4%—pricier than a 9.2% line. Yet when a borrower sits at 88% utilization, paying a modest liquidity premium or counter-offering at 1% (6.1% APR) protects solvency and negotiates from strength.",
    companyContext: "",
    evolvesFromId: "CP-001",
  },
  {
    id: "CP-008",
    publishedDate: "2026-12-16",
    title: "When Q4 Quota Discounts Break Net Retention",
    scenario:
      "Following the value-fencing redesign in CP-002, the SaaS firm's VP of Sales asks for temporary authority to grant 35% first-year discounts on annual Enterprise contracts closed in December to rescue the quarterly bookings target. The finance lead checks unit economics: gross margin is 78%, CAC payback is currently 15 months, and historical renewal churn doubles for customers acquired at >25% off list price. What is the sharpest counter-proposal?",
    format: "MCQ",
    options: [
      {
        id: "A",
        text: "Approve the 35% discount across the board so the sales team hits its Q4 quota bonus.",
        trapExplanation:
          "Hitting one quarter's bookings goal by dragging low-fit buyers onto the platform pushes CAC payback past 23 months and poisons next year's Net Revenue Retention.",
      },
      {
        id: "B",
        text: "Offer non-price concessions—such as extended onboarding, extra sandbox seats, or phased payment terms—tied to full list-price multi-year renewals.",
        trapExplanation:
          "Correct. Protecting the list-price anchor preserves renewal economics and ARR valuation multiples while still giving procurement a concrete reason to sign in December.",
      },
      {
        id: "C",
        text: "Raise list prices by 35% in November so sales can offer a 35% discount back to the original price.",
        trapExplanation:
          "Transparently inflating list prices erodes buyer trust and stalls late-stage procurement reviews.",
      },
      {
        id: "D",
        text: "Shift the entire sales force to monthly billing contracts with no upfront commitment.",
        trapExplanation:
          "Moving Enterprise buyers to monthly billing worsens cash collection and dramatically increases early churn risk.",
      },
    ],
    correctOptionIds: ["B"],
    difficulty: "Executive",
    questionType: "Nuanced Take",
    domain: "Marketing",
    profession: "Business Analyst",
    keyFramework: "Price Integrity & CAC Payback Guardrails",
    executiveDebrief:
      "A dollar of discounted ARR is never worth a dollar of full-price ARR. Deep discounts permanently reset the buyer's reference anchor, attracting price-sensitive accounts with weaker retention and inflating payback periods. Great revenue operators protect the rate card using value-add terms—implementation help, usage ramps, or multi-year price locks—rather than slashing headline price.",
    companyContext: "",
    evolvesFromId: "CP-002",
  },
  {
    id: "CP-009",
    publishedDate: "2026-12-17",
    title: "Solving One Bottleneck Creates the Next",
    scenario:
      "After upgrading Valve Sealing in CP-003, the coffee roaster doubled finished-bag throughput from 95 to 180 bags/hr. Three weeks later, wholesale clients complain of late afternoon deliveries and damaged cartons. On the floor, pallets are stacking up around the Loading Dock because only one carrier pickup window runs daily, and the new high-speed sealer increased seal-failure returns from 0.4% to 2.1%. Which moves belong in the immediate stabilization plan?",
    format: "MSQ",
    options: [
      {
        id: "A",
        text: "Add statistical sampling checks on seal temperature/pressure directly downstream of the new sealer.",
        trapExplanation:
          "Correct. Pushing defects faster multiplies scrap, customer returns, and shipping waste. Stabilizing quality restores true net throughput.",
      },
      {
        id: "B",
        text: "Slow the new sealer permanently back down to 95 bags/hr to ease dock congestion.",
        trapExplanation:
          "Surrendering 85 bags/hr of paid-for capacity solves dock symptoms by sacrificing the revenue needed to fund the upgrade.",
      },
      {
        id: "C",
        text: "Split carrier dispatches into staggered morning and late-afternoon pickup windows.",
        trapExplanation:
          "Correct. The system constraint has moved from Valve Sealing to the Loading Dock. Staggering outbound trucks levels flow without costly dock construction.",
      },
      {
        id: "D",
        text: "Increase safety stock of empty cartons at the Packing station.",
        trapExplanation:
          "Packing already has surplus capacity and extra carton stock won't clear outbound pallets or stop seal defects.",
      },
    ],
    correctOptionIds: ["A", "C"],
    difficulty: "Intermediate",
    questionType: "Nuanced Take",
    domain: "Operations",
    profession: "Business Analyst",
    keyFramework: "Shifting Constraint & First-Pass Yield",
    executiveDebrief:
      "Every TOC breakthrough moves the bottleneck elsewhere—that is Step 5 of the framework ('Do not let inertia become the constraint'). Here, doubling sealing speed shifted congestion to the outbound dock and exposed a seal-quality drift. Staggering carrier windows unlocks outbound flow while in-line quality checks protect First-Pass Yield before damaged pallets reach wholesale partners.",
    companyContext: "",
    evolvesFromId: "CP-003",
  },
  {
    id: "CP-010",
    publishedDate: "2026-12-17",
    title: "When Mobile Ordering Broke the Café Counter",
    scenario:
      "In 2017–2018, Starbucks saw booming adoption of Mobile Order & Pay across high-traffic urban cafés. Paradoxically, same-store transaction growth flattened and walk-in customers abandoned long morning lines. Mobile tickets printed straight into the same espresso bar queue as in-store orders, crowding the pickup counter with unclaimed cups and starving baristas of eye contact with guests. What operational principle explains the slowdown?",
    format: "MCQ",
    options: [
      {
        id: "A",
        text: "Digital ordering cannibalized loyalty members because mobile app users spent less per ticket.",
        trapExplanation:
          "Mobile users actually ordered with higher ticket sizes and frequency—the revenue leak came from walk-in abandonment caused by bar congestion.",
      },
      {
        id: "B",
        text: "Removing visible queue friction shifted arrival spikes onto a fixed-capacity production line without decoupling fulfillment.",
        trapExplanation:
          "Correct. Previously, a visible line acted as a natural throttle. Mobile ordering made demand invisible until 40 stickers flooded a single espresso bar at 8:15 AM, stalling both channels.",
      },
      {
        id: "C",
        text: "The app failed to integrate with credit card processors, causing payment timeouts at pickup.",
        trapExplanation:
          "Payment succeeded before tickets printed; the bottleneck was physical drink assembly and handoff clutter, not checkout rails.",
      },
      {
        id: "D",
        text: "Store managers deliberately slowed beverage prep to discourage mobile app tips.",
        trapExplanation:
          "Baristas were overwhelmed by peak-hour sticker surges; blaming store staff overlooks the architectural mismatch between digital intake and physical layout.",
      },
    ],
    correctOptionIds: ["B"],
    difficulty: "Intermediate",
    questionType: "Real-World Case",
    domain: "Technology",
    profession: "Product Manager",
    keyFramework: "Digital-to-Physical Queue Decoupling",
    executiveDebrief:
      "A great digital feature can break a physical business if it strips away the natural buffer that paced arrivals. When software accepts unlimited simultaneous orders, fulfillment capacity must be redesigned through order throttling, accurate dynamic wait times, and dedicated digital handoff zones.",
    companyContext:
      "Starbucks (2018) — After mobile order congestion stalled peak-hour throughput and frustrated walk-in shoppers, Starbucks redesigned café handoff counters, deployed order-sequenced tablet screens, introduced dedicated Mobile Order & Pay pickup stores, and later upgraded its Siren Craft System to balance cold, hot, and mobile drink queues.",
    evolvesFromId: "",
  },
  {
    id: "CP-011",
    publishedDate: "2026-12-21",
    title: "The Goodwill & Asset Impairment Reckoning",
    scenario:
      "Two years after reviewing software capitalization in CP-004, Company Alpha acquires a niche workflow startup for $28M, booking $18M in Goodwill and $6M in capitalized software. A competitor then ships a free bundled alternative, cutting the acquired unit's forecasted cash flows in half. Alpha's CFO suggests delaying any write-down for 12 months because 'impairment charges are non-cash anyway.' What accounting and governance realities apply?",
    format: "MSQ",
    options: [
      {
        id: "A",
        text: "A competitive shift that halves projected cash flows is a triggering event requiring an immediate impairment test.",
        trapExplanation:
          "Correct. Under both US GAAP (ASC 350/360) and IFRS (IAS 36), material adverse changes in market conditions legally trigger interim impairment testing—management cannot defer it to year-end.",
      },
      {
        id: "B",
        text: "Writing down impaired goodwill lowers cash on the balance sheet in the quarter the charge is recorded.",
        trapExplanation:
          "Incorrect. Goodwill impairment is a non-cash accounting charge that reduces operating income, retained earnings, and total assets—cash only left the door on the original acquisition date.",
      },
      {
        id: "C",
        text: "Even though non-cash, an impairment charge can tighten debt-to-equity or net-worth loan covenants.",
        trapExplanation:
          "Correct. Shrinking book equity directly increases leverage ratios (Debt/Equity), which can trigger technical covenant breaches unless lenders carve out non-cash write-downs.",
      },
      {
        id: "D",
        text: "Once goodwill is impaired and written down, Alpha can reverse the loss next year if revenue rebounds.",
        trapExplanation:
          "Incorrect under both US GAAP and IFRS! Goodwill impairment is strictly one-way and can never be reversed later, even if the unit recovers.",
      },
    ],
    correctOptionIds: ["A", "C"],
    difficulty: "Executive",
    questionType: "Nuanced Take",
    domain: "Accounting",
    profession: "Accountant",
    keyFramework: "Impairment Triggers & Covenant Impact",
    executiveDebrief:
      "Delaying a legally triggered impairment check is a governance failure, not conservative patience. While a write-down doesn't drain today's bank balance, it tells investors the acquisition destroyed capital—and its reduction in book equity can quietly trip Debt-to-Equity loan covenants. Transparent recognition pairs honesty with proactive lender communication.",
    companyContext: "",
    evolvesFromId: "CP-004",
  },
  {
    id: "CP-012",
    publishedDate: "2026-12-18",
    title: "When a Point-to-Point Network Runs Blind",
    scenario:
      "During severe winter storms in December 2022, a major low-cost U.S. airline canceled nearly 17,000 flights over 10 days—far worse than hub-and-spoke peers facing the exact same weather. Planes were parked safely, yet crews were stranded across dozens of cities with no automated link showing who was legally rested and available to fly. Which structural vulnerabilities compounded the collapse?",
    format: "MSQ",
    options: [
      {
        id: "A",
        text: "Point-to-point routing created higher cascading complexity when multiple mid-tier cities froze simultaneously.",
        trapExplanation:
          "Correct. Unlike a hub model where disruptions localize quickly, point-to-point routes interweave aircraft and crew across many cities, causing ripple effects across the entire map.",
      },
      {
        id: "B",
        text: "Legacy crew-scheduling software couldn't automatically re-match displaced pilots and flight attendants at scale.",
        trapExplanation:
          "Correct. Once cancellation volume exceeded manual phone-desk capacity, the airline literally lost track of crew positions, forcing a multi-day reset of the whole schedule.",
      },
      {
        id: "C",
        text: "Charging zero checked-bag fees caused baggage weight to prevent takeoffs in sub-zero air.",
        trapExplanation:
          "Cold air is actually denser and improves lift! Free checked bags had nothing to do with the crew-tracking software breakdown.",
      },
      {
        id: "D",
        text: "Under-investing in core operational technology relative to commercial growth left zero surge resilience.",
        trapExplanation:
          "Correct. Decades of prioritizing rapid route expansion and passenger-facing polish over backend crew-optimization tooling created catastrophic tail-risk fragility.",
      },
    ],
    correctOptionIds: ["A", "B", "D"],
    difficulty: "Executive",
    questionType: "Real-World Case",
    domain: "Operations",
    profession: "Manager",
    keyFramework: "Operational Resilience & Technical Debt",
    executiveDebrief:
      "Efficiency without recovery architecture turns rare disruptions into existential crises. Point-to-point networks lower normal-day turnaround costs, but they demand *stronger* real-time optimization software than hubs—not weaker. Treating core scheduling systems as a discretionary IT cost left a $1.1B+ lesson in operational fragility.",
    companyContext:
      "Southwest Airlines (2022) — During Winter Storm Elliott in December 2022, Southwest canceled ~16,900 flights, stranding over 2 million passengers and costing more than $1.1 billion in lost revenue, refunds, and reimbursements. Its legacy SkySolver crew-scheduling platform collapsed under cascading point-to-point disruptions, triggering a U.S. DOT consent order and over $1.3B in accelerated IT modernization.",
    evolvesFromId: "",
  },
  {
    id: "CP-013",
    publishedDate: "2026-12-19",
    title: "Zero Credit Risk, Fatal Duration Risk",
    scenario:
      "In 2021, a fast-growing regional bank absorbed a flood of startup deposits and invested tens of billions into long-duration U.S. Treasury bonds and agency mortgage-backed securities, classifying them as 'Held-to-Maturity' (HTM) so mark-to-market losses stayed off the income statement. When the Federal Reserve hiked rates aggressively over the next 12 months, deposits began withdrawing and the bank had to sell bonds at a $1.8B loss. What core risk management mistake caused the failure?",
    format: "MCQ",
    options: [
      {
        id: "A",
        text: "Default risk: U.S. Treasury bonds failed to pay scheduled coupons during the rate hike cycle.",
        trapExplanation:
          "Treasuries carry virtually zero credit/default risk. Their market price fell solely because newly issued bonds offered much higher yields.",
      },
      {
        id: "B",
        text: "Asset-liability duration mismatch combined with a concentrated, uninsured depositor base.",
        trapExplanation:
          "Correct. Funding 10-year fixed-rate assets with flighty, uninsured corporate checking deposits—without interest-rate hedges—meant rising rates eroded economic equity right as deposits ran.",
      },
      {
        id: "C",
        text: "Insufficient marketing spend to attract retail savings accounts during 2022.",
        trapExplanation:
          "Marketing spend does not fix billions in unhedged fixed-rate duration exposure sitting on a bank's balance sheet.",
      },
      {
        id: "D",
        text: "Excessive lending to speculative consumer crypto exchanges.",
        trapExplanation:
          "Unlike crypto lenders, the primary balance-sheet hole stemmed from supposedly 'safe' long-dated government securities colliding with sudden deposit outflows.",
      },
    ],
    correctOptionIds: ["B"],
    difficulty: "Executive",
    questionType: "Real-World Case",
    domain: "Finance",
    profession: "Financial Analyst",
    keyFramework: "Asset-Liability Management (ALM) & Duration",
    executiveDebrief:
      "Accounting labels do not erase economic reality. Placing 10-year bonds in a Held-to-Maturity bucket hides price swings only as long as you never need to sell them. When 90%+ of deposits sit above FDIC insurance limits inside one tight-knit industry, liquidity can evaporate in 48 hours—turning 'risk-free' credit into fatal duration risk.",
    companyContext:
      "Silicon Valley Bank (2023) — Rapid startup-deposit inflows in 2020–2021 led SVB to park ~$91B in long-dated HTM securities without adequate interest-rate swaps. When rising rates drove ~$15B+ in unrealized HTM losses and SVB announced a $1.8B AFS sale alongside an emergency equity raise on March 8, 2023, venture-backed depositors attempted to withdraw $42B in a single day, causing regulators to close the bank on March 10.",
    evolvesFromId: "",
  },
  {
    id: "CP-014",
    publishedDate: "2026-12-19",
    title: "Addicted to the Wrong Revenue Line",
    scenario:
      "In 2004, an incumbent video-rental giant generated roughly 16% of its revenue—and a far larger share of its net profit—from customer late fees. When a subscription rival eliminated late fees entirely with flat monthly pricing and mail delivery, the incumbent publicly launched a 'No Late Fees' campaign—only to quietly reintroduce restocking fees weeks later when earnings plunged. Why couldn't the incumbent simply copy its challenger?",
    format: "MCQ",
    options: [
      {
        id: "A",
        text: "Postal delivery was legally prohibited for publicly traded retail chains.",
        trapExplanation:
          "There was no legal barrier; the incumbent eventually built its own online DVD-by-mail service, Total Access, years later.",
      },
      {
        id: "B",
        text: "Customers actively preferred driving to physical stores to pay late penalties.",
        trapExplanation:
          "Late fees were the single most hated part of the customer experience, which is exactly why eliminating them fueled viral word-of-mouth adoption.",
      },
      {
        id: "C",
        text: "Cutting late fees wiped out high-margin profit instantly while fixed store leases remained unchanged.",
        trapExplanation:
          "Correct. Business-model conflict: eliminating a resented profit engine hurts current-quarter EBITDA far faster than subscription growth replaces it, trapping incumbents in short-term earnings defense.",
      },
      {
        id: "D",
        text: "The challenger held exclusive studio rights blocking every other distributor from renting DVDs.",
        trapExplanation:
          "Studios licensed DVDs broadly to multiple distributors; the incumbent's real barrier was internal incentive misalignment, not content exclusivity.",
      },
    ],
    correctOptionIds: ["C"],
    difficulty: "Foundational",
    questionType: "Real-World Case",
    domain: "Strategy",
    profession: "Entrepreneur",
    keyFramework: "Innovator's Dilemma & Profit-Pool Conflict",
    executiveDebrief:
      "Disruptors rarely beat incumbents by building superior technology overnight—they attack the profit line the incumbent *cannot afford* to give up. Punitive fees (late penalties, overdraft charges, hidden roaming) are magnets for subscription challengers because matching them immediately collapses the incumbent's existing margin structure.",
    companyContext:
      "Blockbuster & Netflix (2000–2010) — Blockbuster famously declined to buy Netflix for $50M in 2000 and earned nearly $800M in late fees at its peak. When it finally cut late fees in 2005 amid falling margins and heavy debt from store leases and a Viacom spin-off, Wall Street punished the near-term profit drop. Netflix compounded flat-fee convenience into streaming dominance; Blockbuster filed for bankruptcy in 2010.",
    evolvesFromId: "",
  },
  {
    id: "CP-015",
    publishedDate: "2026-12-20",
    title: "When Creative Freedom Doubled the Brick Bill",
    scenario:
      "By 2003, a legendary toy manufacturer hovered near bankruptcy with $800M in debt. Over the prior decade, product designers had unleashed thousands of unique, custom-molded plastic parts to chase movies, theme parks, and video games—ballooning unique elements from ~6,000 to over 14,000. Factories retooled constantly, inventories swelled, and the company lost money on every flagship box. Which turnaround actions restored profitability?",
    format: "MSQ",
    options: [
      {
        id: "A",
        text: "Cut unique component SKUs sharply (roughly in half) and force designers to work within strict reusable brick libraries.",
        trapExplanation:
          "Correct. Standardizing parts slashes molding capex, boosts factory run lengths, and restores economies of scale without killing creativity inside the box.",
      },
      {
        id: "B",
        text: "Double down on theme parks and non-core apparel licensing to diversify away from plastic bricks.",
        trapExplanation:
          "Diversifying away from the profitable core is exactly what drained cash and management focus; the turnaround sold majority control of theme parks to stabilize liquidity.",
      },
      {
        id: "C",
        text: "Give designers strict unit-cost ceilings tied to standardized production costs before greenlighting any new set.",
        trapExplanation:
          "Correct. Linking creative ideation directly to Design-for-Manufacturing cost guardrails prevented designers from inventing bespoke $0.50 molds for low-volume kits.",
      },
      {
        id: "D",
        text: "Sell off core classic brick sets so retail shelves only carry licensed Hollywood tie-ins.",
        trapExplanation:
          "Evergreen core themes (City, Technic) provide stable year-round cash flow without volatile Hollywood royalty swings or boom-bust box-office risk.",
      },
    ],
    correctOptionIds: ["A", "C"],
    difficulty: "Intermediate",
    questionType: "Real-World Case",
    domain: "Consulting",
    profession: "Strategy Consultant",
    keyFramework: "SKU Rationalization & Core Turnaround",
    executiveDebrief:
      "Complexity is a silent margin tax. Every unique color, mold, and SKU adds changeover downtime, forecast error, and dead inventory across the entire supply chain. Cutting complexity in half doesn't constrain innovation—it refocuses creativity onto the repeatable core system that earns industry-leading margins.",
    companyContext:
      "LEGO Group (2003–2004) — Facing near-insolvency under soaring debt and a 30% sales drop in 2003, incoming CEO Jørgen Vig Knudstorp executed a textbook turnaround: slashing unique parts from ~14,200 down to ~7,000, selling majority control of Legoland parks, imposing cost transparency on designers, and rebuilding around the core brick system—setting up a decade of record global growth.",
    evolvesFromId: "",
  },
  {
    id: "CP-016",
    publishedDate: "2026-12-21",
    title: "Bundling Out of Commodity Payments",
    scenario:
      "As online commerce matured after 2020, raw card-processing fees faced intense pricing pressure from banks, local rails, and competing gateways. A leading API-first fintech responded by accelerating adoption of adjacent modules—automated subscription billing, global sales tax calculation, fraud prevention, and treasury accounts—built directly atop the same single integration. Strategically, what does this multi-product bundle accomplish?",
    format: "MCQ",
    options: [
      {
        id: "A",
        text: "It forces every merchant to migrate off card payments to proprietary cryptocurrency tokens.",
        trapExplanation:
          "Merchants still rely heavily on cards, bank debits, and local wallets; value creation came from workflow software layered on top of payments.",
      },
      {
        id: "B",
        text: "It lifts high-margin software attach rates, increases switching costs, and defends net revenue retention when raw processing spreads compress.",
        trapExplanation:
          "Correct. Turning a transaction pipe into the merchant's financial operating system captures recurring SaaS-like revenue and keeps customers expanding even if processing margins tighten.",
      },
      {
        id: "C",
        text: "It eliminates all compliance obligations across VAT, GST, and international KYC rules.",
        trapExplanation:
          "Selling tax and treasury products actually *expands* regulatory responsibility—which is precisely why merchants gladly pay for software that absorbs that complexity.",
      },
      {
        id: "D",
        text: "It sacrifices developer experience to rely purely on enterprise call-center sales.",
        trapExplanation:
          "Modular APIs allow developers to activate Billing or Tax with a few lines of code, preserving low-friction adoption alongside enterprise expansion.",
      },
    ],
    correctOptionIds: ["B"],
    difficulty: "Intermediate",
    questionType: "Real-World Case",
    domain: "Fintech",
    profession: "Advisor",
    keyFramework: "Multi-Product Compounding & Switching Costs",
    executiveDebrief:
      "Raw payment processing inevitably drifts toward commoditization. Platforms protect durability by embedding directly into adjacent compliance and revenue workflows—billing, tax, fraud, reconciliation—where the cost of ripping out the integration exceeds any 10 bps discount offered by a rival processor.",
    companyContext:
      "Stripe (2020–2023) — Facing macro tightening and aggressive processor competition, Stripe expanded its Revenue and Finance Automation suite (Billing, Tax, Revenue Recognition, Radar, Sigma). By 2023, its Revenue and Finance Automation business crossed a $500M annual run rate while keeping net processing growth resilient across startups and Fortune 500 enterprises.",
    evolvesFromId: "",
  },
  {
    id: "CP-017",
    publishedDate: "2026-12-20",
    title: "When Regulators Cap Your Instant-Payout Fee",
    scenario:
      "Building on the freelance marketplace instant-payout program in CP-005, assume a regulator unexpectedly caps optional instant-payout fees at 0.50%—barely covering the 0.45% push-to-debit network rail cost and leaving almost zero cushion for dispute losses. Top sellers now treat same-hour liquidity as table stakes. Which strategic pivots preserve both marketplace retention and contribution margin?",
    format: "MSQ",
    options: [
      {
        id: "A",
        text: "Route eligible payouts over lower-cost real-time bank rails (e.g., UPI/FedNow/RTP) where network cost sits far below card push fees.",
        trapExplanation:
          "Correct. Swapping the underlying rail attacks variable cost directly, turning a 0.05% spread back into healthy unit economics without raising user fees.",
      },
      {
        id: "B",
        text: "Bundle free instant payouts into a paid monthly seller membership alongside analytics, priority ranking, and lower marketplace commissions.",
        trapExplanation:
          "Correct. Shifting from per-transaction surcharge to a recurring subscription captures predictable revenue and strengthens seller lock-in.",
      },
      {
        id: "C",
        text: "Keep card push-to-debit for every seller—including brand-new unverified accounts—and absorb fraud losses out of investor cash.",
        trapExplanation:
          "Unsustainable cash burn that attracts sophisticated fraud rings right when fee cushions vanish.",
      },
      {
        id: "D",
        text: "Offer sellers an instant-spend virtual wallet/debit card funded immediately inside the platform to earn interchange on outbound spend.",
        trapExplanation:
          "Correct. Keeping funds inside a closed-loop platform wallet avoids external push fees, restores float benefits, and opens a fresh interchange revenue stream.",
      },
    ],
    correctOptionIds: ["A", "B", "D"],
    difficulty: "Executive",
    questionType: "Nuanced Take",
    domain: "Fintech",
    profession: "Product Manager",
    keyFramework: "Rail Optimization & Closed-Loop Monetization",
    executiveDebrief:
      "When regulation squeezes one fee line, strong fintech product leaders re-architect *both* the cost rail and the value loop. Migrating volume onto low-cost real-time bank rails cuts unit cost; bundling liquidity into subscriptions stabilizes revenue; and closed-loop wallets keep balances working inside the ecosystem.",
    companyContext: "",
    evolvesFromId: "CP-005",
  },
  {
    id: "CP-018",
    publishedDate: "2026-12-21",
    title: "Franchisee Pushback on the Digital Loyalty Fee",
    scenario:
      "Extending the hybrid wellness café strategy from CP-006, headquarters rolls out a mandatory 1.5% gross-sales 'Digital & Loyalty Levy' to fund a mobile app and unified rewards engine. Several regional franchisees push back publicly: their local POS hardware upgrade costs $18K per store, and they see no clear path to recouping that outlay inside 18 months. What is the most effective consulting recommendation to align both sides?",
    format: "MCQ",
    options: [
      {
        id: "A",
        text: "Threaten immediate termination of franchise agreements unless owners sign within 14 days.",
        trapExplanation:
          "Coercing franchise operators destroys field execution, triggers litigation, and guarantees poor app promotion at the counter where customers actually download it.",
      },
      {
        id: "B",
        text: "Abandon the mobile loyalty program completely so franchisees never face tech upgrades.",
        trapExplanation:
          "Giving up first-party digital data cedes long-term competitive ground to digitally native chains.",
      },
      {
        id: "C",
        text: "Pilot the app in corporate flagship stores first, co-fund hardware depreciation, and tie the levy ramp to verified incremental store-level ticket lift.",
        trapExplanation:
          "Correct. Franchisors must prove unit-economic ROI with their own skin in the game. Pilot metrics, phased fee ramps, and hardware co-investment turn skeptical operators into enthusiastic advocates.",
      },
      {
        id: "D",
        text: "Double the royalty fee on walk-in cash orders to punish stores that haven't upgraded yet.",
        trapExplanation:
          "Punitive fees fracture system trust and incentivize owners to divert customers away from brand initiatives.",
      },
    ],
    correctOptionIds: ["C"],
    difficulty: "Foundational",
    questionType: "Nuanced Take",
    domain: "Consulting",
    profession: "Strategy Consultant",
    keyFramework: "Stakeholder Incentive Alignment (Four-Wall Economics)",
    executiveDebrief:
      "In franchising, corporate revenue comes from royalties on *top-line sales*, while franchisee income comes from *four-wall profit*. A system-wide initiative that looks exciting at HQ stalls instantly if store-level payback looks bleak. Proving lift in flagship stores and sharing upfront transition costs aligns both P&Ls before mandating rollout.",
    companyContext: "",
    evolvesFromId: "CP-006",
  },
];
