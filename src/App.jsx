import React, { useState, useMemo } from 'react';
import {
  Calendar,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  PoundSterling,
  Users,
  Waves,
  Plus,
  Copy,
  Check,
  ShieldAlert,
  FileText,
  Sliders,
  Award,
  Anchor,
  ChevronRight,
  Info,
} from 'lucide-react';

// Rutland Sailing Club Brand Palette:
// Deep Navy: #0C2340 | Royal Blue: #1D4ED8 | Burgee Crimson: #C8102E | Crisp White: #FFFFFF

const INITIAL_RATES = {
  fuelPerRibPerDay: 45,
  wearAndTearPerRibPerDay: 35,
  tractorWearPerDay: 25,
  trophyBudgetDefault: 150,
  galleySplitPercent: 20, // % of galley net margin credited to event P&L
};

const INITIAL_EVENTS = [
  {
    id: 'evt-1',
    name: 'RS200 & RS400 Spring Inland Championship',
    classAssociation: 'RS Class Association',
    dates: '18–19 Apr 2026',
    stage: 3, // 1: Bid, 2: 6-Wk Lock-in, 3: 14-Day Go/No-Go, 4: Wash-up
    status: 'warning', // on-track | warning | cancelled | confirmed
    eventLead: 'Mark Harrison (RS Fleet Capt.)',
    scLiaison: 'Archie (Vice Commodore)',
    raceOfficer: 'John Stevenson (PRO)',
    entryFee: 55,
    confirmedEntries: 38,
    breakEvenEntries: 35,
    targetEntries: 50,
    campervans: 14,
    campervanFee: 25,
    ribsRequired: 4,
    days: 2,
    coxswainsConfirmed: 3, // Needs 4 (50% host fleet = 2, central pool = 2)
    hostFleetCoxswains: 1, // Short by 1 from host fleet
    roConfirmed: true,
    galleyPreBookedMeals: 52,
    waterLevelStatus: 'amber', // green | amber | red
    slipwayPlan:
      'Slipways 1 & 2 viable; Slipway 3 shallow at current Anglian Water level.',
    isStrategicException: false,
    trophySpend: 180,
    notes:
      'Entries above break-even (38 vs 35). Host fleet still needs 1 more coxswain before Gate 3 lock.',
  },
  {
    id: 'evt-2',
    name: 'ILCA Midlands Grand Prix',
    classAssociation: 'UKLA',
    dates: '09 May 2026',
    stage: 2,
    status: 'on-track',
    eventLead: 'Sarah Jenkins (ILCA Capt.)',
    scLiaison: 'Sarah M. (SC Member)',
    raceOfficer: 'Pauline Wright',
    entryFee: 30,
    confirmedEntries: 44,
    breakEvenEntries: 25,
    targetEntries: 45,
    campervans: 6,
    campervanFee: 20,
    ribsRequired: 3,
    days: 1,
    coxswainsConfirmed: 3,
    hostFleetCoxswains: 2,
    roConfirmed: true,
    galleyPreBookedMeals: 0, // 1-day event
    waterLevelStatus: 'green',
    slipwayPlan: 'All main launching ramps clear for single-handers.',
    isStrategicException: false,
    trophySpend: 120,
    notes:
      'Strong early entry. Host fleet has covered 2 of 3 RIB driver slots.',
  },
  {
    id: 'evt-3',
    name: 'Flying Fifteen National Inland Championship',
    classAssociation: 'UKFFA',
    dates: '13–14 Jun 2026',
    stage: 1,
    status: 'on-track',
    eventLead: 'David Clarke (FF Fleet Capt.)',
    scLiaison: 'Archie (Vice Commodore)',
    raceOfficer: 'TBC',
    entryFee: 65,
    confirmedEntries: 18,
    breakEvenEntries: 28,
    targetEntries: 35,
    campervans: 12,
    campervanFee: 25,
    ribsRequired: 4,
    days: 2,
    coxswainsConfirmed: 2,
    hostFleetCoxswains: 2,
    roConfirmed: false,
    galleyPreBookedMeals: 40,
    waterLevelStatus: 'amber',
    slipwayPlan: 'Requires Hoist + Deep-Water Slipway 1 due to keel draft.',
    isStrategicException: true,
    trophySpend: 250,
    notes: 'Prestige keelboat event. Hoist check required 6 weeks out.',
  },
  {
    id: 'evt-4',
    name: 'Youth & Junior Optimist Open',
    classAssociation: 'IOCA UK',
    dates: '04–05 Jul 2026',
    stage: 1,
    status: 'on-track',
    eventLead: 'Claire Turner (Youth Rep)',
    scLiaison: 'Tom B. (SC Member)',
    raceOfficer: 'Ian Roberts',
    entryFee: 40,
    confirmedEntries: 22,
    breakEvenEntries: 30,
    targetEntries: 60,
    campervans: 20,
    campervanFee: 25,
    ribsRequired: 5,
    days: 2,
    coxswainsConfirmed: 4,
    hostFleetCoxswains: 3,
    roConfirmed: true,
    galleyPreBookedMeals: 75,
    waterLevelStatus: 'green',
    slipwayPlan: 'Beach & Slipway 2 ideal for Optimist launch.',
    isStrategicException: true,
    trophySpend: 160,
    notes: 'Parent PB2 drivers filling 3 of 5 coxswain slots.',
  },
];

