import React, { useState, useMemo } from 'react';
import {
  Calendar,
  PoundSterling,
  Users,
  Waves,
  Plus,
  Copy,
  Check,
  Sliders,
  Anchor,
  ChevronRight,
  Info,
  Vote,
  FileCheck2
} from 'lucide-react';

// Rutland Sailing Club Brand Palette:
// Deep Navy: #0C2340 | Royal Blue: #1D4ED8 | Burgee Crimson: #C8102E

const INITIAL_RATES = {
  fuelPerRibPerDay: 45,
  wearAndTearPerRibPerDay: 35,
  tractorWearPerDay: 25,
  trophyBudgetDefault: 150,
  galleySplitPercent: 20,
};

const INITIAL_EVENTS = [
  {
    id: 'evt-cat-2027',
    name: 'Rutland Catamaran Open (Multi-Class)',
    classAssociation: 'Catamaran Fleets (DW / RJ Co-ord)',
    dates: '17–18 Apr 2027',
    isRecurring: true,
    requestFormSubmitted: true,
    stage: 2,
    status: 'on-track',
    memberCoordinator: 'David Wilkins & Richard Johnson',
    scLiaison: 'Archie Baker (Rear Comm Sailing)',
    raceOfficer: 'Richard Johnson',
    subcommitteeVotes: { AB: 'approve', DW: 'approve', FT: 'approve' },
    decisionReasoning: 'Approved 3-0. Strong historical entry; DW & RJ liaising directly with catamaran classes to guarantee viable numbers.',
    entryFee: 55,
    confirmedEntries: 34,
    breakEvenEntries: 30,
    targetEntries: 50,
    campervans: 16,
    campervanFee: 25,
    ribsRequired: 4,
    days: 2,
    hostFleetCoxswains: 2,
    galleyPreBookedMeals: 48,
    waterLevelStatus: 'amber',
    slipwayPlan: 'Beach & wide slipway matting check with Anglian Water prior to event.',
    isStrategicException: false,
    trophySpend: 180,
  },
  {
    id: 'evt-lake-2027',
    name: 'Club One-Start Around-the-Lake Race',
    classAssociation: 'All Fleets / Rutland SC',
    dates: '26–27 Jun 2027',
    isRecurring: false,
    requestFormSubmitted: true,
    stage: 1,
    status: 'on-track',
    memberCoordinator: 'Archie Baker & Fiona Tylecote',
    scLiaison: 'Archie Baker (Rear Comm Sailing)',
    raceOfficer: 'TBC (Lake Race Team)',
    subcommitteeVotes: { AB: 'approve', DW: 'pending', FT: 'approve' },
    decisionReasoning: 'Majority (2/3) provisional approval. Uses existing lake race format as a basis; DW to confirm RIB pool availability.',
    entryFee: 25,
    confirmedEntries: 20,
    breakEvenEntries: 40,
    targetEntries: 85,
    campervans: 10,
    campervanFee: 25,
    ribsRequired: 5,
    days: 2,
    hostFleetCoxswains: 3,
    galleyPreBookedMeals: 65,
    waterLevelStatus: 'green',
    slipwayPlan: 'Beachmaster mandatory due to single-start mass launch congestion.',
    isStrategicException: true,
    trophySpend: 200,
  },
  {
    id: 'evt-rs-2027',
    name: 'RS200 & RS400 Spring Inland Championship',
    classAssociation: 'RS Class Association',
    dates: '08–09 May 2027',
    isRecurring: true,
    requestFormSubmitted: true,
    stage: 3,
    status: 'warning',
    memberCoordinator: 'Mark Harrison (RS Fleet Capt.)',
    scLiaison: 'Fiona Tylecote',
    raceOfficer: 'John Stevenson',
    subcommitteeVotes: { AB: 'approve', DW: 'approve', FT: 'approve' },
    decisionReasoning: 'Approved 3-0 subject to host fleet supplying 50% coxswain quota by 14-day gate.',
    entryFee: 55,
    confirmedEntries: 38,
    breakEvenEntries: 35,
    targetEntries: 50,
    campervans: 14,
    campervanFee: 25,
    ribsRequired: 4,
    days: 2,
    hostFleetCoxswains: 1,
    galleyPreBookedMeals: 52,
    waterLevelStatus: 'amber',
    slipwayPlan: 'Slipways 1 & 2 viable; keelboat pontoon draft restricted.',
    isStrategicException: false,
    trophySpend: 180,
  },
  {
    id: 'evt-ff-2027',
    name: 'Flying Fifteen National Inland Championship',
    classAssociation: 'UKFFA',
    dates: '12–13 Jun 2027',
    isRecurring: true,
    requestFormSubmitted: false,
    stage: 1,
    status: 'warning',
    memberCoordinator: 'TBC (Required before vote)',
    scLiaison: 'David Wilkins',
    raceOfficer: 'TBC',
    subcommitteeVotes: { AB: 'pending', DW: 'pending', FT: 'pending' },
    decisionReasoning: 'Awaiting Event Request Form & named Member Coordinator (no automatic roll-over for recurring events).',
    entryFee: 65,
    confirmedEntries: 0,
    breakEvenEntries: 28,
    targetEntries: 35,
    campervans: 12,
    campervanFee: 25,
    ribsRequired: 4,
    days: 2,
    hostFleetCoxswains: 2,
    galleyPreBookedMeals: 0,
    waterLevelStatus: 'amber',
    slipwayPlan: 'Requires Hoist + Anglian Water low-water slipway check for keel draft.',
    isStrategicException: true,
    trophySpend: 250,
  }
];