const INITIAL_ROSTER = [
  {
    id: 'v1',
    name: 'Dave Wilkins',
    role: 'Senior Coxswain / Shore Lead',
    weekendsUsed: 2,
    annualCap: 3,
    traineePaired: 'Liam P. (Youth PB2)',
  },
  {
    id: 'v2',
    name: 'Fiona Wilkins',
    role: 'Core Admin / Results & Tally',
    weekendsUsed: 2,
    annualCap: 3,
    traineePaired: 'Hannah S. (Fleet Admin)',
  },
  {
    id: 'v3',
    name: 'John Stevenson',
    role: 'Principal Race Officer (PRO)',
    weekendsUsed: 2,
    annualCap: 3,
    traineePaired: 'Mark H. (Trainee RO)',
  },
  {
    id: 'v4',
    name: 'Greg Dawson',
    role: 'Senior Coxswain (Cruiser Fleet)',
    weekendsUsed: 1,
    annualCap: 3,
    traineePaired: 'None',
  },
  {
    id: 'v5',
    name: 'Pauline Wright',
    role: 'Club Race Officer',
    weekendsUsed: 1,
    annualCap: 3,
    traineePaired: 'Ben T. (Assistant RO)',
  },
  {
    id: 'v6',
    name: 'Steve Irish',
    role: 'Senior Coxswain / Mark Layer',
    weekendsUsed: 3,
    annualCap: 3,
    traineePaired: 'Chloe R. (PB2)',
  },
];

const NOR_CLAUSES = [
  {
    title: 'Clause 1: 14-Day Minimum Entry Go / No-Go Cut-Off',
    text: 'The Organising Authority (Rutland Sailing Club) reserves the right to cancel or postpone the event if fewer than [MIN_ENTRIES] valid paid entries have been received by 17:00 on the date 14 days prior to the first scheduled warning signal. In the event of cancellation under this clause, entry fees will be refunded in full.',
  },
  {
    title: 'Clause 2: Reservoir Water Levels & Launching Contingency',
    text: 'Rutland Water is an operational water supply reservoir managed by Anglian Water. If reservoir water levels, slipway availability, or water quality conditions render safe launching, recovery, or racing unviable, the Organising Authority may restrict entry numbers, modify the schedule, or cancel the event up to 48 hours prior to registration.',
  },
  {
    title: 'Clause 3: Galley & Evening Meal Pre-Booking Cut-Off',
    text: 'Competitor evening meals and catering packages must be booked and paid online no later than 7 days prior to the event. Walk-up catering availability on the weekend cannot be guaranteed.',
  },
  {
    title: 'Clause 4: Mandatory Biosecurity ("Check, Clean, Dry")',
    text: 'All visiting boats, trolleys, and RIBs must comply strictly with Anglian Water’s Check, Clean, Dry biosecurity protocol prior to entering the dinghy park or launching at Rutland Sailing Club.',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('calendar'); // calendar | roster | rates | new-bid
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [roster, setRoster] = useState(INITIAL_ROSTER);
  const [rates, setRates] = useState(INITIAL_RATES);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [copiedClause, setCopiedClause] = useState(null);
  const [noticeBanner, setNoticeBanner] = useState('');

  // New Bid Form State
  const [newBid, setNewBid] = useState({
    name: '',
    classAssociation: '',
    dates: '',
    eventLead: '',
    scLiaison: '',
    entryFee: 45,
    breakEvenEntries: 25,
    targetEntries: 40,
    ribsRequired: 3,
    days: 2,
    isStrategicException: false,
  });

  const calculateFinancials = (evt) => {
    const entryRev = evt.confirmedEntries * evt.entryFee;
    const campingRev = evt.campervans * evt.campervanFee;
    const galleyMargin = Math.round(
      evt.galleyPreBookedMeals * 14 * (rates.galleySplitPercent / 100)
    );
    const totalRevenue = entryRev + campingRev + galleyMargin;

    const fuelCost = evt.ribsRequired * evt.days * rates.fuelPerRibPerDay;
    const ribWearCost =
      evt.ribsRequired * evt.days * rates.wearAndTearPerRibPerDay;
    const tractorCost = evt.days * rates.tractorWearPerDay;
    const totalCosts = fuelCost + ribWearCost + tractorCost + evt.trophySpend;

    const netProfit = totalRevenue - totalCosts;
    return {
      entryRev,
      campingRev,
      galleyMargin,
      totalRevenue,
      fuelCost,
      ribWearCost,
      tractorCost,
      totalCosts,
      netProfit,
    };
  };

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) || null,
    [events, selectedEventId]
  );

  const summaryStats = useMemo(() => {
    const active = events.filter((e) => e.status !== 'cancelled');
    const warnings = active.filter(
      (e) => e.status === 'warning' || e.waterLevelStatus !== 'green'
    ).length;
    const totalProfit = active.reduce(
      (acc, e) => acc + calculateFinancials(e).netProfit,
      0
    );
    const cappedVolunteers = roster.filter(
      (v) => v.weekendsUsed >= v.annualCap
    ).length;
    return {
      activeCount: active.length,
      warnings,
      totalProfit,
      cappedVolunteers,
    };
  }, [events, roster, rates]);

  const updateEventField = (id, field, value) => {
    setEvents((prev) =>
      prev.map((evt) => (evt.id === id ? { ...evt, [field]: value } : evt))
    );
  };

  const handleGateDecision = (evt, decision) => {
    if (decision === 'cancel') {
      updateEventField(evt.id, 'status', 'cancelled');
      setNoticeBanner(
        `OFFICIAL NOTICE GENERATED: "${evt.name}" (${evt.dates}) has been cancelled at Gate 3 (14-Day Cut-Off) due to unmet entry/resource thresholds. Full entry refunds triggered.`
      );
    } else if (decision === 'confirm') {
      updateEventField(evt.id, 'status', 'confirmed');
      updateEventField(evt.id, 'stage', 4);
      setNoticeBanner(
        `GATE 3 PASSED: "${evt.name}" is confirmed GO. Galley headcount locked and weekend roster dispatched.`
      );
    }
  };

  const handleCreateBid = (e) => {
    e.preventDefault();
    if (!newBid.name || !newBid.eventLead || !newBid.scLiaison) return;

    const created = {
      id: `evt-${Date.now()}`,
      name: newBid.name,
      classAssociation: newBid.classAssociation || 'Independent Class',
      dates: newBid.dates || 'TBC 2026',
      stage: 1,
      status: 'on-track',
      eventLead: newBid.eventLead,
      scLiaison: newBid.scLiaison,
      raceOfficer: 'TBC (Due 6 wks out)',
      entryFee: Number(newBid.entryFee),
      confirmedEntries: 0,
      breakEvenEntries: Number(newBid.breakEvenEntries),
      targetEntries: Number(newBid.targetEntries),
      campervans: 0,
      campervanFee: 25,
      ribsRequired: Number(newBid.ribsRequired),
      days: Number(newBid.days),
      coxswainsConfirmed: 0,
      hostFleetCoxswains: 0,
      roConfirmed: false,
      galleyPreBookedMeals: 0,
      waterLevelStatus: 'green',
      slipwayPlan: 'Standard slipway allocation pending 6-week water check.',
      isStrategicException: newBid.isStrategicException,
      trophySpend: rates.trophyBudgetDefault,
      notes: 'Stage 1 bid approved onto provisional calendar.',
    };

    setEvents((prev) => [...prev, created]);
    setNewBid({
      name: '',
      classAssociation: '',
      dates: '',
      eventLead: '',
      scLiaison: '',
      entryFee: 45,
      breakEvenEntries: 25,
      targetEntries: 40,
      ribsRequired: 3,
      days: 2,
      isStrategicException: false,
    });
    setActiveTab('calendar');
    setNoticeBanner(
      `Stage 1 Bid Approved: "${created.name}" added with Event Lead ${created.eventLead}.`
    );
  };

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedClause(idx);
    setTimeout(() => setCopiedClause(null), 2000);
  };

  const getStageLabel = (stage) => {
    switch (stage) {
      case 1:
        return 'Stage 1: Bid & Budget';
      case 2:
        return 'Stage 2: 6-Wk Lock-In';
      case 3:
        return 'Stage 3: 14-Day Go/No-Go';
      case 4:
        return 'Stage 4: Live / Wash-Up';
      default:
        return 'Provisional';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-16">
      {/* Top Club Header */}
      <header className="bg-[#0C2340] text-white border-b-4 border-[#C8102E] shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-[#C8102E] flex items-center justify-center shadow-inner shrink-0">
              <Anchor className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
                  Rutland Sailing Club
                </span>
                <span className="text-xs bg-white/15 px-2 py-0.5 rounded text-white">
                  Sailing Committee
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                Open Events Control Portal
              </h1>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex flex-wrap gap-1.5 bg-[#08172b] p-1.5 rounded-lg">
            {[
              { id: 'calendar', label: 'Stage-Gate Calendar', icon: Calendar },
              { id: 'roster', label: 'Coxswain & Race Pool', icon: Users },
              { id: 'new-bid', label: '+ New Event Bid', icon: Plus },
              { id: 'rates', label: 'Rates & NoR Clauses', icon: Sliders },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-xs sm:text-sm font-semibold transition ${
                    active
                      ? 'bg-[#1D4ED8] text-white shadow'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Alert Banner if action taken */}
      {noticeBanner && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-4">
          <div className="bg-blue-950 text-white px-4 py-3 rounded-lg flex items-center justify-between gap-4 shadow">
            <div className="flex items-center gap-2 text-sm">
              <Info className="w-5 h-5 text-blue-300 shrink-0" />
              <span>{noticeBanner}</span>
            </div>
            <button
              onClick={() => setNoticeBanner('')}
              className="text-xs uppercase font-bold text-blue-300 hover:text-white"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 mt-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs font-semibold text-slate-500 uppercase">
              Active Open Events
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-[#0C2340]">
                {summaryStats.activeCount}
              </span>
              <span className="text-xs text-slate-500">
                100% with Event Leads
              </span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs font-semibold text-slate-500 uppercase">
              Gate / Water Alerts
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-amber-600">
                {summaryStats.warnings}
              </span>
              <span className="text-xs text-slate-500">
                Require SC Liaison check
              </span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs font-semibold text-slate-500 uppercase">
              Projected Net Margin
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span
                className={`text-2xl font-bold ${
                  summaryStats.totalProfit >= 0
                    ? 'text-emerald-700'
                    : 'text-[#C8102E]'
                }`}
              >
                £{summaryStats.totalProfit.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500">
                After fuel & wear/tear
              </span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs font-semibold text-slate-500 uppercase">
              Core Pool at Annual Cap
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-[#0C2340]">
                {summaryStats.cappedVolunteers} / {roster.length}
              </span>
              <span className="text-xs text-slate-500">
                Max 3 opens/yr rule
              </span>
            </div>
          </div>
        </div>

        {/* TAB 1: STAGE-GATE CALENDAR */}
        {activeTab === 'calendar' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0C2340]">
                Scheduled Open Events & Stage-Gate Status
              </h2>
              <span className="text-xs text-slate-500">
                Click any event to inspect P&L, Water Levels & Gate 3 Controls
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {events.map((evt) => {
                const fin = calculateFinancials(evt);
                const requiredHostQuota = Math.ceil(evt.ribsRequired / 2);
                const quotaMet = evt.hostFleetCoxswains >= requiredHostQuota;

                return (
                  <div
                    key={evt.id}
                    onClick={() => setSelectedEventId(evt.id)}
                    className={`bg-white rounded-xl border-2 p-5 shadow-sm hover:shadow-md transition cursor-pointer ${
                      evt.status === 'cancelled'
                        ? 'border-slate-300 opacity-65'
                        : evt.status === 'warning'
                        ? 'border-amber-400'
                        : 'border-slate-200 hover:border-[#1D4ED8]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#0C2340] text-white">
                            {getStageLabel(evt.stage)}
                          </span>
                          {evt.isStrategicException && (
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                              Strategic Exception
                            </span>
                          )}
                          {evt.status === 'cancelled' && (
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-100 text-[#C8102E]">
                              CANCELLED
                            </span>
                          )}
                          {evt.status === 'confirmed' && (
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              CONFIRMED GO
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-[#0C2340]">
                          {evt.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {evt.dates} • {evt.classAssociation}
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                    </div>

                    {/* Ownership Strip */}
                    <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-400 block">
                          Event Lead (Fleet)
                        </span>
                        <span className="font-semibold text-slate-800">
                          {evt.eventLead}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">SC Liaison</span>
                        <span className="font-semibold text-slate-800">
                          {evt.scLiaison}
                        </span>
                      </div>
                    </div>

                    {/* Mini Gate Indicators */}
                    <div className="mt-4 grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-lg text-xs">
                      <div>
                        <span className="text-slate-500 block">
                          Entries / B-Even
                        </span>
                        <span
                          className={`font-bold ${
                            evt.confirmedEntries >= evt.breakEvenEntries
                              ? 'text-emerald-700'
                              : 'text-amber-600'
                          }`}
                        >
                          {evt.confirmedEntries} / {evt.breakEvenEntries} boats
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-500 block">
                          Host Coxswains
                        </span>
                        <span
                          className={`font-bold ${
                            quotaMet ? 'text-emerald-700' : 'text-[#C8102E]'
                          }`}
                        >
                          {evt.hostFleetCoxswains} / {requiredHostQuota} quota
                        </span>
                      </div>

                      <div>
                        <span className="text-slate-500 block">
                          Projected P&L
                        </span>
                        <span
                          className={`font-bold ${
                            fin.netProfit >= 0
                              ? 'text-emerald-700'
                              : 'text-[#C8102E]'
                          }`}
                        >
                          {fin.netProfit >= 0
                            ? `+£${fin.netProfit}`
                            : `-£${Math.abs(fin.netProfit)}`}
                        </span>
                      </div>
                    </div>

                    {/* Water Level Status */}
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 text-slate-600">
                        <Waves
                          className={`w-4 h-4 ${
                            evt.waterLevelStatus === 'green'
                              ? 'text-emerald-600'
                              : evt.waterLevelStatus === 'amber'
                              ? 'text-amber-500'
                              : 'text-[#C8102E]'
                          }`}
                        />
                        Water/Slipway:{' '}
                        <strong className="uppercase">
                          {evt.waterLevelStatus}
                        </strong>
                      </span>
                      <span className="text-[#1D4ED8] font-semibold">
                        Open Gate Controls →
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: COXSWAIN & RACE POOL PROTECTION */}
        {activeTab === 'roster' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-lg font-bold text-[#0C2340]">
                  Core Volunteer Workload & Annual Weekend Caps
                </h2>
                <p className="text-xs text-slate-500">
                  Protecting willing officials from being over-relied upon (Max
                  3 open weekends/year + Trainee pairing).
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-3 px-3">Official / Volunteer</th>
                    <th className="py-3 px-3">Primary Role</th>
                    <th className="py-3 px-3">Trainee / Shadow Paired</th>
                    <th className="py-3 px-3">2026 Open Weekends</th>
                    <th className="py-3 px-3 text-right">Adjust</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {roster.map((person) => {
                    const atCap = person.weekendsUsed >= person.annualCap;
                    return (
                      <tr key={person.id} className="hover:bg-slate-50">
                        <td className="py-3 px-3 font-bold text-[#0C2340]">
                          {person.name}
                        </td>
                        <td className="py-3 px-3 text-slate-600">
                          {person.role}
                        </td>
                        <td className="py-3 px-3">
                          <span className="text-xs bg-blue-50 text-[#1D4ED8] font-medium px-2.5 py-1 rounded-full">
                            {person.traineePaired}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-slate-200 rounded-full h-2 overflow-hidden">
                              <div
                                className={`h-2 ${
                                  atCap ? 'bg-[#C8102E]' : 'bg-emerald-600'
                                }`}
                                style={{
                                  width: `${Math.min(
                                    100,
                                    (person.weekendsUsed / person.annualCap) *
                                      100
                                  )}%`,
                                }}
                              />
                            </div>
                            <span
                              className={`text-xs font-bold ${
                                atCap ? 'text-[#C8102E]' : 'text-slate-700'
                              }`}
                            >
                              {person.weekendsUsed} / {person.annualCap}{' '}
                              {atCap && '(CAPPED)'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right space-x-1">
                          <button
                            onClick={() =>
                              setRoster((prev) =>
                                prev.map((v) =>
                                  v.id === person.id
                                    ? {
                                        ...v,
                                        weekendsUsed: Math.max(
                                          0,
                                          v.weekendsUsed - 1
                                        ),
                                      }
                                    : v
                                )
                              )
                            }
                            className="px-2 py-1 text-xs border rounded hover:bg-slate-100"
                          >
                            -1
                          </button>
                          <button
                            onClick={() =>
                              setRoster((prev) =>
                                prev.map((v) =>
                                  v.id === person.id
                                    ? { ...v, weekendsUsed: v.weekendsUsed + 1 }
                                    : v
                                )
                              )
                            }
                            className="px-2 py-1 text-xs border rounded hover:bg-slate-100"
                          >
                            +1
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: NEW EVENT BID WIZARD */}
        {activeTab === 'new-bid' && (
          <div className="max-w-2xl mx-auto bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <span className="text-xs font-bold uppercase text-[#C8102E]">
                Stage 1 Governance Gate
              </span>
              <h2 className="text-xl font-bold text-[#0C2340]">
                Submit New Open Event Bid
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Rule: "No Lead, No Event." Both a Fleet Event Lead and an SC
                Liaison are mandatory.
              </p>
            </div>

            <form onSubmit={handleCreateBid} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Event Title *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Solo Inland Championship"
                    value={newBid.name}
                    onChange={(e) =>
                      setNewBid({ ...newBid, name: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Class Association
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. NSCA"
                    value={newBid.classAssociation}
                    onChange={(e) =>
                      setNewBid({ ...newBid, classAssociation: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Proposed Dates *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. 12–13 Sep 2026"
                    value={newBid.dates}
                    onChange={(e) =>
                      setNewBid({ ...newBid, dates: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Event Lead (Fleet) *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Name & Fleet"
                    value={newBid.eventLead}
                    onChange={(e) =>
                      setNewBid({ ...newBid, eventLead: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    SC Liaison *
                  </label>
                  <input
                    required
                    type="text"
                    placeholder="Committee Member"
                    value={newBid.scLiaison}
                    onChange={(e) =>
                      setNewBid({ ...newBid, scLiaison: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Entry Fee (£)
                  </label>
                  <input
                    type="number"
                    value={newBid.entryFee}
                    onChange={(e) =>
                      setNewBid({ ...newBid, entryFee: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Break-Even Boats
                  </label>
                  <input
                    type="number"
                    value={newBid.breakEvenEntries}
                    onChange={(e) =>
                      setNewBid({ ...newBid, breakEvenEntries: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    RIBs Needed
                  </label>
                  <input
                    type="number"
                    value={newBid.ribsRequired}
                    onChange={(e) =>
                      setNewBid({ ...newBid, ribsRequired: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Event Days
                  </label>
                  <input
                    type="number"
                    value={newBid.days}
                    onChange={(e) =>
                      setNewBid({ ...newBid, days: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newBid.isStrategicException}
                  onChange={(e) =>
                    setNewBid({
                      ...newBid,
                      isStrategicException: e.target.checked,
                    })
                  }
                  className="rounded"
                />
                <span>
                  Request <strong>Strategic Exception Vote</strong> (e.g. Youth
                  or National Championship permitted to run
                  break-even/subsidised)
                </span>
              </label>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('calendar')}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#0C2340] hover:bg-[#1D4ED8] text-white font-semibold"
                >
                  Approve Stage 1 Calendar Slot
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 4: STANDARD CLUB COSTINGS & NOR CLAUSES */}
        {activeTab === 'rates' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Internal Costing Rates */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h2 className="text-base font-bold text-[#0C2340] mb-1">
                Standard Club Charge-Out Rates
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Automatically applied across all event P&L calculators.
              </p>

              <div className="space-y-3 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    RIB Fuel Allowance (£ / RIB / Day)
                  </label>
                  <input
                    type="number"
                    value={rates.fuelPerRibPerDay}
                    onChange={(e) =>
                      setRates({
                        ...rates,
                        fuelPerRibPerDay: Number(e.target.value),
                      })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    RIB Wear & Tear Reserve (£ / RIB / Day)
                  </label>
                  <input
                    type="number"
                    value={rates.wearAndTearPerRibPerDay}
                    onChange={(e) =>
                      setRates({
                        ...rates,
                        wearAndTearPerRibPerDay: Number(e.target.value),
                      })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Tractor / Launch Vehicle Wear (£ / Day)
                  </label>
                  <input
                    type="number"
                    value={rates.tractorWearPerDay}
                    onChange={(e) =>
                      setRates({
                        ...rates,
                        tractorWearPerDay: Number(e.target.value),
                      })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Galley Margin Credited to Event (%)
                  </label>
                  <input
                    type="number"
                    value={rates.galleySplitPercent}
                    onChange={(e) =>
                      setRates({
                        ...rates,
                        galleySplitPercent: Number(e.target.value),
                      })
                    }
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>
            </div>

            {/* Standard NoR Clauses */}
            <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h2 className="text-base font-bold text-[#0C2340] mb-1">
                Standard Notice of Race (NoR) Protection Clauses
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Mandatory wording for all Rutland Sailing Club open meeting
                NoRs.
              </p>

              <div className="space-y-3">
                {NOR_CLAUSES.map((clause, idx) => (
                  <div
                    key={idx}
                    className="border border-slate-200 rounded-lg p-3.5 bg-slate-50"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-bold text-[#0C2340]">
                        {clause.title}
                      </span>
                      <button
                        onClick={() => copyToClipboard(clause.text, idx)}
                        className="flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline"
                      >
                        {copiedClause === idx ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />{' '}
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy Clause
                          </>
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {clause.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* EVENT DETAIL & GATE CONTROL MODAL */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden border border-slate-200">
            {/* Modal Header */}
            <div className="bg-[#0C2340] text-white px-6 py-4 flex items-start justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider text-blue-300 font-bold">
                  {getStageLabel(selectedEvent.stage)} • {selectedEvent.dates}
                </span>
                <h2 className="text-xl font-bold mt-0.5">
                  {selectedEvent.name}
                </h2>
              </div>
              <button
                onClick={() => setSelectedEventId(null)}
                className="text-slate-300 hover:text-white text-sm font-bold px-2 py-1"
              >
                ✕ Close
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
              {/* Live P&L Calculator */}
              {(() => {
                const fin = calculateFinancials(selectedEvent);
                return (
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold text-[#0C2340] flex items-center gap-1.5">
                        <PoundSterling className="w-4 h-4 text-[#1D4ED8]" />
                        Live Break-Even & P&L Simulator
                      </h3>
                      <span
                        className={`text-sm font-bold px-3 py-0.5 rounded-full ${
                          fin.netProfit >= 0
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-red-100 text-[#C8102E]'
                        }`}
                      >
                        Net Margin:{' '}
                        {fin.netProfit >= 0
                          ? `+£${fin.netProfit}`
                          : `-£${Math.abs(fin.netProfit)}`}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 text-xs">
                      <div>
                        <label className="block text-slate-500 mb-1">
                          Paid Entries
                        </label>
                        <input
                          type="number"
                          value={selectedEvent.confirmedEntries}
                          onChange={(e) =>
                            updateEventField(
                              selectedEvent.id,
                              'confirmedEntries',
                              Number(e.target.value)
                            )
                          }
                          className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">
                          Campervans
                        </label>
                        <input
                          type="number"
                          value={selectedEvent.campervans}
                          onChange={(e) =>
                            updateEventField(
                              selectedEvent.id,
                              'campervans',
                              Number(e.target.value)
                            )
                          }
                          className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">
                          Pre-Booked Meals
                        </label>
                        <input
                          type="number"
                          value={selectedEvent.galleyPreBookedMeals}
                          onChange={(e) =>
                            updateEventField(
                              selectedEvent.id,
                              'galleyPreBookedMeals',
                              Number(e.target.value)
                            )
                          }
                          className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">
                          Trophy Spend (£)
                        </label>
                        <input
                          type="number"
                          value={selectedEvent.trophySpend}
                          onChange={(e) =>
                            updateEventField(
                              selectedEvent.id,
                              'trophySpend',
                              Number(e.target.value)
                            )
                          }
                          className="w-full border border-slate-300 rounded px-2.5 py-1.5 bg-white font-bold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs border-t border-slate-200 pt-3">
                      <div>
                        <div className="font-bold text-slate-700 mb-1">
                          Revenue: £{fin.totalRevenue}
                        </div>
                        <div className="text-slate-500">
                          Entries: £{fin.entryRev} • Camping: £{fin.campingRev}{' '}
                          • Galley: £{fin.galleyMargin}
                        </div>
                      </div>
                      <div>
                        <div className="font-bold text-slate-700 mb-1">
                          Hard Costs: £{fin.totalCosts}
                        </div>
                        <div className="text-slate-500">
                          Fuel: £{fin.fuelCost} • RIB/Tractor Wear: £
                          {fin.ribWearCost + fin.tractorCost} • Trophies: £
                          {selectedEvent.trophySpend}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Operational & Water Checks */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="border border-slate-200 rounded-xl p-4">
                  <h4 className="font-bold text-[#0C2340] mb-2 flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#1D4ED8]" />
                    Host Fleet 50% Duty Quota
                  </h4>
                  <p className="text-slate-600 mb-2">
                    Required Host Coxswains:{' '}
                    <strong>{Math.ceil(selectedEvent.ribsRequired / 2)}</strong>{' '}
                    of {selectedEvent.ribsRequired} RIBs
                  </p>
                  <div className="flex items-center gap-2">
                    <span>Host Drivers Confirmed:</span>
                    <input
                      type="number"
                      value={selectedEvent.hostFleetCoxswains}
                      onChange={(e) =>
                        updateEventField(
                          selectedEvent.id,
                          'hostFleetCoxswains',
                          Number(e.target.value)
                        )
                      }
                      className="w-16 border border-slate-300 rounded px-2 py-1 font-bold"
                    />
                  </div>
                </div>

                <div className="border border-slate-200 rounded-xl p-4">
                  <h4 className="font-bold text-[#0C2340] mb-2 flex items-center gap-1.5">
                    <Waves className="w-4 h-4 text-[#1D4ED8]" />
                    Anglian Water Level & Slipway Status
                  </h4>
                  <select
                    value={selectedEvent.waterLevelStatus}
                    onChange={(e) =>
                      updateEventField(
                        selectedEvent.id,
                        'waterLevelStatus',
                        e.target.value
                      )
                    }
                    className="w-full border border-slate-300 rounded px-2.5 py-1.5 mb-2 font-semibold"
                  >
                    <option value="green">GREEN — All Slipways Normal</option>
                    <option value="amber">
                      AMBER — Restricted Slipways / Shallow
                    </option>
                    <option value="red">
                      RED — Launching Unviable (Trigger Cancel)
                    </option>
                  </select>
                  <p className="text-slate-500">{selectedEvent.slipwayPlan}</p>
                </div>
              </div>

              {/* Gate 3 Hard Decision Controls */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-bold text-[#0C2340]">
                    Gate 3: 14-Day Go / No-Go Authority
                  </h4>
                  <p className="text-xs text-slate-600">
                    Enforce cancellation if entries, coxswains, or water levels
                    fail thresholds.
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => {
                      handleGateDecision(selectedEvent, 'cancel');
                      setSelectedEventId(null);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#C8102E] hover:bg-red-800 text-white text-xs font-bold"
                  >
                    Trigger No-Go Cancel
                  </button>
                  <button
                    onClick={() => {
                      handleGateDecision(selectedEvent, 'confirm');
                      setSelectedEventId(null);
                    }}
                    className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                  >
                    Confirm GO (Lock Gate 3)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