const INITIAL_ROSTER = [
  { id: 'v1', name: 'David Wilkins (DW)', role: 'Open Events Lead / Senior Coxswain', weekendsUsed: 2, annualCap: 3, traineePaired: 'Liam P. (Youth PB2)' },
  { id: 'v2', name: 'Fiona Wilkins', role: 'Core Admin / Results & Tally', weekendsUsed: 2, annualCap: 3, traineePaired: 'Hannah S. (Fleet Admin)' },
  { id: 'v3', name: 'Richard Johnson (RJ)', role: 'Race Officials Lead / PRO', weekendsUsed: 2, annualCap: 3, traineePaired: 'Mark H. (Trainee RO)' },
  { id: 'v4', name: 'Greg Dawson', role: 'Senior Coxswain (Cruiser Fleet)', weekendsUsed: 1, annualCap: 3, traineePaired: 'None' },
  { id: 'v5', name: 'Pauline Wright', role: 'Club Race Officer', weekendsUsed: 1, annualCap: 3, traineePaired: 'Ben T. (Assistant RO)' },
  { id: 'v6', name: 'Steve Irish', role: 'Senior Coxswain / Mark Layer', weekendsUsed: 3, annualCap: 3, traineePaired: 'Chloe R. (PB2)' },
];

const GOVERNANCE_DOCS = [
  {
    title: 'SC Rule 1: Event Request Form & Subcommittee Vote (16 Nov Minutes)',
    text: 'All events—including recurring annual open meetings—must submit an Open Event Request Form and have an assigned Member Coordinator prior to a Go/No-Go vote. Decisions are made by simple majority vote of the Open Event Subcommittee (Archie Baker, David Wilkins, Fiona Tylecote) and reported with reasoning to the full Sailing Committee.'
  },
  {
    title: 'SC Rule 2: Officer of the Day & Beachmaster Requirement',
    text: 'Every open event must nominate an Officer of the Day (OOD) for overall site accountability. Large events and winter/low-water events must also appoint a dedicated Beachmaster to manage slipway/pontoon congestion and preserve ordinary club member water access.'
  },
  {
    title: 'NoR Clause A: 14-Day Minimum Entry Go / No-Go Cut-Off',
    text: 'The Organising Authority (Rutland Sailing Club) reserves the right to cancel or postpone the event if fewer than [MIN_ENTRIES] valid paid entries have been received by 17:00 on the date 14 days prior to the first scheduled warning signal. Entry fees will be refunded in full.'
  },
  {
    title: 'NoR Clause B: Anglian Water Levels & Biosecurity ("Check, Clean, Dry")',
    text: 'Rutland Water is an operational reservoir managed by Anglian Water. If water levels or slipway conditions render launching/recovery unviable, the OA may restrict entries or cancel up to 48 hours prior. All visiting boats and RIBs must comply with Check, Clean, Dry biosecurity rules.'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('calendar');
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [roster, setRoster] = useState(INITIAL_ROSTER);
  const [rates, setRates] = useState(INITIAL_RATES);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [copiedClause, setCopiedClause] = useState(null);
  const [noticeBanner, setNoticeBanner] = useState('');

  const [newBid, setNewBid] = useState({
    name: '',
    classAssociation: '',
    dates: '',
    isRecurring: false,
    requestFormSubmitted: true,
    memberCoordinator: '',
    scLiaison: 'Archie Baker',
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
    const galleyMargin = Math.round((evt.galleyPreBookedMeals * 14) * (rates.galleySplitPercent / 100));
    const totalRevenue = entryRev + campingRev + galleyMargin;

    const fuelCost = evt.ribsRequired * evt.days * rates.fuelPerRibPerDay;
    const ribWearCost = evt.ribsRequired * evt.days * rates.wearAndTearPerRibPerDay;
    const tractorCost = evt.days * rates.tractorWearPerDay;
    const totalCosts = fuelCost + ribWearCost + tractorCost + evt.trophySpend;

    const netProfit = totalRevenue - totalCosts;
    return { entryRev, campingRev, galleyMargin, totalRevenue, fuelCost, ribWearCost, tractorCost, totalCosts, netProfit };
  };

  const getVoteSummary = (votes) => {
    const vals = Object.values(votes);
    const approves = vals.filter((v) => v === 'approve').length;
    const denies = vals.filter((v) => v === 'deny').length;
    if (approves >= 2) return { label: `APPROVED (${approves}/3 Majority)`, color: 'bg-emerald-100 text-emerald-800' };
    if (denies >= 2) return { label: `DENIED (${denies}/3 Majority)`, color: 'bg-red-100 text-[#C8102E]' };
    return { label: `PENDING VOTE (${approves} Yes / ${denies} No)`, color: 'bg-amber-100 text-amber-800' };
  };

  const selectedEvent = useMemo(
    () => events.find((e) => e.id === selectedEventId) || null,
    [events, selectedEventId]
  );

  const summaryStats = useMemo(() => {
    const active = events.filter((e) => e.status !== 'cancelled');
    const warnings = active.filter((e) => e.status === 'warning' || !e.requestFormSubmitted).length;
    const totalProfit = active.reduce((acc, e) => acc + calculateFinancials(e).netProfit, 0);
    const cappedVolunteers = roster.filter((v) => v.weekendsUsed >= v.annualCap).length;
    return { activeCount: active.length, warnings, totalProfit, cappedVolunteers };
  }, [events, roster, rates]);

  const updateEventField = (id, field, value) => {
    setEvents((prev) =>
      prev.map((evt) => (evt.id === id ? { ...evt, [field]: value } : evt))
    );
  };

  const updateSubcommitteeVote = (evt, memberKey, voteValue) => {
    const updatedVotes = { ...evt.subcommitteeVotes, [memberKey]: voteValue };
    updateEventField(evt.id, 'subcommitteeVotes', updatedVotes);
  };

  const handleGateDecision = (evt, decision) => {
    if (decision === 'cancel') {
      updateEventField(evt.id, 'status', 'cancelled');
      setNoticeBanner(
        `SUBCOMMITTEE & GATE 3 NOTICE: "${evt.name}" (${evt.dates}) denied/cancelled. Reasoning logged for Sailing Committee minutes.`
      );
    } else if (decision === 'confirm') {
      updateEventField(evt.id, 'status', 'confirmed');
      updateEventField(evt.id, 'stage', 4);
      setNoticeBanner(
        `APPROVED FOR LIVE OPS: "${evt.name}" passed Subcommittee majority & Gate 3. Passed to DW & RJ for resource lock-in.`
      );
    }
  };

  const handleCreateBid = (e) => {
    e.preventDefault();
    if (!newBid.name || !newBid.memberCoordinator) return;

    const created = {
      id: `evt-${Date.now()}`,
      name: newBid.name,
      classAssociation: newBid.classAssociation || 'Independent Class',
      dates: newBid.dates || 'TBC 2027',
      isRecurring: newBid.isRecurring,
      requestFormSubmitted: newBid.requestFormSubmitted,
      stage: 1,
      status: newBid.requestFormSubmitted ? 'on-track' : 'warning',
      memberCoordinator: newBid.memberCoordinator,
      scLiaison: newBid.scLiaison,
      raceOfficer: 'TBC (RJ to assign)',
      subcommitteeVotes: { AB: 'pending', DW: 'pending', FT: 'pending' },
      decisionReasoning: 'Submitted to Open Event Subcommittee (AB, DW, FT) for simple majority vote.',
      entryFee: Number(newBid.entryFee),
      confirmedEntries: 0,
      breakEvenEntries: Number(newBid.breakEvenEntries),
      targetEntries: Number(newBid.targetEntries),
      campervans: 0,
      campervanFee: 25,
      ribsRequired: Number(newBid.ribsRequired),
      days: Number(newBid.days),
      hostFleetCoxswains: 0,
      galleyPreBookedMeals: 0,
      waterLevelStatus: 'green',
      slipwayPlan: 'Standard slipway allocation pending Anglian Water & Beachmaster check.',
      isStrategicException: newBid.isStrategicException,
      trophySpend: rates.trophyBudgetDefault,
    };

    setEvents((prev) => [...prev, created]);
    setNewBid({
      name: '',
      classAssociation: '',
      dates: '',
      isRecurring: false,
      requestFormSubmitted: true,
      memberCoordinator: '',
      scLiaison: 'Archie Baker',
      entryFee: 45,
      breakEvenEntries: 25,
      targetEntries: 40,
      ribsRequired: 3,
      days: 2,
      isStrategicException: false,
    });
    setActiveTab('calendar');
    setNoticeBanner(`Event Request Logged: "${created.name}" queued for AB / DW / FT Subcommittee majority vote.`);
  };

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedClause(idx);
    setTimeout(() => setCopiedClause(null), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-16">
      {/* Header */}
      <header className="bg-[#0C2340] text-white border-b-4 border-[#C8102E] shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-lg bg-[#C8102E] flex items-center justify-center shrink-0">
              <Anchor className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
                  Rutland Sailing Club
                </span>
                <span className="text-xs bg-white/15 px-2 py-0.5 rounded text-white">
                  Open Event Subcommittee (AB • DW • FT)
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                Open Events Control Portal
              </h1>
            </div>
          </div>

          <nav className="flex flex-wrap gap-1.5 bg-[#08172b] p-1.5 rounded-lg">
            {[
              { id: 'calendar', label: 'Subcommittee Board', icon: Calendar },
              { id: 'roster', label: 'DW Coxswain & RO Pool', icon: Users },
              { id: 'new-bid', label: '+ Event Request Form', icon: Plus },
              { id: 'rates', label: 'T&Cs, Parameters & Rates', icon: Sliders },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-md text-xs sm:text-sm font-semibold transition ${
                    activeTab === tab.id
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

      {noticeBanner && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-4">
          <div className="bg-blue-950 text-white px-4 py-3 rounded-lg flex items-center justify-between gap-4 shadow">
            <div className="flex items-center gap-2 text-sm">
              <Info className="w-5 h-5 text-blue-300 shrink-0" />
              <span>{noticeBanner}</span>
            </div>
            <button onClick={() => setNoticeBanner('')} className="text-xs uppercase font-bold text-blue-300">
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 mt-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs font-semibold text-slate-500 uppercase">Active Calendar Bids</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-[#0C2340]">{summaryStats.activeCount}</span>
              <span className="text-xs text-slate-500">All require Request Form</span>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs font-semibold text-slate-500 uppercase">Pending Vote / Alerts</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-amber-600">{summaryStats.warnings}</span>
              <span className="text-xs text-slate-500">Need AB/DW/FT sign-off</span>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs font-semibold text-slate-500 uppercase">Projected Net Margin</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className={`text-2xl font-bold ${summaryStats.totalProfit >= 0 ? 'text-emerald-700' : 'text-[#C8102E]'}`}>
                £{summaryStats.totalProfit.toLocaleString()}
              </span>
              <span className="text-xs text-slate-500">After fuel & wear/tear</span>
            </div>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-xs font-semibold text-slate-500 uppercase">Volunteers at Annual Cap</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-2xl font-bold text-[#0C2340]">
                {summaryStats.cappedVolunteers} / {roster.length}
              </span>
              <span className="text-xs text-slate-500">Max 3 opens/yr cap</span>
            </div>
          </div>
        </div>

        {/* TAB 1: SUBCOMMITTEE BOARD */}
        {activeTab === 'calendar' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <h2 className="text-lg font-bold text-[#0C2340]">
                Open Event Requests & Subcommittee Majority Decisions
              </h2>
              <span className="text-xs text-slate-500">
                All events (including recurring) require a Member Coordinator & AB/DW/FT majority vote
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {events.map((evt) => {
                const fin = calculateFinancials(evt);
                const voteBadge = getVoteSummary(evt.subcommitteeVotes);
                const requiredHostQuota = Math.ceil(evt.ribsRequired / 2);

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
                        <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${voteBadge.color}`}>
                            {voteBadge.label}
                          </span>
                          {evt.isRecurring && (
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                              Recurring (Re-Vetted)
                            </span>
                          )}
                          {!evt.requestFormSubmitted && (
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-100 text-[#C8102E]">
                              Missing Request Form
                            </span>
                          )}
                        </div>
                        <h3 className="text-base font-bold text-[#0C2340]">{evt.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {evt.dates} • {evt.classAssociation}
                        </p>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-400 block">Member Coordinator</span>
                        <span className="font-semibold text-slate-800">{evt.memberCoordinator}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Race Officer (RJ Pool)</span>
                        <span className="font-semibold text-slate-800">{evt.raceOfficer}</span>
                      </div>
                    </div>

                    {/* Transparent Decision Reasoning Box */}
                    <div className="mt-3 bg-blue-50/70 border border-blue-100 rounded-lg p-2.5 text-xs text-slate-700">
                      <span className="font-bold text-[#0C2340]">SC Audit Note: </span>
                      {evt.decisionReasoning}
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 bg-slate-50 p-2.5 rounded-lg text-xs">
                      <div>
                        <span className="text-slate-500 block">Entries / B-Even</span>
                        <span className={`font-bold ${evt.confirmedEntries >= evt.breakEvenEntries ? 'text-emerald-700' : 'text-amber-600'}`}>
                          {evt.confirmedEntries} / {evt.breakEvenEntries}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Host Coxswains</span>
                        <span className={`font-bold ${evt.hostFleetCoxswains >= requiredHostQuota ? 'text-emerald-700' : 'text-[#C8102E]'}`}>
                          {evt.hostFleetCoxswains} / {requiredHostQuota} quota
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Projected P&L</span>
                        <span className={`font-bold ${fin.netProfit >= 0 ? 'text-emerald-700' : 'text-[#C8102E]'}`}>
                          {fin.netProfit >= 0 ? `+£${fin.netProfit}` : `-£${Math.abs(fin.netProfit)}`}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: DW COXSWAIN & RO POOL */}
        {activeTab === 'roster' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-[#0C2340] mb-1">
              Coxswain & Race Official Allocation (DW / RJ Oversight)
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Once an event passes the Subcommittee vote, David Wilkins & Richard Johnson allocate coxswains and race officials within annual workload caps.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-xs uppercase text-slate-500">
                    <th className="py-3 px-3">Official / Volunteer</th>
                    <th className="py-3 px-3">Role</th>
                    <th className="py-3 px-3">Trainee / Shadow Paired</th>
                    <th className="py-3 px-3">Open Weekends</th>
                    <th className="py-3 px-3 text-right">Adjust</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {roster.map((person) => {
                    const atCap = person.weekendsUsed >= person.annualCap;
                    return (
                      <tr key={person.id} className="hover:bg-slate-50">
                        <td className="py-3 px-3 font-bold text-[#0C2340]">{person.name}</td>
                        <td className="py-3 px-3 text-slate-600">{person.role}</td>
                        <td className="py-3 px-3">
                          <span className="text-xs bg-blue-50 text-[#1D4ED8] font-medium px-2.5 py-1 rounded-full">
                            {person.traineePaired}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`text-xs font-bold ${atCap ? 'text-[#C8102E]' : 'text-slate-700'}`}>
                            {person.weekendsUsed} / {person.annualCap} {atCap && '(CAPPED)'}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right space-x-1">
                          <button
                            onClick={() => setRoster((prev) => prev.map((v) => v.id === person.id ? { ...v, weekendsUsed: Math.max(0, v.weekendsUsed - 1) } : v))}
                            className="px-2 py-1 text-xs border rounded hover:bg-slate-100"
                          >
                            -1
                          </button>
                          <button
                            onClick={() => setRoster((prev) => prev.map((v) => v.id === person.id ? { ...v, weekendsUsed: v.weekendsUsed + 1 } : v))}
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

        {/* TAB 3: NEW EVENT REQUEST FORM */}
        {activeTab === 'new-bid' && (
          <div className="max-w-2xl mx-auto bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="border-b border-slate-100 pb-4 mb-5">
              <span className="text-xs font-bold uppercase text-[#C8102E]">
                Mandatory Intake (All New & Recurring Events)
              </span>
              <h2 className="text-xl font-bold text-[#0C2340]">Open Event Request Form</h2>
              <p className="text-xs text-slate-500 mt-1">
                Per 16 Nov SC Minutes: A Member Coordinator must be assigned BEFORE the Subcommittee (AB, DW, FT) votes on Go/No-Go.
              </p>
            </div>

            <form onSubmit={handleCreateBid} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Event Title *</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Solo Inland Championship"
                    value={newBid.name}
                    onChange={(e) => setNewBid({ ...newBid, name: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Class Association</label>
                  <input
                    type="text"
                    placeholder="e.g. NSCA"
                    value={newBid.classAssociation}
                    onChange={(e) => setNewBid({ ...newBid, classAssociation: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Proposed Dates *</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. 18–19 Sep 2027"
                    value={newBid.dates}
                    onChange={(e) => setNewBid({ ...newBid, dates: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Assigned Member Coordinator *</label>
                  <input
                    required
                    type="text"
                    placeholder="Club Member Name"
                    value={newBid.memberCoordinator}
                    onChange={(e) => setNewBid({ ...newBid, memberCoordinator: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Entry Fee (£)</label>
                  <input type="number" value={newBid.entryFee} onChange={(e) => setNewBid({ ...newBid, entryFee: e.target.value })} className="w-full border rounded px-2 py-1.5 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Break-Even Boats</label>
                  <input type="number" value={newBid.breakEvenEntries} onChange={(e) => setNewBid({ ...newBid, breakEvenEntries: e.target.value })} className="w-full border rounded px-2 py-1.5 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">RIBs Needed</label>
                  <input type="number" value={newBid.ribsRequired} onChange={(e) => setNewBid({ ...newBid, ribsRequired: e.target.value })} className="w-full border rounded px-2 py-1.5 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Days</label>
                  <input type="number" value={newBid.days} onChange={(e) => setNewBid({ ...newBid, days: e.target.value })} className="w-full border rounded px-2 py-1.5 bg-white" />
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={newBid.isRecurring} onChange={(e) => setNewBid({ ...newBid, isRecurring: e.target.checked })} />
                  <span>This is a <strong>recurring annual event</strong> (requires full re-approval under new SC rules)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={newBid.isStrategicException} onChange={(e) => setNewBid({ ...newBid, isStrategicException: e.target.checked })} />
                  <span>Request <strong>Strategic Exception</strong> (Youth / National Championship break-even waiver)</span>
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setActiveTab('calendar')} className="px-4 py-2 rounded-lg border border-slate-300 font-semibold">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-[#0C2340] hover:bg-[#1D4ED8] text-white font-semibold">
                  Submit to AB / DW / FT Subcommittee
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 4: T&Cs, PARAMETERS & RATES */}
        {activeTab === 'rates' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h2 className="text-base font-bold text-[#0C2340] mb-1">Club Charge-Out Rates</h2>
              <p className="text-xs text-slate-500 mb-4">Applied to all event break-even checks.</p>
              <div className="space-y-3 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">RIB Fuel (£ / RIB / Day)</label>
                  <input type="number" value={rates.fuelPerRibPerDay} onChange={(e) => setRates({ ...rates, fuelPerRibPerDay: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">RIB Wear & Tear (£ / RIB / Day)</label>
                  <input type="number" value={rates.wearAndTearPerRibPerDay} onChange={(e) => setRates({ ...rates, wearAndTearPerRibPerDay: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Tractor Wear (£ / Day)</label>
                  <input type="number" value={rates.tractorWearPerDay} onChange={(e) => setRates({ ...rates, tractorWearPerDay: Number(e.target.value) })} className="w-full border rounded-lg px-3 py-2" />
                </div>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h2 className="text-base font-bold text-[#0C2340] mb-1">
                Sailing Committee Governance Rules, T&Cs & NoR Clauses
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Standard parameters & wording for Member Coordinators and Notice of Race documents.
              </p>
              <div className="space-y-3">
                {GOVERNANCE_DOCS.map((doc, idx) => (
                  <div key={idx} className="border border-slate-200 rounded-lg p-3.5 bg-slate-50">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-bold text-[#0C2340]">{doc.title}</span>
                      <button onClick={() => copyToClipboard(doc.text, idx)} className="flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline">
                        {copiedClause === idx ? <><Check className="w-3.5 h-3.5 text-emerald-600" /> Copied</> : <><Copy className="w-3.5 h-3.5" /> Copy</>}
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{doc.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* EVENT GOVERNANCE & SUBCOMMITTEE VOTING MODAL */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden border border-slate-200">
            <div className="bg-[#0C2340] text-white px-6 py-4 flex items-start justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider text-blue-300 font-bold">
                  Open Event Subcommittee Control • {selectedEvent.dates}
                </span>
                <h2 className="text-xl font-bold mt-0.5">{selectedEvent.name}</h2>
              </div>
              <button onClick={() => setSelectedEventId(null)} className="text-slate-300 hover:text-white text-sm font-bold px-2 py-1">
                ✕ Close
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
              {/* Subcommittee Simple Majority Voting (AB, DW, FT) */}
              <div className="bg-blue-50/80 border border-blue-200 rounded-xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-bold text-[#0C2340] flex items-center gap-1.5">
                    <Vote className="w-4 h-4 text-[#1D4ED8]" />
                    Open Event Subcommittee Vote (Simple Majority)
                  </h3>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${getVoteSummary(selectedEvent.subcommitteeVotes).color}`}>
                    {getVoteSummary(selectedEvent.subcommitteeVotes).label}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3 text-xs">
                  {[
                    { key: 'AB', label: 'Archie Baker (Chair)' },
                    { key: 'DW', label: 'David Wilkins (Open Events)' },
                    { key: 'FT', label: 'Fiona Tylecote (SC)' },
                  ].map((member) => (
                    <div key={member.key} className="bg-white p-2.5 rounded-lg border border-blue-100">
                      <div className="font-bold text-slate-800 mb-1.5">{member.label}</div>
                      <select
                        value={selectedEvent.subcommitteeVotes[member.key]}
                        onChange={(e) => updateSubcommitteeVote(selectedEvent, member.key, e.target.value)}
                        className="w-full border border-slate-300 rounded px-2 py-1 font-semibold"
                      >
                        <option value="pending">Pending Vote</option>
                        <option value="approve">Approve</option>
                        <option value="deny">Deny</option>
                      </select>
                    </div>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0C2340] mb-1">
                    Written Decision Reasoning (Reported to Full Sailing Committee)
                  </label>
                  <textarea
                    rows={2}
                    value={selectedEvent.decisionReasoning}
                    onChange={(e) => updateEventField(selectedEvent.id, 'decisionReasoning', e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white"
                  />
                </div>
              </div>

              {/* Live P&L Simulator */}
              {(() => {
                const fin = calculateFinancials(selectedEvent);
                return (
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold text-[#0C2340] flex items-center gap-1.5">
                        <PoundSterling className="w-4 h-4 text-[#1D4ED8]" />
                        Break-Even & P&L Calculator
                      </h3>
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${fin.netProfit >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-[#C8102E]'}`}>
                        Net: {fin.netProfit >= 0 ? `+£${fin.netProfit}` : `-£${Math.abs(fin.netProfit)}`}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <label className="block text-slate-500 mb-1">Paid Entries</label>
                        <input type="number" value={selectedEvent.confirmedEntries} onChange={(e) => updateEventField(selectedEvent.id, 'confirmedEntries', Number(e.target.value))} className="w-full border rounded px-2 py-1.5 bg-white font-bold" />
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">Host Coxswains</label>
                        <input type="number" value={selectedEvent.hostFleetCoxswains} onChange={(e) => updateEventField(selectedEvent.id, 'hostFleetCoxswains', Number(e.target.value))} className="w-full border rounded px-2 py-1.5 bg-white font-bold" />
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">Pre-Booked Meals</label>
                        <input type="number" value={selectedEvent.galleyPreBookedMeals} onChange={(e) => updateEventField(selectedEvent.id, 'galleyPreBookedMeals', Number(e.target.value))} className="w-full border rounded px-2 py-1.5 bg-white font-bold" />
                      </div>
                      <div>
                        <label className="block text-slate-500 mb-1">Water Level</label>
                        <select value={selectedEvent.waterLevelStatus} onChange={(e) => updateEventField(selectedEvent.id, 'waterLevelStatus', e.target.value)} className="w-full border rounded px-2 py-1.5 bg-white font-bold">
                          <option value="green">GREEN</option>
                          <option value="amber">AMBER</option>
                          <option value="red">RED</option>
                        </select>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Gate 3 Decision Buttons */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-sm font-bold text-[#0C2340]">Final Go / No-Go Gate Decision</h4>
                  <p className="text-xs text-slate-600">Locks outcome and logs reasoning for Sailing Committee minutes.</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => { handleGateDecision(selectedEvent, 'cancel'); setSelectedEventId(null); }}
                    className="px-3.5 py-2 rounded-lg bg-[#C8102E] hover:bg-red-800 text-white text-xs font-bold"
                  >
                    Deny / Cancel Event
                  </button>
                  <button
                    onClick={() => { handleGateDecision(selectedEvent, 'confirm'); setSelectedEventId(null); }}
                    className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                  >
                    Confirm GO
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