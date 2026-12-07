/**
 * ============================================================================
 * APP:     rsc_event_management (Open Events & Fleet Planner)
 * VERSION: v1.9.0 (Tightened Pipeline Cards, Resource Load vs Available, Stage 3 Fix, iPhone Safari Lock & Event Microsite)
 * UPDATED: 7 December 2026
 * DB:      rsc-events-database (Collections: rsc_open_events, rsc_resources, rsc_volunteer_pool, rsc_duty_rosters, rsc_system_lists)
 * ============================================================================
 */
const APP_VERSION = 'v1.9.0';

import React, { useState, useEffect, useMemo } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
} from 'firebase/firestore';
import { signInAnonymously, onAuthStateChanged, signOut } from 'firebase/auth';
import { db, auth } from './firebase';
import {
  Home,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  PoundSterling,
  Plus,
  Trash2,
  Edit3,
  Save,
  X,
  Menu,
  AlertTriangle,
  Compass,
  Award,
  Send,
  Database,
  Building2,
  LifeBuoy,
  Flag,
  Lock,
  LogOut,
  UserX,
  Utensils,
  Anchor,
  Layers,
  Wrench,
  UploadCloud,
  Download,
  RefreshCw,
  FileSpreadsheet,
  ArrowLeftRight,
  UserCheck,
  Settings,
  ArrowRight,
  KeyRound,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Table as TableIcon,
  Globe,
  Megaphone,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';

// --- DEFAULT ROLE-ASSIGNED PINS (EDITABLE IN OFFICE & ADMIN HUB) ---
const DEFAULT_ROLE_PINS = [
  { roleId: 'admin', label: 'Club Office / Admin (Kirsty)', badge: 'Full Control + Admin Hub', pin: 'RSC-OFFICE' },
  { roleId: 'open-team', label: 'Open Events Subcommittee', badge: 'Stage 1 & Stage 3 Sign-Off', pin: 'RSC-OPEN' },
  { roleId: 'race-org', label: 'Race Organisation Lead', badge: 'Stage 2 Race Org Sign-Off', pin: 'RSC-RACE' },
  { roleId: 'coxswains', label: 'Bosun / Coxswain Leader', badge: 'Stage 2 Coxswains + Fleet Status', pin: 'RSC-COX' },
  { roleId: 'facilities', label: 'Facilities & Galley Lead', badge: 'Stage 2 Facilities + Site Status', pin: 'RSC-FAC' },
  { roleId: 'committee', label: 'Full Sailing Committee', badge: 'Stage 4 Calendar Ratification', pin: 'RSC-SC' },
  { roleId: 'observer', label: 'Committee / Member Observer', badge: 'Read-Only View', pin: 'RSC2027' },
];

// --- BRAND EMBLEM: RUTLAND SAILING CLUB BURGEE ---
function RscFlagEmblem({ className = 'w-11 h-11' }) {
  const [imgError, setImgError] = useState(false);

  if (!imgError) {
    return (
      <img
        src="/RSC_flag_logo.jpg"
        alt="Rutland Sailing Club Burgee"
        onError={() => setImgError(true)}
        className={`${className} object-contain rounded-md bg-white p-0.5 shadow-sm border border-yellow-400/50`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 120 100"
      className={`${className} shrink-0 drop-shadow`}
      aria-label="Rutland Sailing Club Burgee"
    >
      <line x1="12" y1="8" x2="22" y2="94" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" />
      <circle cx="12" cy="8" r="3.5" fill="#FACC15" />
      <path d="M16 14 Q52 4 112 36 Q68 56 21 76 Z" fill="#FACC15" stroke="#1E293B" strokeWidth="2" />
      <path d="M42 46 C38 34, 44 20, 56 20 C68 20, 74 34, 70 46" fill="none" stroke="#15803D" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M55 25 L55 43 L45 43 Z" fill="#15803D" />
      <path d="M57 27 L64 43 L57 43 Z" fill="#166534" />
      <text x="56" y="57" textAnchor="middle" fill="#0F172A" fontSize="11" fontWeight="900" fontFamily="serif" letterSpacing="1">RSC</text>
    </svg>
  );
}

// --- DEFAULT CLUB RESOURCES ---
const DEFAULT_CLUB_RESOURCES = [
  { id: 'res-cb-1', name: 'Committee Boat 1 (Rutland Start)', category: 'On-Water Fleet', status: 'ready', note: 'Fuelled & VHF checked.', ownerRole: 'Head Coxswain' },
  { id: 'res-ml-1', name: 'Mark Layer 1', category: 'On-Water Fleet', status: 'ready', note: 'Inflatable & ground tackle loaded.', ownerRole: 'Head Coxswain' },
  { id: 'res-rib-1', name: 'Safety RIB 1', category: 'On-Water Fleet', status: 'ready', note: 'Ready for duty.', ownerRole: 'Head Coxswain' },
  { id: 'res-rib-2', name: 'Safety RIB 2', category: 'On-Water Fleet', status: 'ready', note: 'Ready for duty.', ownerRole: 'Head Coxswain' },
  { id: 'res-rib-3', name: 'Safety RIB 3', category: 'On-Water Fleet', status: 'restricted', note: 'Trim gauge intermittent — fine for inner harbour / inshore cover.', ownerRole: 'Head Coxswain' },
  { id: 'res-rib-4', name: 'Safety RIB 4', category: 'On-Water Fleet', status: 'ready', note: 'Ready for duty.', ownerRole: 'Head Coxswain' },
  { id: 'res-racebox', name: 'Main Race Box / Crow’s Nest', category: 'Ashore & Facilities', status: 'ready', note: 'Hooter, flags & base VHF operational.', ownerRole: 'Race Officials (RJ)' },
  { id: 'res-galley', name: 'Clubhouse Main Hall & Galley', category: 'Ashore & Facilities', status: 'ready', note: 'Available for briefings & prize-giving.', ownerRole: 'Galley Lead' },
  { id: 'res-slipway', name: 'Main Slipways & Beach Matting', category: 'Ashore & Facilities', status: 'ready', note: 'Clear access; Check-Clean-Dry station active.', ownerRole: 'Beachmaster' },
];

// --- DEFAULT RESOURCE TEMPLATES FOR RECURRING SCM FIXTURES ---
const DEFAULT_SCM_TEMPLATES = [
  { id: 'scm-tpl-racing', keyword: 'Club Racing', label: 'Standard Club Racing', resourceIds: ['res-cb-1', 'res-rib-1', 'res-rib-2', 'res-racebox'] },
  { id: 'scm-tpl-training', keyword: 'Training', label: 'RYA / Junior Training Session', resourceIds: ['res-rib-3', 'res-rib-4', 'res-slipway'] },
  { id: 'scm-tpl-cruiser', keyword: 'Cruiser', label: 'Cruiser Series / Lift-In', resourceIds: ['res-rib-1', 'res-racebox'] },
];

const SAMPLE_SCM_FIXTURES_CSV = `Event Name,Dates,Start Date,End Date,Session,Class,Expected Boats,Race Officer,Safety Lead
Sunday Club Racing — Spring Series R1,04 Apr 2027,2027-04-04,2027-04-04,AM,Club Handicap,45,David Thorne,Mark Henderson
RYA Adult Level 2 Training Course,04 Apr 2027,2027-04-04,2027-04-04,All Day,Club Training,16,Training Lead,Pauline Mercer
Wednesday Evening Pursuit Series,07 Apr 2027,2027-04-07,2027-04-07,PM,All Classes,35,Claire Vance,Mark Henderson`;

const SAMPLE_SCM_DUTIES_CSV = `Date,Session,Event Name,Duty Role,Volunteer Name,Email
04 Apr 2027,AM,Sunday Club Racing — Spring Series R1,Race Officer,David Thorne,d.thorne@example.org
04 Apr 2027,AM,Sunday Club Racing — Spring Series R1,Lead Coxswain,Mark Henderson,m.henderson@example.org
04 Apr 2027,All Day,RYA Adult Level 2 Training Course,Senior Instructor,Pauline Mercer,p.mercer@example.org`;

// --- DATE PARSER & RANGE HELPERS ---
const MONTH_MAP = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

function toIsoDate(year, monthIdx, day) {
  const d = new Date(Date.UTC(year, monthIdx, day));
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

function resolveEventDateRange(evt) {
  if (evt.startDate && /^\d{4}-\d{2}-\d{2}$/.test(evt.startDate)) {
    const end = evt.endDate && /^\d{4}-\d{2}-\d{2}$/.test(evt.endDate) && evt.endDate >= evt.startDate
      ? evt.endDate
      : evt.startDate;
    return { start: evt.startDate, end };
  }

  const raw = (evt.proposedDates || '').trim();
  const rangeMatch = raw.match(/(\d{1,2})\s*[–—-]\s*(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (rangeMatch) {
    const m = MONTH_MAP[rangeMatch[3].toLowerCase()];
    if (m !== undefined) {
      const yr = Number(rangeMatch[4]);
      const s = toIsoDate(yr, m, Number(rangeMatch[1]));
      const e = toIsoDate(yr, m, Number(rangeMatch[2]));
      if (s && e) return { start: s, end: e };
    }
  }

  const singleMatch = raw.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (singleMatch) {
    const m = MONTH_MAP[singleMatch[2].toLowerCase()];
    if (m !== undefined) {
      const s = toIsoDate(Number(singleMatch[3]), m, Number(singleMatch[1]));
      if (s) return { start: s, end: s };
    }
  }

  return null;
}

function datesOverlap(rangeA, rangeB) {
  if (!rangeA || !rangeB) return false;
  return rangeA.start <= rangeB.end && rangeB.start <= rangeA.end;
}

function formatDisplayDateRange(startIso, endIso, fallback) {
  if (!startIso) return fallback || 'TBC';
  const fmt = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
  };
  if (!endIso || endIso === startIso) return fmt(startIso);
  const [y1, m1, d1] = startIso.split('-').map(Number);
  const [y2, m2, d2] = endIso.split('-').map(Number);
  if (y1 === y2 && m1 === m2) {
    const dt2 = new Date(Date.UTC(y2, m2 - 1, d2));
    const mon = dt2.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' });
    return `${String(d1).padStart(2, '0')}–${String(d2).padStart(2, '0')} ${mon} ${y1}`;
  }
  return `${fmt(startIso)} – ${fmt(endIso)}`;
}

function parseCsvRows(rawText) {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) return [];
  const splitLine = (line) => {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') inQuotes = !inQuotes;
      else if (ch === ',' && !inQuotes) { out.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    out.push(cur.trim());
    return out;
  };
  const headers = splitLine(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(1).map((line) => {
    const vals = splitLine(line);
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = vals[idx] || ''; });
    return obj;
  });
}

const SEED_EVENTS = [
  {
    id: 'evt-2027-ilca-nats',
    title: 'ILCA UK National Championships 2027',
    classAssoc: 'UK Laser Association (ILCA)',
    organiserName: 'Gareth Pritchard',
    organiserPosition: 'Fixtures & Championship Secretary',
    contactEmail: 'events@ilca.org.uk',
    sourceChannel: 'RSC Website',
    memberCoordinator: 'Sarah Jenkins',
    proposedDates: '14–18 Aug 2027',
    startDate: '2027-08-14',
    endDate: '2027-08-18',
    sessionSlot: 'All Day',
    expectedBoats: 185,
    status: 'Sailing Committee Review',
    calendarState: 'Provisional dates reserved in event calendar',
    gdprPurged: false,
    micrositePublished: true,
    allocatedResourceIds: ['res-cb-1', 'res-ml-1', 'res-rib-1', 'res-rib-2', 'res-rib-3', 'res-rib-4', 'res-galley', 'res-slipway'],
    formDetails: {
      eveningDining: 'Yes - would like to explore a sit down dinner',
      raceFormat: 'Fleet',
      bringRaceOfficer: 'Yes',
      bringRibs: 'Yes',
      volunteerHelpers: '5+',
      willingToShare: 'No',
      handleEntriesRegistration: 'Yes',
      needClubResults: 'Yes',
      entryRestrictions: 'Yes',
      waiveRestrictionsForRsc: 'Yes',
      accommodationInterest: 'Yes',
    },
    functionalAssignments: {
      assignedRoOrOod: 'Visiting Class RO (Supervised by David Thorne)',
      leadCoxswain: 'Mark Henderson',
      facilitiesPlanNote: 'Full East & West slipways, main galley dinner & 25 campervan bays confirmed.',
    },
    reviews: { initialOpenTeam: 'approved', raceOrganisation: 'approved', facilities: 'approved', coxswains: 'approved', openTeamFinal: 'approved', sailingCommittee: 'pending' },
    financials: { entryFeePerBoat: 165, barCateringNet: 4200, sponsorIncome: 1500, safetyFuelCost: 1450, raceMgmtCost: 1100, adminOverheads: 950, targetSurplus: 12000 },
    notes: 'Requires full East & West slipway marshalling; 6 RIBs allocated.',
  },
  {
    id: 'evt-2027-rs-aero',
    title: 'RS Aero Inland Championships 2027',
    classAssoc: 'RS Aero UK Class Association',
    organiserName: 'Hannah Cole',
    organiserPosition: 'UK Class Secretary',
    contactEmail: 'sec@rsaerosailing.org',
    sourceChannel: 'Committee Member',
    memberCoordinator: 'Tom Bradshaw',
    proposedDates: '22–23 May 2027',
    startDate: '2027-05-22',
    endDate: '2027-05-23',
    sessionSlot: 'All Day',
    expectedBoats: 95,
    status: 'Provisional - Functional Review',
    calendarState: 'Provisional dates reserved in event calendar',
    gdprPurged: false,
    micrositePublished: false,
    allocatedResourceIds: ['res-cb-1', 'res-rib-1', 'res-rib-2', 'res-galley', 'res-slipway'],
    formDetails: {
      eveningDining: 'Yes - some may choose to eat there but no formal meal required',
      raceFormat: 'Fleet',
      bringRaceOfficer: 'No',
      bringRibs: 'Maybe',
      volunteerHelpers: '1-5',
      willingToShare: 'Yes',
      handleEntriesRegistration: 'Yes',
      needClubResults: 'Yes',
      entryRestrictions: 'No',
      waiveRestrictionsForRsc: 'Yes',
      accommodationInterest: 'Yes',
    },
    functionalAssignments: {
      assignedRoOrOod: 'Claire Vance',
      leadCoxswain: '',
      facilitiesPlanNote: '',
    },
    reviews: { initialOpenTeam: 'approved', raceOrganisation: 'approved', facilities: 'pending', coxswains: 'pending', openTeamFinal: 'pending', sailingCommittee: 'pending' },
    financials: { entryFeePerBoat: 75, barCateringNet: 1650, sponsorIncome: 0, safetyFuelCost: 520, raceMgmtCost: 380, adminOverheads: 350, targetSurplus: 4500 },
    notes: 'Awaiting Facilities check on campervan pitches & Coxswain RIB cover.',
  },
  {
    id: 'evt-2027-fireball',
    title: 'Fireball Open & Midlands Bowl',
    classAssoc: 'UK Fireball Association',
    organiserName: 'Simon Aldridge',
    organiserPosition: 'Midlands Area Rep',
    contactEmail: 'fixtures@fireballsailing.org.uk',
    sourceChannel: 'Redirected SCM Request Link',
    memberCoordinator: 'Richard Lindley',
    proposedDates: '10–11 Apr 2027',
    startDate: '2027-04-10',
    endDate: '2027-04-11',
    sessionSlot: 'All Day',
    expectedBoats: 48,
    status: 'Initial Review',
    calendarState: 'Unreserved (Awaiting Open Team Qualification)',
    gdprPurged: false,
    micrositePublished: false,
    allocatedResourceIds: ['res-cb-1', 'res-rib-1', 'res-rib-3', 'res-racebox'],
    formDetails: {
      eveningDining: 'Unsure at this time',
      raceFormat: 'Fleet',
      bringRaceOfficer: 'No',
      bringRibs: 'No',
      volunteerHelpers: '1-5',
      willingToShare: 'Yes',
      handleEntriesRegistration: 'No',
      needClubResults: 'Yes',
      entryRestrictions: 'No',
      waiveRestrictionsForRsc: 'Yes',
      accommodationInterest: 'Other: Several motorhomes',
    },
    functionalAssignments: {
      assignedRoOrOod: '',
      leadCoxswain: '',
      facilitiesPlanNote: '',
    },
    reviews: { initialOpenTeam: 'pending', raceOrganisation: 'pending', facilities: 'pending', coxswains: 'pending', openTeamFinal: 'pending', sailingCommittee: 'pending' },
    financials: { entryFeePerBoat: 65, barCateringNet: 850, sponsorIncome: 250, safetyFuelCost: 340, raceMgmtCost: 220, adminOverheads: 200, targetSurplus: 2200 },
    notes: 'Submitted via redirected SCM link; checking clash with Club Spring Series.',
  },
];

const SEED_VOLUNTEERS = [
  { id: 'vol-1', name: 'David Thorne', role: 'Race Officer', qualification: 'RYA National Race Officer (NRO)', availability: 'High — Available for 4+ Major Opens', phone: '07700 900112', gdprConsent: true },
  { id: 'vol-2', name: 'Claire Vance', role: 'Race Officer', qualification: 'RYA Regional Race Officer (RRO)', availability: 'Medium — Weekends May–Sept', phone: '07700 900248', gdprConsent: true },
  { id: 'vol-3', name: 'Mark Henderson', role: 'DW Coxswain', qualification: 'RYA Safety Boat & Advanced Powerboat', availability: 'High — Lead DW Coxswain', phone: '07700 900391', gdprConsent: true },
  { id: 'vol-4', name: 'Pauline Mercer', role: 'Both (RO & DW Coxswain)', qualification: 'Club RO + RYA Powerboat Level 2 / Safety Boat', availability: 'Medium — Available on request', phone: '07700 900514', gdprConsent: true },
];

const STATUS_BADGES = {
  'Initial Review': 'bg-amber-500/20 text-amber-300 border-amber-400/40',
  'Provisional - Functional Review': 'bg-sky-500/20 text-sky-300 border-sky-400/40',
  'Open Team Approved': 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40',
  'Sailing Committee Review': 'bg-yellow-500/20 text-yellow-300 border-yellow-400/40',
  Confirmed: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
  Rejected: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
};

export default function App() {
  const urlParams = useMemo(() => new URLSearchParams(window.location.search), []);
  const publicEventId = urlParams.get('event');
  const isPublicBidMode = urlParams.get('bid') === 'new';

  // Auth & Role-Assigned PIN State
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [rolePins, setRolePins] = useState(DEFAULT_ROLE_PINS);
  const [activeRole, setActiveRole] = useState(
    () => sessionStorage.getItem('rsc_assigned_role_mgmt') || 'observer'
  );

  // Public Microsite State (Zero-PIN Sailor View via ?event=<id>)
  const [publicEventDoc, setPublicEventDoc] = useState(null);
  const [publicLoading, setPublicLoading] = useState(Boolean(publicEventId));

  // Navigation State
  const [activeTab, setActiveTab] = useState('home'); // home | pipeline | resources | finance | request | admin
  const [pipelineFilter, setPipelineFilter] = useState('all'); // all | committee | provisional | confirmed
  const [adminSubTab, setAdminSubTab] = useState('scm'); // scm | pool | pins | gdpr
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Broadcast Studio Modal / Drawer State
  const [broadcastEventId, setBroadcastEventId] = useState(null);
  const [broadcastTab, setBroadcastTab] = useState('press'); // press | whatsapp | embed
  const [copiedKey, setCopiedKey] = useState('');

  // Firestore Live State
  const [events, setEvents] = useState([]);
  const [resources, setResources] = useState([]);
  const [volunteers, setVolunteers] = useState([]);
  const [dutyRosters, setDutyRosters] = useState([]);
  const [scmTemplates, setScmTemplates] = useState(DEFAULT_SCM_TEMPLATES);
  const [lastScmSync, setLastScmSync] = useState(null);
  const [dbStatus, setDbStatus] = useState('connecting');
  const [dbError, setDbError] = useState('');
  const [selectedEventId, setSelectedEventId] = useState(null);

  // SCM Sync Dropzone State
  const [scmSyncMode, setScmSyncMode] = useState('fixtures');
  const [scmCsvText, setScmCsvText] = useState('');
  const [scmPreview, setScmPreview] = useState(null);
  const [scmSyncSuccess, setScmSyncSuccess] = useState('');
  const [newTplKeyword, setNewTplKeyword] = useState('');
  const [newTplLabel, setNewTplLabel] = useState('');
  const [newTplResources, setNewTplResources] = useState(['res-cb-1', 'res-rib-1']);

  // Fleet & Water Planner State
  const [plannerViewMode, setPlannerViewMode] = useState('matrix'); // matrix | calendar
  const [calendarMonth, setCalendarMonth] = useState('2027-04');
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(null);
  const [matrixFilter, setMatrixFilter] = useState('all');
  const [showAddAssetBar, setShowAddAssetBar] = useState(false);
  const [newResName, setNewResName] = useState('');
  const [newResCategory, setNewResCategory] = useState('On-Water Fleet');
  const [newResOwner, setNewResOwner] = useState('Head Coxswain');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Volunteer Pool State
  const [editingVolId, setEditingVolId] = useState(null);
  const [volForm, setVolForm] = useState({ name: '', role: 'DW Coxswain', qualification: '', availability: '', phone: '', gdprConsent: true });
  const [showAddVol, setShowAddVol] = useState(false);

  // New Event Bid Form State
  const [requestForm, setRequestForm] = useState({
    organiserName: '', contactEmail: '', classAssoc: '', organiserPosition: '', title: '',
    startDate: '', endDate: '', proposedDates: '', sessionSlot: 'All Day', expectedBoats: 60, entryFeePerBoat: 70,
    sourceChannel: 'Redirected SCM Request Link',
    eveningDining: 'Yes - some may choose to eat there but no formal meal required',
    raceFormat: 'Fleet', bringRaceOfficer: 'No', bringRibs: 'No', volunteerHelpers: '1-5',
    willingToShare: 'Yes', handleEntriesRegistration: 'Yes', needClubResults: 'Yes',
    entryRestrictions: 'No', waiveRestrictionsForRsc: 'Yes', accommodationChoice: 'Yes',
    accommodationOther: '', memberCoordinator: '',
    requestedResourceIds: ['res-cb-1', 'res-rib-1', 'res-rib-2', 'res-slipway'],
    notes: '', gdprAccepted: false,
  });
  const [requestSubmitted, setRequestSubmitted] = useState(false);

  // --- ROLE PERMISSIONS ---
  const currentRoleInfo = useMemo(
    () => rolePins.find((r) => r.roleId === activeRole) || rolePins[rolePins.length - 1],
    [rolePins, activeRole]
  );

  const can = useMemo(() => {
    const isAdmin = activeRole === 'admin';
    return {
      stage1OpenTeam: isAdmin || activeRole === 'open-team',
      stage2RaceOrg: isAdmin || activeRole === 'race-org',
      stage2Facilities: isAdmin || activeRole === 'facilities',
      stage2Coxswains: isAdmin || activeRole === 'coxswains',
      stage3OpenTeamFinal: isAdmin || activeRole === 'open-team',
      stage4SailingCommittee: isAdmin || activeRole === 'committee',
      manageResources: isAdmin || activeRole === 'coxswains' || activeRole === 'facilities' || activeRole === 'open-team',
      manageAdminHub: isAdmin,
      managePool: isAdmin || activeRole === 'coxswains' || activeRole === 'race-org',
      gdprPurge: isAdmin || activeRole === 'open-team',
    };
  }, [activeRole]);

  // --- PUBLIC ZERO-PIN ROUTES (?event=<id> OR ?bid=new) ---
  useEffect(() => {
    if (!publicEventId && !isPublicBidMode) return;
    let unsubPub = null;
    (async () => {
      try {
        if (!auth.currentUser) await signInAnonymously(auth);
        if (publicEventId) {
          unsubPub = onSnapshot(doc(db, 'rsc_open_events', publicEventId), (snap) => {
            if (snap.exists()) setPublicEventDoc({ id: snap.id, ...snap.data() });
            else setPublicEventDoc(null);
            setPublicLoading(false);
          });
        }
        onSnapshot(collection(db, 'rsc_resources'), (snap) => {
          setResources(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        });
      } catch (err) {
        setPublicLoading(false);
      }
    })();
    return () => { if (unsubPub) unsubPub(); };
  }, [publicEventId, isPublicBidMode]);

  // --- MONITOR FIREBASE AUTH ---
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubAuth();
  }, []);

  // --- REAL-TIME FIRESTORE LISTENERS ---
  useEffect(() => {
    if (!user || publicEventId || isPublicBidMode) return;

    const eventsRef = collection(db, 'rsc_open_events');
    const resourcesRef = collection(db, 'rsc_resources');
    const volsRef = collection(db, 'rsc_volunteer_pool');
    const dutiesRef = collection(db, 'rsc_duty_rosters');
    const scmMetaRef = doc(db, 'rsc_system_lists', 'scm_bridge_config');
    const pinsRef = doc(db, 'rsc_system_lists', 'role_pins');

    const unsubEvents = onSnapshot(
      eventsRef,
      async (snapshot) => {
        setDbStatus('live');
        setDbError('');
        if (snapshot.empty) {
          for (const evt of SEED_EVENTS) await setDoc(doc(db, 'rsc_open_events', evt.id), evt);
        } else {
          const loaded = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setEvents(loaded);
          if (!selectedEventId && loaded.length > 0) setSelectedEventId(loaded[0].id);
        }
      },
      (err) => {
        setDbStatus('error');
        setDbError(err.message || 'Unable to connect to Cloud Firestore');
      }
    );

    const unsubResources = onSnapshot(resourcesRef, async (snapshot) => {
      if (snapshot.empty) {
        for (const res of DEFAULT_CLUB_RESOURCES) await setDoc(doc(db, 'rsc_resources', res.id), res);
      } else {
        setResources(
          snapshot.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (a.category + a.name).localeCompare(b.category + b.name))
        );
      }
    });

    const unsubVols = onSnapshot(volsRef, async (snapshot) => {
      if (snapshot.empty) {
        for (const vol of SEED_VOLUNTEERS) await setDoc(doc(db, 'rsc_volunteer_pool', vol.id), vol);
      } else {
        setVolunteers(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    });

    const unsubDuties = onSnapshot(dutiesRef, (snapshot) => {
      setDutyRosters(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubScmMeta = onSnapshot(scmMetaRef, async (docSnap) => {
      if (!docSnap.exists()) {
        await setDoc(scmMetaRef, { templates: DEFAULT_SCM_TEMPLATES, lastSyncAt: null, lastSyncSummary: '' });
      } else {
        const data = docSnap.data();
        if (data.templates) setScmTemplates(data.templates);
        if (data.lastSyncAt) setLastScmSync(data);
      }
    });

    const unsubPins = onSnapshot(pinsRef, async (docSnap) => {
      if (!docSnap.exists()) {
        await setDoc(pinsRef, { pins: DEFAULT_ROLE_PINS });
      } else if (docSnap.data().pins) {
        setRolePins(docSnap.data().pins);
      }
    });

    return () => {
      unsubEvents();
      unsubResources();
      unsubVols();
      unsubDuties();
      unsubScmMeta();
      unsubPins();
    };
  }, [user, publicEventId, isPublicBidMode]);

  // --- ROLE-ASSIGNED PIN LOGIN HANDLER ---
  const handlePinUnlock = async (e) => {
    e.preventDefault();
    setPinError('');
    const entered = pinInput.trim().toUpperCase();
    const matchedRole = rolePins.find((r) => r.pin.trim().toUpperCase() === entered);

    if (!matchedRole) {
      setPinError('Unrecognised Access PIN. Please use the role PIN issued by the Club Office.');
      return;
    }

    try {
      await signInAnonymously(auth);
      setActiveRole(matchedRole.roleId);
      sessionStorage.setItem('rsc_assigned_role_mgmt', matchedRole.roleId);
      if (matchedRole.roleId === 'committee') {
        setPipelineFilter('committee');
      } else {
        setPipelineFilter('all');
      }
      setActiveTab('home');
      setPinInput('');
    } catch (err) {
      setPinError('Firebase Anonymous Auth is not enabled yet. Check Firebase Console.');
    }
  };

  const handleLockPortal = async () => {
    await signOut(auth);
    sessionStorage.removeItem('rsc_assigned_role_mgmt');
    setEvents([]);
    setResources([]);
    setVolunteers([]);
  };

  const handleUpdateRolePin = async (roleId, nextPin) => {
    if (!can.manageAdminHub || !nextPin.trim()) return;
    const updated = rolePins.map((r) => (r.roleId === roleId ? { ...r, pin: nextPin.trim().toUpperCase() } : r));
    setRolePins(updated);
    await setDoc(doc(db, 'rsc_system_lists', 'role_pins'), { pins: updated });
  };

  // --- FUNCTIONAL ASSIGNMENT UPDATER (STAGE 2 UNIFIED CARDS) ---
  const handleUpdateFunctionalAssignment = async (eventObj, fieldKey, value) => {
    const existing = eventObj.functionalAssignments || {};
    await updateDoc(doc(db, 'rsc_open_events', eventObj.id), {
      functionalAssignments: { ...existing, [fieldKey]: value },
    });
  };

  // --- RESOURCE LOADING AGAINST REQUESTED & AVAILABLE (PER EVENT DATES) ---
  const getEventResourceLoad = (evt) => {
    const requestedIds = evt.allocatedResourceIds || [];
    const rangeA = resolveEventDateRange(evt);
    const heldByOthersIds = new Set();

    if (rangeA) {
      events.forEach((other) => {
        if (other.id === evt.id || other.status === 'Rejected') return;
        const rangeB = resolveEventDateRange(other);
        if (rangeB && datesOverlap(rangeA, rangeB)) {
          (other.allocatedResourceIds || []).forEach((id) => heldByOthersIds.add(id));
        }
      });
    }

    const oosIds = new Set(resources.filter((r) => r.status === 'out-of-service').map((r) => r.id));
    const requestedSet = new Set(requestedIds);

    const availableFreeAssets = resources.filter(
      (r) => !requestedSet.has(r.id) && !heldByOthersIds.has(r.id) && !oosIds.has(r.id)
    );

    return {
      requestedCount: requestedIds.length,
      totalClubCount: resources.length,
      availableCount: availableFreeAssets.length,
      availableFreeAssets,
      heldByOthersCount: heldByOthersIds.size,
      oosCount: oosIds.size,
    };
  };

  // --- OVERLAP / DOUBLE-BOOKING CLASH DETECTOR ---
  const clashMap = useMemo(() => {
    const map = {};
    const activeEvents = events.filter((e) => e.status !== 'Rejected');

    for (let i = 0; i < activeEvents.length; i++) {
      const evA = activeEvents[i];
      const rangeA = resolveEventDateRange(evA);
      const resA = new Set(evA.allocatedResourceIds || []);
      if (!rangeA || resA.size === 0) continue;

      for (let j = i + 1; j < activeEvents.length; j++) {
        const evB = activeEvents[j];
        const rangeB = resolveEventDateRange(evB);
        if (!rangeB || !datesOverlap(rangeA, rangeB)) continue;

        const sharedIds = (evB.allocatedResourceIds || []).filter((id) => resA.has(id));
        if (sharedIds.length > 0) {
          const sharedNames = resources
            .filter((r) => sharedIds.includes(r.id))
            .map((r) => r.name)
            .join(', ');
          map[evA.id] = [...(map[evA.id] || []), `Overlaps with "${evB.title}" on ${sharedNames}`];
          map[evB.id] = [...(map[evB.id] || []), `Overlaps with "${evA.title}" on ${sharedNames}`];
        }
      }
    }
    return map;
  }, [events, resources]);

  // --- SCM CSV DROPZONE PARSE, DIFF/PREVIEW & COMMIT ---
  const matchResourceTemplate = (eventTitle) => {
    const lower = (eventTitle || '').toLowerCase();
    return scmTemplates.find((tpl) => lower.includes(tpl.keyword.toLowerCase())) || null;
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result || '';
      setScmCsvText(text);
      buildScmDiffPreview(text, scmSyncMode);
    };
    reader.readAsText(file);
  };

  const buildScmDiffPreview = (rawText, mode) => {
    setScmSyncSuccess('');
    const rows = parseCsvRows(rawText);
    if (rows.length === 0) {
      setScmPreview({ error: 'No valid CSV data rows detected. Ensure header row + at least 1 data row.' });
      return;
    }

    if (mode === 'fixtures') {
      const items = rows.map((r, idx) => {
        const title = r['event name'] || r['title'] || r['fixture'] || `SCM Fixture ${idx + 1}`;
        const dates = r['dates'] || r['date'] || 'TBC';
        const startDate = r['start date'] || '';
        const endDate = r['end date'] || startDate;
        const parsedRange = resolveEventDateRange({ proposedDates: dates, startDate, endDate });
        const sessionSlot = r['session'] || 'All Day';
        const classAssoc = r['class'] || 'Club Fleet';
        const expectedBoats = Number(r['expected boats'] || r['boats'] || 30) || 30;
        const raceOfficer = r['race officer'] || r['ro'] || '';
        const safetyLead = r['safety lead'] || r['coxswain'] || '';

        const existing = events.find(
          (e) => e.title.toLowerCase() === title.toLowerCase() && (e.proposedDates || '').toLowerCase() === dates.toLowerCase()
        );
        const matchedTpl = matchResourceTemplate(title);
        const allocatedResourceIds = existing
          ? existing.allocatedResourceIds || []
          : matchedTpl
          ? matchedTpl.resourceIds
          : ['res-cb-1', 'res-rib-1'];

        let action = 'new';
        if (existing) {
          action = existing.sessionSlot !== sessionSlot || Number(existing.expectedBoats) !== expectedBoats ? 'update' : 'unchanged';
        }

        return {
          action,
          existingId: existing?.id || null,
          title,
          proposedDates: dates,
          startDate: parsedRange?.start || startDate,
          endDate: parsedRange?.end || endDate,
          sessionSlot,
          classAssoc,
          expectedBoats,
          raceOfficer,
          safetyLead,
          templateMatched: matchedTpl ? matchedTpl.label : 'Standard Default (CB1 + RIB1)',
          allocatedResourceIds,
        };
      });

      setScmPreview({
        mode: 'fixtures',
        items,
        newCount: items.filter((i) => i.action === 'new').length,
        updateCount: items.filter((i) => i.action === 'update').length,
        unchangedCount: items.filter((i) => i.action === 'unchanged').length,
      });
    } else {
      const items = rows.map((r, idx) => {
        const date = r['date'] || r['dates'] || 'TBC';
        const session = r['session'] || 'All Day';
        const eventName = r['event name'] || r['fixture'] || 'Club Duty';
        const dutyRole = r['duty role'] || r['role'] || 'Duty Official';
        const volunteerName = r['volunteer name'] || r['name'] || `Official ${idx + 1}`;
        const email = r['email'] || '';

        const key = `${date}|${session}|${dutyRole}`.toLowerCase();
        const existing = dutyRosters.find((d) => `${d.date}|${d.session}|${d.dutyRole}`.toLowerCase() === key);

        let action = 'new';
        if (existing) {
          action = existing.volunteerName !== volunteerName || existing.email !== email ? 'update' : 'unchanged';
        }

        return { action, existingId: existing?.id || null, date, session, eventName, dutyRole, volunteerName, email };
      });

      setScmPreview({
        mode: 'duties',
        items,
        newCount: items.filter((i) => i.action === 'new').length,
        updateCount: items.filter((i) => i.action === 'update').length,
        unchangedCount: items.filter((i) => i.action === 'unchanged').length,
      });
    }
  };

  const handleCommitScmSync = async () => {
    if (!scmPreview || scmPreview.error || !can.manageAdminHub) return;

    if (scmPreview.mode === 'fixtures') {
      for (const item of scmPreview.items) {
        if (item.action === 'new') {
          await addDoc(collection(db, 'rsc_open_events'), {
            title: item.title,
            classAssoc: item.classAssoc,
            organiserName: 'SCM Club Fixture Sync',
            organiserPosition: 'Club Calendar',
            contactEmail: '',
            sourceChannel: 'SCM CSV Sync',
            memberCoordinator: item.raceOfficer || 'Club Office (Kirsty)',
            proposedDates: item.proposedDates,
            startDate: item.startDate || '',
            endDate: item.endDate || '',
            sessionSlot: item.sessionSlot,
            expectedBoats: item.expectedBoats,
            status: 'Confirmed',
            calendarState: 'Confirmed via SCM Fixture Sync',
            gdprPurged: false,
            micrositePublished: false,
            allocatedResourceIds: item.allocatedResourceIds,
            functionalAssignments: {
              assignedRoOrOod: item.raceOfficer || '',
              leadCoxswain: item.safetyLead || '',
              facilitiesPlanNote: 'Synced from SCM Club Calendar',
            },
            reviews: { initialOpenTeam: 'approved', raceOrganisation: 'approved', facilities: 'approved', coxswains: 'approved', openTeamFinal: 'approved', sailingCommittee: 'approved' },
            financials: { entryFeePerBoat: 0, barCateringNet: 0, sponsorIncome: 0, safetyFuelCost: 150, raceMgmtCost: 50, adminOverheads: 0, targetSurplus: 0 },
            notes: `Synced from SCM (${item.templateMatched}). RO: ${item.raceOfficer || 'TBC'} | Safety: ${item.safetyLead || 'TBC'}.`,
          });
        } else if (item.action === 'update' && item.existingId) {
          await updateDoc(doc(db, 'rsc_open_events', item.existingId), {
            sessionSlot: item.sessionSlot,
            expectedBoats: item.expectedBoats,
            startDate: item.startDate || '',
            endDate: item.endDate || '',
          });
        }
      }
    } else {
      for (const item of scmPreview.items) {
        if (item.action === 'new') {
          const token = Math.random().toString(36).substring(2, 10).toUpperCase();
          await addDoc(collection(db, 'rsc_duty_rosters'), {
            date: item.date,
            session: item.session,
            eventName: item.eventName,
            dutyRole: item.dutyRole,
            volunteerName: item.volunteerName,
            email: item.email,
            dutyStatus: 'pending',
            actionToken: token,
          });
        } else if (item.action === 'update' && item.existingId) {
          await updateDoc(doc(db, 'rsc_duty_rosters', item.existingId), {
            volunteerName: item.volunteerName,
            email: item.email,
            eventName: item.eventName,
          });
        }
      }
    }

    const nowStr = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const summaryStr = `${scmPreview.mode.toUpperCase()}: +${scmPreview.newCount} new, ~${scmPreview.updateCount} updated`;
    await setDoc(doc(db, 'rsc_system_lists', 'scm_bridge_config'), { templates: scmTemplates, lastSyncAt: nowStr, lastSyncSummary: summaryStr }, { merge: true });
    setScmSyncSuccess(`Sync committed (${summaryStr}) at ${nowStr}`);
    setScmPreview(null);
    setScmCsvText('');
  };

  const handleExportConfirmedToScmCsv = () => {
    const confirmed = events.filter((e) => e.status === 'Confirmed');
    const headers = ['Event Name', 'Proposed Dates', 'Start Date', 'End Date', 'Session', 'Class Association', 'Expected Boats', 'Assigned RO / OOD', 'Lead Coxswain', 'Allocated Resources', 'Calendar Status'];
    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = confirmed.map((ev) => {
      const resNames = resources.filter((r) => (ev.allocatedResourceIds || []).includes(r.id)).map((r) => r.name).join('; ');
      const fa = ev.functionalAssignments || {};
      return [
        escapeCsv(ev.title),
        escapeCsv(ev.proposedDates),
        escapeCsv(ev.startDate || ''),
        escapeCsv(ev.endDate || ''),
        escapeCsv(ev.sessionSlot || 'All Day'),
        escapeCsv(ev.classAssoc),
        escapeCsv(ev.expectedBoats),
        escapeCsv(fa.assignedRoOrOod || ev.memberCoordinator),
        escapeCsv(fa.leadCoxswain || ''),
        escapeCsv(resNames),
        escapeCsv(ev.calendarState),
      ].join(',');
    });
    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `RSC_Confirmed_Events_For_SCM_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAddScmTemplate = async (e) => {
    e.preventDefault();
    if (!newTplKeyword.trim() || !newTplLabel.trim() || !can.manageAdminHub) return;
    const updated = [...scmTemplates, { id: `scm-tpl-${Date.now()}`, keyword: newTplKeyword.trim(), label: newTplLabel.trim(), resourceIds: newTplResources }];
    setScmTemplates(updated);
    await setDoc(doc(db, 'rsc_system_lists', 'scm_bridge_config'), { templates: updated }, { merge: true });
    setNewTplKeyword('');
    setNewTplLabel('');
  };

  const handleRemoveScmTemplate = async (tplId) => {
    if (!can.manageAdminHub) return;
    const updated = scmTemplates.filter((t) => t.id !== tplId);
    setScmTemplates(updated);
    await setDoc(doc(db, 'rsc_system_lists', 'scm_bridge_config'), { templates: updated }, { merge: true });
  };

  // --- RESOURCE MATRIX & READINESS MUTATIONS ---
  const handleToggleAllocation = async (eventObj, resourceId) => {
    if (!can.manageResources) return;
    const existing = eventObj.allocatedResourceIds || [];
    const updated = existing.includes(resourceId) ? existing.filter((id) => id !== resourceId) : [...existing, resourceId];
    await updateDoc(doc(db, 'rsc_open_events', eventObj.id), { allocatedResourceIds: updated });
  };

  const handleSetResourceStatus = async (resourceId, nextStatus) => {
    if (!can.manageResources) return;
    await updateDoc(doc(db, 'rsc_resources', resourceId), { status: nextStatus });
  };

  const handleSaveResourceNote = async (resourceId) => {
    if (!can.manageResources) return;
    await updateDoc(doc(db, 'rsc_resources', resourceId), { note: noteDraft.trim() });
    setEditingNoteId(null);
    setNoteDraft('');
  };

  const handleAddResource = async (e) => {
    e.preventDefault();
    if (!newResName.trim() || !can.manageResources) return;
    const id = `res-${Date.now()}`;
    await setDoc(doc(db, 'rsc_resources', id), { id, name: newResName.trim(), category: newResCategory, status: 'ready', note: 'Ready for duty.', ownerRole: newResOwner });
    setNewResName('');
    setShowAddAssetBar(false);
  };

  const handleDeleteResource = async (resourceId) => {
    if (!can.manageResources) return;
    await deleteDoc(doc(db, 'rsc_resources', resourceId));
  };

  // --- WORKFLOW GATE UPDATER (FIXED STAGE 3 vs STAGE 4 STATE) ---
  const handleGateUpdate = async (eventObj, gateKey, decision) => {
    if (gateKey === 'initialOpenTeam' && !can.stage1OpenTeam) return;
    if (gateKey === 'raceOrganisation' && !can.stage2RaceOrg) return;
    if (gateKey === 'facilities' && !can.stage2Facilities) return;
    if (gateKey === 'coxswains' && !can.stage2Coxswains) return;
    if (gateKey === 'openTeamFinal' && !can.stage3OpenTeamFinal) return;
    if (gateKey === 'sailingCommittee' && !can.stage4SailingCommittee) return;

    const updatedReviews = { ...eventObj.reviews, [gateKey]: decision };
    let nextStatus = eventObj.status;
    let nextCalendarState = eventObj.calendarState;

    if (gateKey === 'initialOpenTeam') {
      if (decision === 'rejected') {
        nextStatus = 'Rejected';
        nextCalendarState = 'Rejected — Rejection communicated to Open Team & Organiser';
      } else if (decision === 'approved') {
        nextStatus = 'Provisional - Functional Review';
        nextCalendarState = 'Provisional dates reserved in event calendar';
      }
    }

    if (['raceOrganisation', 'facilities', 'coxswains'].includes(gateKey)) {
      if (decision === 'rejected') {
        nextStatus = 'Rejected';
        nextCalendarState = 'Rejected at functional review — Organiser informed';
      } else if (updatedReviews.raceOrganisation === 'approved' && updatedReviews.facilities === 'approved' && updatedReviews.coxswains === 'approved') {
        nextStatus = 'Open Team Approved';
        nextCalendarState = 'All 3 functional reviews accepted — Ready for Stage 3 Sign-Off';
      }
    }

    if (gateKey === 'openTeamFinal') {
      if (decision === 'approved') {
        nextStatus = 'Sailing Committee Review';
        nextCalendarState = 'Provisional dates reserved — Queued for Stage 4 Ratification';
      } else if (decision === 'rejected') {
        nextStatus = 'Rejected';
        nextCalendarState = 'Rejected by Open Team';
      }
    }

    if (gateKey === 'sailingCommittee') {
      if (decision === 'approved') {
        nextStatus = 'Confirmed';
        nextCalendarState = 'Dates CONFIRMED in event calendar — Organiser informed';
      } else if (decision === 'rejected') {
        nextStatus = 'Rejected';
        nextCalendarState = 'Declined by Full Sailing Committee — Provisional dates released';
      }
    }

    await updateDoc(doc(db, 'rsc_open_events', eventObj.id), {
      reviews: updatedReviews,
      status: nextStatus,
      calendarState: nextCalendarState,
    });
  };

  const handleToggleMicrositePublish = async (eventObj) => {
    await updateDoc(doc(db, 'rsc_open_events', eventObj.id), {
      micrositePublished: !eventObj.micrositePublished,
    });
  };

  const handleGdprPurgeContact = async (eventId) => {
    if (!can.gdprPurge) return;
    await updateDoc(doc(db, 'rsc_open_events', eventId), {
      organiserName: '[REDACTED — UK GDPR]',
      contactEmail: '[REDACTED — UK GDPR Retention Purge]',
      gdprPurged: true,
    });
  };

  const copyTextHelper = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  // --- VOLUNTEER POOL CRUD ---
  const handleSaveNewVolunteer = async (e) => {
    e.preventDefault();
    if (!volForm.name.trim() || !can.managePool) return;
    await addDoc(collection(db, 'rsc_volunteer_pool'), { ...volForm, gdprConsent: true });
    setVolForm({ name: '', role: 'DW Coxswain', qualification: '', availability: '', phone: '', gdprConsent: true });
    setShowAddVol(false);
  };

  const startEditVolunteer = (vol) => {
    setEditingVolId(vol.id);
    setVolForm({ name: vol.name, role: vol.role, qualification: vol.qualification, availability: vol.availability, phone: vol.phone || '', gdprConsent: vol.gdprConsent !== false });
  };

  const handleUpdateVolunteer = async (id) => {
    if (!can.managePool) return;
    await updateDoc(doc(db, 'rsc_volunteer_pool', id), volForm);
    setEditingVolId(null);
  };

  const handleDeleteVolunteer = async (id) => {
    if (!can.managePool) return;
    await deleteDoc(doc(db, 'rsc_volunteer_pool', id));
  };

  // --- NEW EVENT BID SUBMISSION ---
  const toggleRequestedResource = (resId) => {
    const current = requestForm.requestedResourceIds || [];
    const next = current.includes(resId) ? current.filter((id) => id !== resId) : [...current, resId];
    setRequestForm({ ...requestForm, requestedResourceIds: next });
  };

  const handleCreateEventRequest = async (e) => {
    e.preventDefault();
    const formattedDates = requestForm.startDate
      ? formatDisplayDateRange(requestForm.startDate, requestForm.endDate || requestForm.startDate, requestForm.proposedDates)
      : requestForm.proposedDates.trim();

    if (!requestForm.title.trim() || !requestForm.organiserName.trim() || !requestForm.memberCoordinator.trim() || !formattedDates || !requestForm.gdprAccepted) return;

    const accommodationFinal =
      requestForm.accommodationChoice === 'Other' && requestForm.accommodationOther.trim()
        ? `Other: ${requestForm.accommodationOther.trim()}`
        : requestForm.accommodationChoice;

    const newEvent = {
      title: requestForm.title.trim(),
      classAssoc: requestForm.classAssoc.trim(),
      organiserName: requestForm.organiserName.trim(),
      organiserPosition: requestForm.organiserPosition.trim(),
      contactEmail: requestForm.contactEmail.trim(),
      sourceChannel: requestForm.sourceChannel,
      memberCoordinator: requestForm.memberCoordinator.trim(),
      proposedDates: formattedDates,
      startDate: requestForm.startDate || '',
      endDate: requestForm.endDate || requestForm.startDate || '',
      sessionSlot: requestForm.sessionSlot,
      expectedBoats: Number(requestForm.expectedBoats) || 50,
      status: 'Initial Review',
      calendarState: 'Unreserved (Awaiting Open Team Qualification)',
      gdprPurged: false,
      micrositePublished: false,
      allocatedResourceIds: requestForm.requestedResourceIds || [],
      formDetails: {
        eveningDining: requestForm.eveningDining,
        raceFormat: requestForm.raceFormat,
        bringRaceOfficer: requestForm.bringRaceOfficer,
        bringRibs: requestForm.bringRibs,
        volunteerHelpers: requestForm.volunteerHelpers,
        willingToShare: requestForm.willingToShare,
        handleEntriesRegistration: requestForm.handleEntriesRegistration,
        needClubResults: requestForm.needClubResults,
        entryRestrictions: requestForm.entryRestrictions,
        waiveRestrictionsForRsc: requestForm.waiveRestrictionsForRsc,
        accommodationInterest: accommodationFinal,
      },
      functionalAssignments: {
        assignedRoOrOod: requestForm.bringRaceOfficer === 'Yes' ? 'Visiting Class RO' : '',
        leadCoxswain: '',
        facilitiesPlanNote: '',
      },
      reviews: { initialOpenTeam: 'pending', raceOrganisation: 'pending', facilities: 'pending', coxswains: 'pending', openTeamFinal: 'pending', sailingCommittee: 'pending' },
      financials: {
        entryFeePerBoat: Number(requestForm.entryFeePerBoat) || 65,
        barCateringNet: Math.round((Number(requestForm.expectedBoats) || 50) * 18),
        sponsorIncome: 0,
        safetyFuelCost: requestForm.bringRibs === 'Yes' ? 300 : 500,
        raceMgmtCost: requestForm.bringRaceOfficer === 'Yes' ? 200 : 350,
        adminOverheads: 250,
        targetSurplus: 3000,
      },
      notes: requestForm.notes.trim(),
    };

    const docRef = await addDoc(collection(db, 'rsc_open_events'), newEvent);
    setSelectedEventId(docRef.id);
    if (requestForm.startDate) {
      setCalendarMonth(requestForm.startDate.slice(0, 7));
    }
    setRequestSubmitted(true);
    setRequestForm({
      organiserName: '', contactEmail: '', classAssoc: '', organiserPosition: '', title: '',
      startDate: '', endDate: '', proposedDates: '', sessionSlot: 'All Day', expectedBoats: 60, entryFeePerBoat: 70,
      sourceChannel: 'Redirected SCM Request Link',
      eveningDining: 'Yes - some may choose to eat there but no formal meal required',
      raceFormat: 'Fleet', bringRaceOfficer: 'No', bringRibs: 'No', volunteerHelpers: '1-5',
      willingToShare: 'Yes', handleEntriesRegistration: 'Yes', needClubResults: 'Yes',
      entryRestrictions: 'No', waiveRestrictionsForRsc: 'Yes', accommodationChoice: 'Yes',
      accommodationOther: '', memberCoordinator: '',
      requestedResourceIds: ['res-cb-1', 'res-rib-1', 'res-rib-2', 'res-slipway'],
      notes: '', gdprAccepted: false,
    });
    setTimeout(() => {
      setRequestSubmitted(false);
      if (!isPublicBidMode) setActiveTab('pipeline');
    }, 1500);
  };

  const calcPnL = (evt) => {
    const f = evt.financials || {};
    const entryRev = (evt.expectedBoats || 0) * (f.entryFeePerBoat || 0);
    const totalIncome = entryRev + (f.barCateringNet || 0) + (f.sponsorIncome || 0);
    const totalCost = (f.safetyFuelCost || 0) + (f.raceMgmtCost || 0) + (f.adminOverheads || 0);
    const netSurplus = totalIncome - totalCost;
    const breakEvenBoats = (f.entryFeePerBoat || 0) > 0 ? Math.max(0, Math.ceil((totalCost - (f.barCateringNet || 0) - (f.sponsorIncome || 0)) / f.entryFeePerBoat)) : 0;
    return { entryRev, totalIncome, totalCost, netSurplus, breakEvenBoats };
  };

  const matrixEvents = useMemo(() => {
    if (matrixFilter === 'confirmed') return events.filter((e) => e.status === 'Confirmed');
    if (matrixFilter === 'active') return events.filter((e) => e.status !== 'Rejected');
    return events;
  }, [events, matrixFilter]);

  const calendarDays = useMemo(() => {
    const [yrStr, moStr] = calendarMonth.split('-');
    const yr = Number(yrStr);
    const mo = Number(moStr) - 1;
    const firstDay = new Date(Date.UTC(yr, mo, 1));
    const daysInMonth = new Date(Date.UTC(yr, mo + 1, 0)).getUTCDate();
    const startOffset = (firstDay.getUTCDay() + 6) % 7;
    const cells = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toIsoDate(yr, mo, d);
      const dayEvents = matrixEvents.filter((ev) => {
        const range = resolveEventDateRange(ev);
        return range && iso >= range.start && iso <= range.end;
      });
      cells.push({ day: d, iso, dayEvents });
    }
    return cells;
  }, [calendarMonth, matrixEvents]);

  const shiftCalendarMonth = (delta) => {
    const [y, m] = calendarMonth.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1 + delta, 1));
    setCalendarMonth(dt.toISOString().slice(0, 7));
    setSelectedCalendarDate(null);
  };

  const calendarMonthLabel = useMemo(() => {
    const [y, m] = calendarMonth.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, 1));
    return dt.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  }, [calendarMonth]);

  const readyResourcesCount = useMemo(() => resources.filter((r) => r.status === 'ready').length, [resources]);
  const unavailableResourcesCount = resources.length - readyResourcesCount;
  const confirmedEventsCount = useMemo(() => events.filter((e) => e.status === 'Confirmed').length, [events]);
  const awaitingCommitteeCount = useMemo(
    () => events.filter((e) => e.status === 'Sailing Committee Review' || e.status === 'Open Team Approved').length,
    [events]
  );

  const filteredPipelineEvents = useMemo(() => {
    if (pipelineFilter === 'committee') {
      return events.filter((e) => e.status === 'Sailing Committee Review' || e.status === 'Open Team Approved');
    }
    if (pipelineFilter === 'provisional') {
      return events.filter((e) => e.status === 'Initial Review' || e.status === 'Provisional - Functional Review');
    }
    if (pipelineFilter === 'confirmed') {
      return events.filter((e) => e.status === 'Confirmed');
    }
    return events;
  }, [events, pipelineFilter]);

  // ===========================================================================
  // ZERO-PIN PUBLIC SAILOR MICROSITE ROUTE (?event=<id>)
  // ===========================================================================
  if (publicEventId) {
    if (publicLoading) {
      return <div className="min-h-screen bg-[#07111F] flex items-center justify-center text-yellow-400 font-semibold">Loading Rutland Sailing Club Event Hub...</div>;
    }

    if (!publicEventDoc || publicEventDoc.status !== 'Confirmed' || publicEventDoc.micrositePublished === false) {
      return (
        <div className="min-h-screen bg-[#07111F] text-slate-100 flex items-center justify-center p-4 overflow-x-hidden">
          <div className="max-w-md w-full bg-[#0E1E36] border border-slate-800 rounded-2xl p-6 text-center space-y-3">
            <RscFlagEmblem className="w-12 h-11 mx-auto" />
            <h1 className="text-lg font-extrabold text-yellow-400">Event Page Not Yet Published</h1>
            <p className="text-xs text-slate-300 leading-relaxed">
              This Rutland Sailing Club event is either awaiting final Sailing Committee ratification or has not been published yet.
            </p>
            <a href={window.location.pathname} className="inline-block px-4 py-2 rounded-xl bg-yellow-400 text-slate-950 font-extrabold text-xs">
              Committee Sign-In
            </a>
          </div>
        </div>
      );
    }

    const fd = publicEventDoc.formDetails || {};
    const fee = publicEventDoc.financials?.entryFeePerBoat || 0;
    const shareMsg = `⛵ DATES CONFIRMED: ${publicEventDoc.title} at Rutland Sailing Club!\n📅 ${publicEventDoc.proposedDates} | 📍 Edith Weston, Rutland Water\n👉 Full info & visitor guide: ${window.location.href}`;

    return (
      <div className="min-h-screen bg-[#07111F] text-slate-100 font-sans overflow-x-hidden flex flex-col">
        <header className="bg-[#0E1E36] border-b border-slate-800">
          <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <RscFlagEmblem className="w-12 h-11" />
              <div className="min-w-0">
                <p className="text-base sm:text-lg font-extrabold text-yellow-400 leading-none truncate">Rutland Sailing Club</p>
                <p className="text-xs text-slate-300 mt-1 truncate">Official Open Championship &amp; Regatta Hub • Rutland Water</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-500/15 text-emerald-300 border border-emerald-500/40 shrink-0">
              CONFIRMED
            </span>
          </div>
        </header>

        <section className="border-b border-slate-800 py-8 px-4 bg-gradient-to-b from-[#0B192C] to-[#07111F]">
          <div className="max-w-5xl mx-auto space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-lg bg-yellow-400 text-slate-950 text-xs font-extrabold uppercase tracking-wider">
                {publicEventDoc.classAssoc}
              </span>
              <span className="px-3 py-1 rounded-lg bg-[#0E1E36] border border-slate-700 text-sky-300 text-xs font-bold">
                {fd.raceFormat || 'Fleet'} Racing • Est. {publicEventDoc.expectedBoats} Boats
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              {publicEventDoc.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-200 font-semibold">
              <span className="text-yellow-300">📅 {publicEventDoc.proposedDates}</span>
              <span>•</span>
              <span>Edith Weston, Rutland Water (LE15 8HJ)</span>
              {fee > 0 && (
                <>
                  <span>•</span>
                  <span className="text-emerald-300">Entry: £{fee} / boat</span>
                </>
              )}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => copyTextHelper(shareMsg, 'pub-wa')}
                className="px-4 py-2.5 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center gap-1.5"
              >
                {copiedKey === 'pub-wa' ? <><Check className="w-4 h-4" /> Copied WhatsApp Post!</> : <><Copy className="w-4 h-4" /> Share to Class WhatsApp</>}
              </button>
            </div>
          </div>
        </section>

        <main className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
          <div className="bg-white text-slate-900 rounded-2xl p-5 shadow-lg space-y-2">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-sky-100 text-sky-900 text-xs font-extrabold">1. On-Water &amp; Race Format</span>
            <h2 className="text-lg font-extrabold">{fd.raceFormat || 'Fleet'} Championship Racing</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Hosted on Rutland Water’s main basin with dedicated RSC safety RIB cover and beachmaster slipway marshalling.
            </p>
          </div>

          <div className="bg-white text-slate-900 rounded-2xl p-5 shadow-lg space-y-2">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900 text-xs font-extrabold">2. Galley &amp; Social</span>
            <h2 className="text-lg font-extrabold">Clubhouse Galley &amp; Wet Bar</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Dining plan: <strong>{fd.eveningDining || 'Clubhouse galley & bar open'}</strong>. Hot breakfasts served from 08:00 on race mornings.
            </p>
          </div>

          <div className="bg-white text-slate-900 rounded-2xl p-5 shadow-lg space-y-2">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-900 text-xs font-extrabold">3. Camping &amp; Local Stays</span>
            <h2 className="text-lg font-extrabold">Campervan Pitches &amp; Accommodation</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              On-site pitches: <strong>{fd.accommodationInterest || 'Available via Club Office'}</strong>. Strictly pre-booked pitches only via 01780 720 292.
            </p>
          </div>

          <div className="bg-white text-slate-900 rounded-2xl p-5 shadow-lg space-y-2">
            <span className="inline-block px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-900 text-xs font-extrabold">4. Mandatory Biosecurity</span>
            <h2 className="text-lg font-extrabold">Check • Clean • Dry Protocol</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Anglian Water requirement: all visiting boats, foils, trolleys, and RIBs must arrive clean and dry and pass through the RSC washdown station before rigging.
            </p>
          </div>
        </main>

        <footer className="bg-[#050C17] border-t border-slate-800 py-5 px-4 text-xs text-slate-400">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row justify-between gap-2">
            <span>Rutland Sailing Club • Edith Weston, Oakham LE15 8HJ • 01780 720 292</span>
            <span>UK GDPR Compliant: Personal volunteer &amp; organiser contacts withheld</span>
          </div>
        </footer>
      </div>
    );
  }

  // ===========================================================================
  // ZERO-PIN PUBLIC EVENT BID FORM ROUTE (?bid=new)
  // ===========================================================================
  if (isPublicBidMode) {
    return (
      <div className="min-h-screen bg-[#07111F] text-slate-100 font-sans p-4 overflow-x-hidden">
        <div className="max-w-3xl mx-auto bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <RscFlagEmblem className="w-12 h-11" />
            <div>
              <h1 className="text-lg sm:text-xl font-extrabold text-yellow-400">Rutland Sailing Club</h1>
              <p className="text-xs text-slate-300">Open Event Application &amp; Date Request Form</p>
            </div>
          </div>

          {requestSubmitted ? (
            <div className="p-6 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <p className="text-base font-bold text-white">Thank you — Your Open Event Bid Has Been Submitted!</p>
              <p className="text-xs text-slate-300">The RSC Open Events Subcommittee and Sailing Committee will review your dates and respond shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleCreateEventRequest} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Name of Organiser *</label>
                  <input required placeholder="Full name" value={requestForm.organiserName} onChange={(e) => setRequestForm({ ...requestForm, organiserName: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-base sm:text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Email / Phone *</label>
                  <input required placeholder="email@class.org / 07700..." value={requestForm.contactEmail} onChange={(e) => setRequestForm({ ...requestForm, contactEmail: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-base sm:text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Class Represented *</label>
                  <input required placeholder="e.g. Solo, RS Aero, Fireball" value={requestForm.classAssoc} onChange={(e) => setRequestForm({ ...requestForm, classAssoc: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-base sm:text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Position within Class *</label>
                  <input required placeholder="e.g. Fixtures Secretary" value={requestForm.organiserPosition} onChange={(e) => setRequestForm({ ...requestForm, organiserPosition: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-base sm:text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Event Title *</label>
                  <input required placeholder="e.g. UK National Championships 2027" value={requestForm.title} onChange={(e) => setRequestForm({ ...requestForm, title: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-base sm:text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Start Date *</label>
                  <input type="date" required value={requestForm.startDate} onChange={(e) => setRequestForm({ ...requestForm, startDate: e.target.value, endDate: requestForm.endDate || e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-base sm:text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">End Date *</label>
                  <input type="date" required value={requestForm.endDate} onChange={(e) => setRequestForm({ ...requestForm, endDate: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-base sm:text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Estimated Boats *</label>
                  <input type="number" required value={requestForm.expectedBoats} onChange={(e) => setRequestForm({ ...requestForm, expectedBoats: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-base sm:text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-yellow-300 mb-1">Rutland Member Sponsor *</label>
                  <input required placeholder="Name of RSC member sponsor" value={requestForm.memberCoordinator} onChange={(e) => setRequestForm({ ...requestForm, memberCoordinator: e.target.value })} className="w-full bg-[#091426] border border-yellow-400/50 rounded-xl px-3.5 py-2.5 text-white text-base sm:text-sm" />
                </div>
              </div>

              <label className="flex items-start gap-2 p-3 rounded-xl bg-[#091426] border border-slate-700 cursor-pointer">
                <input type="checkbox" required checked={requestForm.gdprAccepted} onChange={(e) => setRequestForm({ ...requestForm, gdprAccepted: e.target.checked })} className="mt-0.5 rounded border-slate-600 text-yellow-400" />
                <span className="text-xs text-slate-200">
                  I consent to Rutland Sailing Club processing my contact details to evaluate this Open Event application in accordance with UK GDPR. *
                </span>
              </label>

              <button type="submit" className="w-full py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold text-sm shadow-lg">
                Submit Open Event Application
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#07111F] flex items-center justify-center text-yellow-400 font-semibold">
        Checking Rutland Sailing Club session...
      </div>
    );
  }

  // --- ROLE-ASSIGNED PIN LOGIN GATE ---
  if (!user) {
    return (
      <div className="min-h-screen bg-[#07111F] text-slate-100 flex items-center justify-center p-4 overflow-x-hidden">
        <div className="max-w-md w-full bg-[#0E1E36] border border-yellow-400/30 rounded-2xl p-6 shadow-2xl space-y-5">
          <div className="flex items-center gap-3">
            <RscFlagEmblem className="w-12 h-11" />
            <div>
              <h1 className="text-lg font-extrabold text-yellow-400">Rutland Sailing Club</h1>
              <p className="text-xs text-slate-300">Open Events &amp; Fleet Planner</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#091426] border border-slate-800 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Role-Assigned Access &amp; UK GDPR Gate</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Enter your assigned committee or functional PIN. Your PIN automatically sets your
              sign-off permissions for this session.
            </p>
          </div>

          <form onSubmit={handlePinUnlock} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Assigned Role PIN
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="Enter your role PIN"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className="w-full bg-[#091426] border border-slate-700 rounded-xl pl-9 pr-3.5 py-2.5 text-white text-base sm:text-sm tracking-widest"
                />
              </div>
            </div>

            {pinError && (
              <p className="text-xs text-rose-300 bg-rose-950/60 border border-rose-500/40 rounded-lg p-2.5">
                {pinError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold text-sm shadow-lg"
            >
              Sign In to Events &amp; Fleet Planner
            </button>
          </form>
        </div>
      </div>
    );
  }

  const selectedEvent = events.find((e) => e.id === selectedEventId) || events[0];
  const broadcastEvent = events.find((e) => e.id === broadcastEventId) || null;
  const roPoolOptions = volunteers.filter((v) => v.role.includes('Race Officer') || v.role.includes('Both'));
  const coxPoolOptions = volunteers.filter((v) => v.role.includes('Coxswain') || v.role.includes('Both'));

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'pipeline', label: 'Event Pipeline', icon: Compass, badge: awaitingCommitteeCount || events.length },
    { id: 'resources', label: 'Fleet & Water Planner', icon: Layers, badge: unavailableResourcesCount || undefined },
    { id: 'finance', label: 'Event P&L', icon: PoundSterling },
    { id: 'request', label: 'New Event Bid', icon: Plus },
    { id: 'admin', label: 'Office & Admin', icon: Settings },
  ];

  const launchpadCards = [
    {
      id: 'pipeline',
      title: 'Event Pipeline & Ratification',
      desc: 'Review incoming open event bids, unified Stage 2 functional reviews, and Stage 4 Sailing Committee ratification.',
      icon: Compass,
      accent: 'text-sky-400',
      stat: awaitingCommitteeCount > 0 ? `${awaitingCommitteeCount} Ready for Committee` : `${events.length} Events Tracked`,
    },
    {
      id: 'resources',
      title: 'Fleet & Water Planner',
      desc: 'Switch between Matrix View & Calendar View to allocate boats, spot clashes, and manage club assets.',
      icon: Layers,
      accent: 'text-emerald-400',
      stat: `${readyResourcesCount}/${resources.length} Assets Green`,
    },
    {
      id: 'finance',
      title: 'Event P&L Simulator',
      desc: 'Test entry fees, catering income, and break-even boat thresholds in real time.',
      icon: PoundSterling,
      accent: 'text-indigo-400',
      stat: 'Live Surplus Model',
    },
    {
      id: 'request',
      title: 'Log New Event Bid',
      desc: 'Submit a new class request or share the zero-PIN public intake link (?bid=new).',
      icon: Plus,
      accent: 'text-amber-400',
      stat: 'UK GDPR Intake Form',
    },
    {
      id: 'admin',
      title: 'Office & Admin Hub',
      desc: 'SCM CSV Sync & Export, auto resource templates, DW Coxswain/RO Pool, Role PINs & GDPR cleanup.',
      icon: Settings,
      accent: 'text-slate-300',
      stat: can.manageAdminHub ? 'Admin Unlocked' : 'View Roster & Sync Status',
    },
  ];

  return (
    <div className="min-h-screen bg-[#07111F] text-slate-100 font-sans pb-16 overflow-x-hidden">
      {/* TOP HEADER — Wider Desktop Container (max-w-screen-2xl) */}
      <header className="sticky top-0 z-40 bg-[#0B192C]/95 backdrop-blur border-b border-slate-800 shadow-lg">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3 text-left group min-w-0"
          >
            <RscFlagEmblem className="w-11 h-10" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-yellow-400 group-hover:text-yellow-300 truncate">
                  Rutland Sailing Club
                </h1>
                <span className="hidden sm:inline-block text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-yellow-400/15 text-yellow-300 border border-yellow-400/30 shrink-0">
                  {APP_VERSION}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-yellow-200/90 truncate">
                Open Events &amp; Fleet Planner
              </p>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <div
              className="hidden md:flex items-center gap-1.5 bg-[#091426] border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
              title={`Permissions: ${currentRoleInfo.badge}`}
            >
              <UserCheck className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
              <span className="text-slate-200 font-bold">{currentRoleInfo.label}</span>
            </div>

            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                dbStatus === 'live'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : dbStatus === 'error'
                  ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{dbStatus === 'live' ? 'Live' : 'Syncing'}</span>
            </div>

            <button
              onClick={handleLockPortal}
              className="p-2 rounded-lg bg-slate-800/90 border border-slate-700 text-slate-300 hover:text-yellow-300"
              title="Sign Out / Switch Role PIN"
            >
              <LogOut className="w-4 h-4" />
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-slate-800/90 border border-slate-700 text-yellow-400 hover:bg-slate-700"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* NAVIGATION BAR */}
        <nav className={`bg-[#091526] border-t border-slate-800/80 ${mobileMenuOpen ? 'block' : 'hidden md:block'}`}>
          <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-1.5 flex flex-col md:flex-row md:items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center justify-between md:justify-start gap-2 px-3 py-2 rounded-lg text-xs lg:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-yellow-400 text-slate-950 shadow-sm'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-yellow-300'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {typeof item.badge === 'number' && (
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${
                        isActive ? 'bg-slate-950 text-yellow-400' : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-screen-2xl mx-auto px-4 sm:px-6 pt-5 space-y-5">
        {dbStatus === 'error' && (
          <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-sm flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Cloud Firestore Connection Issue</p>
              <p className="text-xs opacity-90 mt-0.5">{dbError}</p>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* HOME LAUNCHPAD                                                      */}
        {/* =================================================================== */}
        {activeTab === 'home' && (
          <div className="space-y-5">
            <div className="bg-gradient-to-r from-[#0E1E36] to-[#13294B] border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <span className="text-xs font-bold uppercase tracking-wider text-yellow-400">
                  Signed In • {currentRoleInfo.label}
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                  Welcome to the Open Events &amp; Fleet Planner
                </h2>
                <p className="text-xs sm:text-sm text-slate-300">
                  Your access scope: <strong className="text-emerald-300">{currentRoleInfo.badge}</strong>. Choose an area below to get started.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center shrink-0">
                <div className="bg-[#091426]/90 border border-slate-800 rounded-xl px-3.5 py-2">
                  <span className="text-lg sm:text-xl font-extrabold text-white block">{events.length}</span>
                  <span className="text-[11px] text-slate-400 font-semibold">Events</span>
                </div>
                <div className="bg-[#091426]/90 border border-slate-800 rounded-xl px-3.5 py-2">
                  <span className="text-lg sm:text-xl font-extrabold text-yellow-400 block">{awaitingCommitteeCount}</span>
                  <span className="text-[11px] text-slate-400 font-semibold">For Committee</span>
                </div>
                <div className="bg-[#091426]/90 border border-slate-800 rounded-xl px-3.5 py-2">
                  <span className="text-lg sm:text-xl font-extrabold text-emerald-400 block">
                    {readyResourcesCount}/{resources.length}
                  </span>
                  <span className="text-[11px] text-slate-400 font-semibold">Fleet Green</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {launchpadCards.map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.id}
                    onClick={() => setActiveTab(card.id)}
                    className="bg-[#0E1E36] hover:bg-[#132746] border border-slate-800 hover:border-yellow-400/50 rounded-2xl p-5 text-left transition-all shadow-lg flex flex-col justify-between space-y-4 group min-w-0"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="p-2.5 rounded-xl bg-[#091426] border border-slate-800">
                          <Icon className={`w-5 h-5 ${card.accent}`} />
                        </div>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#091426] text-slate-300 border border-slate-800">
                          {card.stat}
                        </span>
                      </div>
                      <h3 className="text-lg font-extrabold text-white group-hover:text-yellow-300 transition">
                        {card.title}
                      </h3>
                      <p className="text-xs text-slate-400 leading-relaxed">{card.desc}</p>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-extrabold text-yellow-400 pt-1">
                      <span>Open {card.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TIGHTENED EVENT PIPELINE (v1.9.0 REFINEMENTS)                       */}
        {/* =================================================================== */}
        {activeTab === 'pipeline' && (
          <div className="space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
              <div>
                <h2 className="text-xl font-bold text-white">Event Pipeline &amp; Sailing Committee Ratification</h2>
                <p className="text-xs text-slate-400">
                  Signed in as <strong className="text-yellow-300">{currentRoleInfo.label}</strong> ({currentRoleInfo.badge}).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 bg-[#0E1E36] p-1 rounded-xl border border-slate-800 text-xs">
                  {[
                    { id: 'all', label: `All (${events.length})` },
                    { id: 'committee', label: `Awaiting Committee (${awaitingCommitteeCount})` },
                    { id: 'provisional', label: 'In Review' },
                    { id: 'confirmed', label: `Confirmed (${confirmedEventsCount})` },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setPipelineFilter(f.id)}
                      className={`px-2.5 py-1 rounded-lg font-bold transition ${
                        pipelineFilter === f.id ? 'bg-yellow-400 text-slate-950' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setActiveTab('request')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold text-xs shadow"
                >
                  <Plus className="w-4 h-4" />
                  New Bid
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {filteredPipelineEvents.map((evt) => {
                const r = evt.reviews || {};
                const fd = evt.formDetails || {};
                const fa = evt.functionalAssignments || {};
                const pnl = calcPnL(evt);
                const allocatedAssets = resources.filter((res) => (evt.allocatedResourceIds || []).includes(res.id));
                const oosAssets = allocatedAssets.filter((a) => a.status === 'out-of-service');
                const eventClashes = clashMap[evt.id] || [];
                const load = getEventResourceLoad(evt);

                const functionalDone = r.raceOrganisation === 'approved' && r.facilities === 'approved' && r.coxswains === 'approved';
                const isStage3Queued = r.openTeamFinal === 'approved' || evt.status === 'Sailing Committee Review';
                const isConfirmed = evt.status === 'Confirmed';

                return (
                  <div key={evt.id} className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-4 shadow-lg space-y-3 min-w-0">
                    {/* ENHANCED EVENT HEADER BAND (REMOVED 'Via:' PILL, BOOSTED EVENT TITLE) */}
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-2.5 border-b border-slate-800/90 pb-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-yellow-400/15 text-yellow-300 border border-yellow-400/30">
                            RSC Sponsor: {evt.memberCoordinator}
                          </span>
                          {fd.raceFormat && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                              {fd.raceFormat} Format
                            </span>
                          )}
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-800/90 text-slate-300 border border-slate-700">
                            {evt.classAssoc}
                          </span>
                        </div>

                        <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-snug border-l-4 border-yellow-400 pl-2.5 my-1">
                          {evt.title}
                        </h3>

                        <p className="text-xs text-slate-300 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="font-bold text-yellow-300">{evt.proposedDates}</span>
                          <span>•</span>
                          <span>{evt.sessionSlot || 'All Day'}</span>
                          <span>•</span>
                          <span>Est. <strong className="text-white">{evt.expectedBoats} boats</strong></span>
                          {evt.organiserName && (
                            <>
                              <span>•</span>
                              <span className="text-slate-400 truncate">
                                Organiser: <span className="text-slate-200">{evt.organiserName}</span>
                                {evt.contactEmail ? ` (${evt.contactEmail})` : ''}
                              </span>
                            </>
                          )}
                        </p>
                      </div>

                      <div className="flex flex-col items-start md:items-end gap-1 shrink-0">
                        <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${STATUS_BADGES[evt.status] || STATUS_BADGES['Initial Review']}`}>
                          {evt.status}
                        </span>
                        <span className="text-[11px] text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-yellow-400" />
                          {evt.calendarState}
                        </span>
                      </div>
                    </div>

                    {/* CLASH / OOS WARNING BANNER */}
                    {(eventClashes.length > 0 || oosAssets.length > 0) && (
                      <div className="px-3 py-2 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs space-y-0.5">
                        {eventClashes.map((msg, i) => (
                          <p key={i} className="font-bold flex items-center gap-1.5">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            <span>Boat / Date Clash: {msg}</span>
                          </p>
                        ))}
                        {oosAssets.map((a) => (
                          <p key={a.id} className="font-bold flex items-center gap-1.5">
                            <Wrench className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            <span>Asset Out of Service: {a.name} ({a.note})</span>
                          </p>
                        ))}
                      </div>
                    )}

                    {/* UPGRADED RESOURCE LOADING STRIP: REQUESTED vs AVAILABLE ON THESE DATES */}
                    <div className="bg-[#091426] border border-slate-800/90 rounded-xl px-3.5 py-2.5 text-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-extrabold text-yellow-400 flex items-center gap-1">
                            <Anchor className="w-3.5 h-3.5" /> Fleet &amp; Space Load:
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 border border-sky-500/30 font-bold">
                            Requested: {load.requestedCount} / {load.totalClubCount}
                          </span>
                          <span className={`px-2 py-0.5 rounded-md font-bold border ${
                            load.availableCount > 0
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          }`}>
                            Available on Dates: {load.availableCount} Free
                          </span>
                          {load.heldByOthersCount > 0 && (
                            <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold">
                              Other Events Hold: {load.heldByOthersCount}
                            </span>
                          )}
                        </div>

                        <button onClick={() => setActiveTab('resources')} className="text-yellow-400 hover:underline font-bold">
                          Open Fleet &amp; Water Planner →
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {allocatedAssets.length === 0 ? (
                          <span className="text-slate-400 italic">No boats or spaces allocated yet — click Fleet &amp; Water Planner to assign.</span>
                        ) : (
                          allocatedAssets.map((a) => (
                            <span
                              key={a.id}
                              className={`px-2 py-0.5 rounded-full font-semibold border ${
                                a.status === 'ready'
                                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                  : a.status === 'restricted'
                                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                  : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                              }`}
                            >
                              {a.name}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    {/* STAGE 1 • OPEN TEAM INITIAL QUALIFICATION (SHORTENED COPY) */}
                    <div className="bg-[#091426] border border-slate-800 rounded-xl px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-yellow-400">Stage 1 • Open Team Initial Qualification</span>
                        <p className="text-xs text-slate-300 mt-0.5">
                          Confirm initial viability to reserve provisional calendar dates.
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          disabled={!can.stage1OpenTeam}
                          onClick={() => handleGateUpdate(evt, 'initialOpenTeam', 'approved')}
                          className={`py-1.5 px-3 rounded-lg text-xs font-bold border transition disabled:opacity-35 disabled:cursor-not-allowed ${
                            r.initialOpenTeam === 'approved' ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          Yes (Reserve Dates)
                        </button>
                        <button
                          disabled={!can.stage1OpenTeam}
                          onClick={() => handleGateUpdate(evt, 'initialOpenTeam', 'rejected')}
                          className={`py-1.5 px-2.5 rounded-lg text-xs font-bold border transition disabled:opacity-35 disabled:cursor-not-allowed ${
                            r.initialOpenTeam === 'rejected' ? 'bg-rose-500 text-white border-rose-400' : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-rose-400'
                          }`}
                        >
                          No
                        </button>
                      </div>
                    </div>

                    {/* STAGE 2 • FUNCTIONAL REVIEWS (SHORTENED HEADING) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-sky-400">
                          Stage 2 • Functional Reviews
                        </span>
                        {functionalDone && (
                          <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> All 3 Functional Reviews Accepted
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
                        {/* CARD 1: RACE ORGANISATION */}
                        <div className="bg-[#091426] border border-slate-800 rounded-xl p-3 flex flex-col justify-between space-y-2.5 text-xs min-w-0">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                              <span className="font-extrabold text-sky-400 flex items-center gap-1.5 text-sm">
                                <Flag className="w-4 h-4" /> Race Organisation
                              </span>
                              {!can.stage2RaceOrg && <Lock className="w-3.5 h-3.5 text-slate-500" />}
                            </div>

                            <div className="space-y-0.5 text-slate-300">
                              <p>Class Own RO: <strong>{fd.bringRaceOfficer || 'TBC'}</strong> • Share Fleet: <strong>{fd.willingToShare || 'TBC'}</strong></p>
                              <p className="text-slate-400">Entries: {fd.handleEntriesRegistration || 'TBC'} • Club Results: {fd.needClubResults || 'TBC'}</p>
                            </div>

                            <div className="pt-0.5">
                              <label className="block text-[11px] font-bold text-slate-400 mb-1">
                                Assigned Race Officer / OOD:
                              </label>
                              <input
                                list={`ro-list-${evt.id}`}
                                disabled={!can.stage2RaceOrg}
                                placeholder="Select or type RO / OOD name..."
                                value={fa.assignedRoOrOod || ''}
                                onChange={(e) => handleUpdateFunctionalAssignment(evt, 'assignedRoOrOod', e.target.value)}
                                className="w-full bg-[#0E1E36] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-base sm:text-xs disabled:opacity-50"
                              />
                              <datalist id={`ro-list-${evt.id}`}>
                                <option value="Visiting Class RO" />
                                {roPoolOptions.map((v) => (
                                  <option key={v.id} value={v.name} />
                                ))}
                              </datalist>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              disabled={r.initialOpenTeam !== 'approved' || !can.stage2RaceOrg}
                              onClick={() => handleGateUpdate(evt, 'raceOrganisation', 'approved')}
                              className={`flex-1 py-1.5 rounded-lg font-bold border disabled:opacity-35 disabled:cursor-not-allowed ${
                                r.raceOrganisation === 'approved' ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-emerald-400'
                              }`}
                            >
                              {r.raceOrganisation === 'approved' ? 'Accepted ✓' : 'Accept'}
                            </button>
                            <button
                              disabled={r.initialOpenTeam !== 'approved' || !can.stage2RaceOrg}
                              onClick={() => handleGateUpdate(evt, 'raceOrganisation', 'rejected')}
                              className={`px-3 py-1.5 rounded-lg font-bold border disabled:opacity-35 disabled:cursor-not-allowed ${
                                r.raceOrganisation === 'rejected' ? 'bg-rose-500 text-white border-rose-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-rose-400'
                              }`}
                            >
                              No
                            </button>
                          </div>
                        </div>

                        {/* CARD 2: COXSWAINS & ON-WATER SAFETY */}
                        <div className="bg-[#091426] border border-slate-800 rounded-xl p-3 flex flex-col justify-between space-y-2.5 text-xs min-w-0">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                              <span className="font-extrabold text-emerald-400 flex items-center gap-1.5 text-sm">
                                <LifeBuoy className="w-4 h-4" /> Coxswains &amp; Safety
                              </span>
                              {!can.stage2Coxswains && <Lock className="w-3.5 h-3.5 text-slate-500" />}
                            </div>

                            <div className="space-y-0.5 text-slate-300">
                              <p>Class Bringing RIBs: <strong>{fd.bringRibs || 'TBC'}</strong> • Helpers: <strong>{fd.volunteerHelpers || 'TBC'}</strong></p>
                              <p className="text-slate-400">Club Boats Held: <strong>{allocatedAssets.filter((a) => a.category === 'On-Water Fleet').length} on-water assets</strong></p>
                            </div>

                            <div className="pt-0.5">
                              <label className="block text-[11px] font-bold text-slate-400 mb-1">
                                Lead DW Coxswain / Safety Lead:
                              </label>
                              <input
                                list={`cox-list-${evt.id}`}
                                disabled={!can.stage2Coxswains}
                                placeholder="Select or type Lead Coxswain..."
                                value={fa.leadCoxswain || ''}
                                onChange={(e) => handleUpdateFunctionalAssignment(evt, 'leadCoxswain', e.target.value)}
                                className="w-full bg-[#0E1E36] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-base sm:text-xs disabled:opacity-50"
                              />
                              <datalist id={`cox-list-${evt.id}`}>
                                {coxPoolOptions.map((v) => (
                                  <option key={v.id} value={v.name} />
                                ))}
                              </datalist>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              disabled={r.initialOpenTeam !== 'approved' || !can.stage2Coxswains}
                              onClick={() => handleGateUpdate(evt, 'coxswains', 'approved')}
                              className={`flex-1 py-1.5 rounded-lg font-bold border disabled:opacity-35 disabled:cursor-not-allowed ${
                                r.coxswains === 'approved' ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-emerald-400'
                              }`}
                            >
                              {r.coxswains === 'approved' ? 'Accepted ✓' : 'Accept'}
                            </button>
                            <button
                              disabled={r.initialOpenTeam !== 'approved' || !can.stage2Coxswains}
                              onClick={() => handleGateUpdate(evt, 'coxswains', 'rejected')}
                              className={`px-3 py-1.5 rounded-lg font-bold border disabled:opacity-35 disabled:cursor-not-allowed ${
                                r.coxswains === 'rejected' ? 'bg-rose-500 text-white border-rose-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-rose-400'
                              }`}
                            >
                              No
                            </button>
                          </div>
                        </div>

                        {/* CARD 3: FACILITIES & GALLEY */}
                        <div className="bg-[#091426] border border-slate-800 rounded-xl p-3 flex flex-col justify-between space-y-2.5 text-xs min-w-0">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                              <span className="font-extrabold text-amber-400 flex items-center gap-1.5 text-sm">
                                <Utensils className="w-4 h-4" /> Facilities &amp; Galley
                              </span>
                              {!can.stage2Facilities && <Lock className="w-3.5 h-3.5 text-slate-500" />}
                            </div>

                            <div className="space-y-0.5 text-slate-300">
                              <p className="truncate" title={fd.eveningDining}>Dining: <strong>{fd.eveningDining || 'TBC'}</strong></p>
                              <p className="text-slate-400">Accomm: {fd.accommodationInterest || 'TBC'} • Waive Restrictions: {fd.waiveRestrictionsForRsc || 'TBC'}</p>
                            </div>

                            <div className="pt-0.5">
                              <label className="block text-[11px] font-bold text-slate-400 mb-1">
                                Facilities / Galley / Campervan Plan:
                              </label>
                              <input
                                disabled={!can.stage2Facilities}
                                placeholder="e.g. Galley lunch + 15 campervan bays OK"
                                value={fa.facilitiesPlanNote || ''}
                                onChange={(e) => handleUpdateFunctionalAssignment(evt, 'facilitiesPlanNote', e.target.value)}
                                className="w-full bg-[#0E1E36] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-base sm:text-xs disabled:opacity-50"
                              />
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              disabled={r.initialOpenTeam !== 'approved' || !can.stage2Facilities}
                              onClick={() => handleGateUpdate(evt, 'facilities', 'approved')}
                              className={`flex-1 py-1.5 rounded-lg font-bold border disabled:opacity-35 disabled:cursor-not-allowed ${
                                r.facilities === 'approved' ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-emerald-400'
                              }`}
                            >
                              {r.facilities === 'approved' ? 'Accepted ✓' : 'Accept'}
                            </button>
                            <button
                              disabled={r.initialOpenTeam !== 'approved' || !can.stage2Facilities}
                              onClick={() => handleGateUpdate(evt, 'facilities', 'rejected')}
                              className={`px-3 py-1.5 rounded-lg font-bold border disabled:opacity-35 disabled:cursor-not-allowed ${
                                r.facilities === 'rejected' ? 'bg-rose-500 text-white border-rose-400' : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-rose-400'
                              }`}
                            >
                              No
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* STAGE 3 & STAGE 4 (FIXED STAGE 3 BUTTON COLOUR & ACCURATE STATUS LABEL) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {/* STAGE 3: OPEN TEAM FINAL SIGN-OFF */}
                      <div className="bg-[#091426] border border-slate-800 rounded-xl p-3 flex flex-col justify-between space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">Stage 3 • Open Team Sign-Off</span>
                            <p className="text-sm font-bold text-white mt-0.5">Submit to Sailing Committee</p>
                            <p className="text-xs text-slate-400">Requires all 3 Stage 2 functional reviews accepted.</p>
                          </div>
                          <div className="text-right text-xs shrink-0">
                            <span className="text-slate-400 block">Proj. Surplus</span>
                            <span className="font-extrabold text-emerald-400">£{pnl.netSurplus.toLocaleString()}</span>
                            <span className="text-[11px] text-yellow-300 block">BE: {pnl.breakEvenBoats} boats</span>
                          </div>
                        </div>

                        {isConfirmed ? (
                          <div className="py-1.5 px-3 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-extrabold text-center">
                            Submitted &amp; Ratified by Committee ✓
                          </div>
                        ) : isStage3Queued ? (
                          <div className="py-1.5 px-3 rounded-lg bg-emerald-500 text-slate-950 border border-emerald-400 text-xs font-extrabold text-center shadow-sm">
                            Queued for Sailing Committee ✓
                          </div>
                        ) : (
                          <button
                            disabled={!functionalDone || !can.stage3OpenTeamFinal}
                            onClick={() => handleGateUpdate(evt, 'openTeamFinal', 'approved')}
                            className="w-full py-2 px-3 rounded-lg text-xs font-extrabold bg-yellow-400 text-slate-950 hover:bg-yellow-300 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition shadow-sm"
                          >
                            Approve &amp; Queue for Sailing Committee
                          </button>
                        )}
                      </div>

                      {/* STAGE 4: SAILING COMMITTEE FINAL RATIFICATION */}
                      <div className={`rounded-xl p-3 flex flex-col justify-between space-y-2.5 border ${
                        isConfirmed
                          ? 'bg-emerald-950/30 border-emerald-500/40'
                          : isStage3Queued
                          ? 'bg-[#10233F] border-yellow-400/50'
                          : 'bg-[#091426] border-slate-800'
                      }`}>
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-yellow-400 flex items-center gap-1">
                            <Award className="w-3.5 h-3.5" /> Stage 4 • Full Sailing Committee Ratification
                          </span>
                          <p className="text-sm font-bold text-white mt-0.5">
                            {isConfirmed ? 'Calendar Dates & Fleet Confirmed' : 'Final Calendar & Resource Lock'}
                          </p>
                          <p className="text-xs text-slate-400">
                            {isConfirmed
                              ? 'Confirmed in calendar. Open Broadcast Studio to publish sailor microsite.'
                              : 'Converts provisional holds into confirmed dates & locked boat allocations.'}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            disabled={!functionalDone || !can.stage4SailingCommittee}
                            onClick={() => handleGateUpdate(evt, 'sailingCommittee', 'approved')}
                            className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-extrabold transition flex items-center justify-center gap-1.5 disabled:opacity-35 disabled:cursor-not-allowed ${
                              isConfirmed ? 'bg-emerald-500 text-slate-950' : 'bg-yellow-400 hover:bg-yellow-300 text-slate-950 shadow'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            {isConfirmed ? 'Confirmed in Calendar ✓' : 'Ratify & Confirm Dates'}
                          </button>

                          {isConfirmed && (
                            <button
                              type="button"
                              onClick={() => { setBroadcastEventId(evt.id); setBroadcastTab('press'); }}
                              className="py-1.5 px-3 rounded-lg text-xs font-extrabold bg-sky-500 hover:bg-sky-400 text-slate-950 flex items-center gap-1 shadow"
                            >
                              <Megaphone className="w-3.5 h-3.5" /> Microsite &amp; Broadcast
                            </button>
                          )}

                          {!isConfirmed && (
                            <button
                              disabled={!functionalDone || !can.stage4SailingCommittee}
                              onClick={() => handleGateUpdate(evt, 'sailingCommittee', 'rejected')}
                              className="py-1.5 px-3 rounded-lg text-xs font-bold bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white border border-slate-700 transition disabled:opacity-35 disabled:cursor-not-allowed"
                            >
                              Decline
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* NOTES (GDPR PURGE MOVED TO ADMIN HUB & POST-EVENT ONLY TO DECLUTTER ACTIVE BIDS) */}
                    {evt.notes && (
                      <p className="text-xs text-slate-300 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800">
                        <strong className="text-yellow-400">Notes:</strong> {evt.notes}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* FLEET & WATER PLANNER (3-STEP LIFECYCLE + MATRIX + CALENDAR VIEW)   */}
        {/* =================================================================== */}
        {activeTab === 'resources' && (
          <div className="space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">Fleet &amp; Water Planner</h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  Set up club assets, maintain readiness, and view allocations across Matrix or Calendar views.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 bg-[#0E1E36] p-1 rounded-xl border border-yellow-400/40 text-xs">
                  <button
                    onClick={() => setPlannerViewMode('matrix')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-extrabold transition ${
                      plannerViewMode === 'matrix' ? 'bg-yellow-400 text-slate-950' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <TableIcon className="w-3.5 h-3.5" /> Matrix View
                  </button>
                  <button
                    onClick={() => setPlannerViewMode('calendar')}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-extrabold transition ${
                      plannerViewMode === 'calendar' ? 'bg-yellow-400 text-slate-950' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" /> Calendar View
                  </button>
                </div>

                <div className="flex items-center gap-1 bg-[#0E1E36] p-1 rounded-xl border border-slate-800 text-xs">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'active', label: 'Confirmed + Prov' },
                    { id: 'confirmed', label: 'Confirmed' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setMatrixFilter(opt.id)}
                      className={`px-2.5 py-1.5 rounded-lg font-bold transition ${
                        matrixFilter === opt.id ? 'bg-slate-700 text-yellow-300' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 3-STEP FLEET LIFECYCLE GUIDED STRIP */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setShowAddAssetBar(!showAddAssetBar)}
                className="bg-[#0E1E36] hover:bg-[#132746] border border-slate-800 hover:border-yellow-400/50 rounded-xl p-3.5 text-left flex items-center justify-between gap-3 transition"
              >
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-yellow-400 block">
                    Step 1 • Set Up Fleet &amp; Spaces
                  </span>
                  <span className="text-xs font-bold text-white mt-0.5 block">
                    {resources.length} Club Assets Registered {can.manageResources ? '(+ Add Asset)' : ''}
                  </span>
                </div>
                <Plus className="w-4 h-4 text-yellow-400 shrink-0" />
              </button>

              <div className="bg-[#0E1E36] border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 block">
                    Step 2 • Maintain Live Readiness
                  </span>
                  <span className="text-xs font-bold text-white mt-0.5 block">
                    {readyResourcesCount} Green • {unavailableResourcesCount} Amber/Red
                  </span>
                </div>
                <Wrench className="w-4 h-4 text-emerald-400 shrink-0" />
              </div>

              <button
                type="button"
                onClick={() => setPlannerViewMode(plannerViewMode === 'matrix' ? 'calendar' : 'matrix')}
                className="bg-[#0E1E36] hover:bg-[#132746] border border-slate-800 hover:border-sky-400/50 rounded-xl p-3.5 text-left flex items-center justify-between gap-3 transition"
              >
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-400 block">
                    Step 3 • See &amp; Allocate
                  </span>
                  <span className="text-xs font-bold text-white mt-0.5 block">
                    {Object.keys(clashMap).length > 0
                      ? `⚠ ${Math.ceil(Object.keys(clashMap).length / 2)} Overlap Clashes Flagged`
                      : 'No Boat Overlaps Detected'}
                  </span>
                </div>
                <Calendar className="w-4 h-4 text-sky-400 shrink-0" />
              </button>
            </div>

            {showAddAssetBar && can.manageResources && (
              <form onSubmit={handleAddResource} className="bg-[#0E1E36] border border-yellow-400/40 rounded-2xl p-4 flex flex-col sm:flex-row gap-2 items-center text-xs shadow-lg">
                <span className="font-bold text-yellow-400 whitespace-nowrap">+ Add Club Asset / Space:</span>
                <input required placeholder="e.g. Safety RIB 5, Training Room" value={newResName} onChange={(e) => setNewResName(e.target.value)} className="flex-1 w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white text-base sm:text-xs" />
                <select value={newResCategory} onChange={(e) => setNewResCategory(e.target.value)} className="w-full sm:w-auto bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white text-base sm:text-xs">
                  <option value="On-Water Fleet">On-Water Fleet</option>
                  <option value="Club Training Fleet">Club Training Fleet</option>
                  <option value="Ashore & Facilities">Ashore &amp; Facilities</option>
                </select>
                <input placeholder="Lead Role" value={newResOwner} onChange={(e) => setNewResOwner(e.target.value)} className="w-full sm:w-auto bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white text-base sm:text-xs" />
                <button type="submit" className="w-full sm:w-auto px-4 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold">
                  Save Asset
                </button>
              </form>
            )}

            {/* VIEW A: CALENDAR VIEW */}
            {plannerViewMode === 'calendar' && (
              <div className="space-y-4">
                <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button onClick={() => shiftCalendarMonth(-1)} className="p-2 rounded-lg bg-[#091426] border border-slate-700 text-slate-200 hover:border-yellow-400">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <h3 className="text-base font-extrabold text-white min-w-[170px] text-center">
                      {calendarMonthLabel}
                    </h3>
                    <button onClick={() => shiftCalendarMonth(1)} className="p-2 rounded-lg bg-[#091426] border border-slate-700 text-slate-200 hover:border-yellow-400">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="text-slate-400 font-semibold mr-1">Jump to:</span>
                    {[
                      { ym: '2027-02', label: 'Feb 27' },
                      { ym: '2027-04', label: 'Apr 27' },
                      { ym: '2027-05', label: 'May 27' },
                      { ym: '2027-06', label: 'Jun 27' },
                      { ym: '2027-08', label: 'Aug 27' },
                    ].map((m) => (
                      <button
                        key={m.ym}
                        onClick={() => { setCalendarMonth(m.ym); setSelectedCalendarDate(null); }}
                        className={`px-2.5 py-1 rounded-lg font-bold border ${
                          calendarMonth === m.ym ? 'bg-yellow-400 text-slate-950 border-yellow-300' : 'bg-[#091426] text-slate-300 border-slate-700'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-4 shadow-lg overflow-x-auto">
                  <div className="min-w-[680px]">
                    <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-extrabold uppercase text-slate-400 pb-2">
                      <div>Mon</div>
                      <div>Tue</div>
                      <div>Wed</div>
                      <div>Thu</div>
                      <div>Fri</div>
                      <div className="text-yellow-400">Sat</div>
                      <div className="text-yellow-400">Sun</div>
                    </div>

                    <div className="grid grid-cols-7 gap-1.5">
                      {calendarDays.map((cell, idx) => {
                        if (!cell) {
                          return <div key={`empty-${idx}`} className="min-h-[92px] rounded-xl bg-[#091426]/40 border border-slate-800/40" />;
                        }

                        const uniqueAssetIds = new Set();
                        cell.dayEvents.forEach((ev) => (ev.allocatedResourceIds || []).forEach((id) => uniqueAssetIds.add(id)));
                        const bookedCount = uniqueAssetIds.size;
                        const hasClash = cell.dayEvents.some((ev) => (clashMap[ev.id] || []).length > 0);
                        const isSelected = selectedCalendarDate === cell.iso;

                        return (
                          <button
                            type="button"
                            key={cell.iso}
                            onClick={() => setSelectedCalendarDate(cell.iso)}
                            className={`min-h-[92px] rounded-xl p-2 text-left border flex flex-col justify-between transition ${
                              isSelected
                                ? 'bg-[#13294B] border-yellow-400 ring-1 ring-yellow-400'
                                : cell.dayEvents.length > 0
                                ? 'bg-[#091426] border-slate-700 hover:border-yellow-400/60'
                                : 'bg-[#091426]/70 border-slate-800/80 hover:border-slate-700'
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <span className="text-xs font-extrabold text-slate-200">{cell.day}</span>
                              {bookedCount > 0 && (
                                <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded ${
                                  hasClash ? 'bg-rose-500/25 text-rose-300' : 'bg-sky-500/20 text-sky-300'
                                }`}>
                                  {bookedCount}/{resources.length}
                                </span>
                              )}
                            </div>

                            <div className="space-y-1 w-full mt-1">
                              {cell.dayEvents.slice(0, 2).map((ev) => (
                                <div
                                  key={ev.id}
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold truncate ${
                                    ev.status === 'Confirmed'
                                      ? 'bg-emerald-500 text-slate-950'
                                      : 'bg-amber-500/25 text-amber-200 border border-dashed border-amber-400/60'
                                  }`}
                                  title={ev.title}
                                >
                                  {ev.title}
                                </div>
                              ))}
                              {cell.dayEvents.length > 2 && (
                                <span className="text-[10px] text-yellow-400 font-bold block">
                                  +{cell.dayEvents.length - 2} more
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {selectedCalendarDate && (() => {
                  const dayCell = calendarDays.find((c) => c && c.iso === selectedCalendarDate);
                  const dayEvents = dayCell?.dayEvents || [];
                  const bookedIds = new Set();
                  dayEvents.forEach((ev) => (ev.allocatedResourceIds || []).forEach((id) => bookedIds.add(id)));
                  const freeAssets = resources.filter((r) => !bookedIds.has(r.id));

                  return (
                    <div className="bg-[#0E1E36] border border-yellow-400/40 rounded-2xl p-5 shadow-xl space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div>
                          <span className="text-xs font-bold uppercase text-yellow-400">Daily Fleet &amp; Water Breakdown</span>
                          <h3 className="text-base font-extrabold text-white">
                            {formatDisplayDateRange(selectedCalendarDate, selectedCalendarDate)}
                          </h3>
                        </div>
                        <button onClick={() => setSelectedCalendarDate(null)} className="text-slate-400 hover:text-white">
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-2">
                          <p className="font-extrabold text-sky-400 uppercase">Scheduled Events ({dayEvents.length})</p>
                          {dayEvents.length === 0 ? (
                            <p className="text-slate-400 italic">No open events or synced fixtures on this date.</p>
                          ) : (
                            dayEvents.map((ev) => (
                              <div key={ev.id} className="p-3 rounded-xl bg-[#091426] border border-slate-800 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-bold text-white">{ev.title}</span>
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${STATUS_BADGES[ev.status]}`}>
                                    {ev.status}
                                  </span>
                                </div>
                                <p className="text-slate-400">
                                  Boats Held:{' '}
                                  <strong className="text-slate-200">
                                    {resources.filter((r) => (ev.allocatedResourceIds || []).includes(r.id)).map((r) => r.name).join(', ') || 'None'}
                                  </strong>
                                </p>
                              </div>
                            ))
                          )}
                        </div>

                        <div className="space-y-2">
                          <p className="font-extrabold text-emerald-400 uppercase">Still Free on This Date ({freeAssets.length}/{resources.length})</p>
                          <div className="flex flex-wrap gap-1.5">
                            {freeAssets.map((r) => (
                              <span
                                key={r.id}
                                className={`px-2.5 py-1 rounded-full font-semibold border ${
                                  r.status === 'ready'
                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                    : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                                }`}
                              >
                                {r.name} {r.status !== 'ready' ? `(${r.status.toUpperCase()})` : ''}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* VIEW B: INTERACTIVE RESOURCE MATRIX */}
            {plannerViewMode === 'matrix' && (
              <>
                <div className="flex flex-wrap items-center gap-4 text-xs bg-[#0E1E36] border border-slate-800 rounded-xl px-4 py-2.5">
                  <span className="font-bold text-slate-300">Matrix Key:</span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
                    <span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Confirmed Allocation
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
                    <span className="w-3 h-3 rounded border border-dashed border-amber-400 bg-amber-500/20 inline-block" /> Provisional Hold
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-rose-300 font-semibold">
                    <span className="w-3 h-3 rounded bg-rose-500/40 border border-rose-500 inline-block" /> Restricted / Out of Service
                  </span>
                  {can.manageResources && <span className="text-slate-400">• Tap any cell to toggle asset allocation</span>}
                </div>

                <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl shadow-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#091426] border-b border-slate-800 text-slate-300">
                          <th className="py-3 px-4 font-extrabold uppercase tracking-wider min-w-[230px]">Club Asset &amp; Readiness</th>
                          {matrixEvents.map((ev) => (
                            <th key={ev.id} className="py-3 px-3 text-center border-l border-slate-800/80 min-w-[165px]">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border mb-1 ${STATUS_BADGES[ev.status] || STATUS_BADGES['Initial Review']}`}>
                                {ev.status === 'Confirmed' ? 'CONFIRMED' : 'PROVISIONAL'}
                              </span>
                              <div className="font-extrabold text-white text-xs leading-snug">{ev.title}</div>
                              <div className="text-[11px] text-yellow-400 font-semibold mt-0.5">
                                {ev.proposedDates} ({ev.sessionSlot || 'All Day'})
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/80">
                        {resources.map((res) => (
                          <tr key={res.id} className="hover:bg-slate-800/30">
                            <td className="py-2.5 px-4">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <span className="text-[10px] font-bold uppercase text-slate-400 block">{res.category}</span>
                                  <span className="font-bold text-slate-100 text-xs">{res.name}</span>
                                </div>
                                {can.manageResources && (
                                  <button onClick={() => handleDeleteResource(res.id)} className="text-slate-600 hover:text-rose-400 p-0.5">
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>

                              <div className="flex items-center gap-1 mt-1">
                                {[
                                  { id: 'ready', label: 'Green', active: 'bg-emerald-500 text-slate-950' },
                                  { id: 'restricted', label: 'Amber', active: 'bg-amber-400 text-slate-950' },
                                  { id: 'out-of-service', label: 'Red', active: 'bg-rose-500 text-white' },
                                ].map((st) => (
                                  <button
                                    key={st.id}
                                    disabled={!can.manageResources}
                                    onClick={() => handleSetResourceStatus(res.id, st.id)}
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold border transition disabled:cursor-not-allowed ${
                                      res.status === st.id ? `${st.active} border-transparent` : 'bg-[#091426] text-slate-400 border-slate-800 hover:text-white'
                                    }`}
                                  >
                                    {st.label}
                                  </button>
                                ))}
                              </div>

                              {editingNoteId === res.id && can.manageResources ? (
                                <div className="flex gap-1 mt-1.5">
                                  <input value={noteDraft} onChange={(e) => setNoteDraft(e.target.value)} className="flex-1 bg-[#091426] border border-slate-700 rounded px-2 py-1 text-base sm:text-[11px] text-white" />
                                  <button onClick={() => handleSaveResourceNote(res.id)} className="px-2 py-1 rounded bg-emerald-500 text-slate-950 font-bold text-[10px]">
                                    Save
                                  </button>
                                </div>
                              ) : (
                                <p
                                  onClick={() => {
                                    if (!can.manageResources) return;
                                    setEditingNoteId(res.id);
                                    setNoteDraft(res.note || '');
                                  }}
                                  className="text-[11px] text-slate-400 mt-1 cursor-pointer hover:text-slate-200 flex items-center gap-1"
                                >
                                  <Wrench className="w-3 h-3 text-slate-500 shrink-0" />
                                  <span className="truncate max-w-[200px]">{res.note}</span>
                                </p>
                              )}
                            </td>

                            {matrixEvents.map((ev) => {
                              const isAllocated = (ev.allocatedResourceIds || []).includes(res.id);
                              const isConfirmed = ev.status === 'Confirmed';

                              return (
                                <td
                                  key={ev.id}
                                  onClick={() => handleToggleAllocation(ev, res.id)}
                                  className={`py-2.5 px-3 text-center border-l border-slate-800/80 select-none ${can.manageResources ? 'cursor-pointer' : 'cursor-default'}`}
                                >
                                  {isAllocated ? (
                                    <div
                                      className={`py-2 px-2.5 rounded-xl font-bold text-[11px] transition ${
                                        res.status === 'out-of-service'
                                          ? 'bg-rose-500/25 text-rose-200 border border-rose-500'
                                          : isConfirmed
                                          ? 'bg-emerald-500 text-slate-950 shadow-sm'
                                          : 'bg-amber-500/20 text-amber-200 border border-dashed border-amber-400'
                                      }`}
                                    >
                                      {res.status === 'out-of-service' ? '⚠ OOS Clash' : isConfirmed ? '✓ Confirmed' : 'Provisional Hold'}
                                    </div>
                                  ) : (
                                    <div className="py-2 px-2.5 rounded-xl border border-slate-800/70 text-slate-600 hover:border-slate-600 hover:text-slate-300 text-[11px]">
                                      {can.manageResources ? 'Free (+ Assign)' : 'Free'}
                                    </div>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}

                        <tr className="bg-[#091426] font-extrabold text-xs">
                          <td className="py-3 px-4 text-yellow-400 uppercase">Total Fleet &amp; Facility Load</td>
                          {matrixEvents.map((ev) => {
                            const count = (ev.allocatedResourceIds || []).length;
                            const pct = resources.length === 0 ? 0 : Math.round((count / resources.length) * 100);
                            return (
                              <td key={ev.id} className="py-3 px-3 text-center border-l border-slate-800/80">
                                <span
                                  className={`px-2.5 py-1 rounded-full ${
                                    pct >= 75 ? 'bg-rose-500/20 text-rose-300' : pct >= 50 ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
                                  }`}
                                >
                                  {count}/{resources.length} Assets ({pct}%)
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* =================================================================== */}
        {/* EVENT P&L SIMULATOR                                                 */}
        {/* =================================================================== */}
        {activeTab === 'finance' && selectedEvent && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">Event Financial &amp; Break-Even Simulator</h2>
                <p className="text-xs sm:text-sm text-slate-400">Live P&amp;L modelling synced to Cloud Firestore.</p>
              </div>
              <select value={selectedEvent.id} onChange={(e) => setSelectedEventId(e.target.value)} className="bg-[#0E1E36] border border-slate-700 text-white text-base sm:text-sm rounded-xl px-3.5 py-2 font-semibold">
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>{ev.title}</option>
                ))}
              </select>
            </div>

            {(() => {
              const pnl = calcPnL(selectedEvent);
              const f = selectedEvent.financials || {};
              const updateFin = async (field, val) => {
                await updateDoc(doc(db, 'rsc_open_events', selectedEvent.id), { financials: { ...f, [field]: Number(val) || 0 } });
              };

              return (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <div className="lg:col-span-2 bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 space-y-4">
                    <h3 className="text-base font-bold text-yellow-400">Revenue &amp; Cost Assumptions ({selectedEvent.expectedBoats} Expected Boats)</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      {[
                        { label: 'Entry Fee per Boat (£)', key: 'entryFeePerBoat' },
                        { label: 'Net Bar & Galley Contribution (£)', key: 'barCateringNet' },
                        { label: 'Sponsorship / Class Grant (£)', key: 'sponsorIncome' },
                        { label: 'Safety Boats & Fuel Cost (£)', key: 'safetyFuelCost' },
                        { label: 'Race Management & Marks (£)', key: 'raceMgmtCost' },
                        { label: 'Admin, Trophies & Overheads (£)', key: 'adminOverheads' },
                      ].map((item) => (
                        <div key={item.key}>
                          <label className="block text-xs text-slate-400 mb-1">{item.label}</label>
                          <input type="number" value={f[item.key] || 0} onChange={(e) => updateFin(item.key, e.target.value)} className="w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold text-base sm:text-sm" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[#0E1E36] border border-yellow-400/30 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <h3 className="text-base font-bold text-white">Projected P&amp;L Summary</h3>
                      <div className="flex justify-between text-sm py-1.5 border-b border-slate-800">
                        <span className="text-slate-400">Entry Fee Revenue</span>
                        <span className="font-semibold text-white">£{pnl.entryRev.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm py-1.5 border-b border-slate-800">
                        <span className="text-slate-400">Total Gross Income</span>
                        <span className="font-semibold text-sky-300">£{pnl.totalIncome.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm py-1.5 border-b border-slate-800">
                        <span className="text-slate-400">Direct Event Costs</span>
                        <span className="font-semibold text-rose-300">-£{pnl.totalCost.toLocaleString()}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-[#091426] border border-slate-800">
                        <span className="text-xs text-slate-400 block">Projected Net Club Surplus</span>
                        <span className={`text-2xl font-extrabold ${pnl.netSurplus >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                          £{pnl.netSurplus.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-yellow-400/10 border border-yellow-400/30">
                      <span className="text-xs text-yellow-200 block">Break-Even Boat Count</span>
                      <span className="text-xl font-extrabold text-yellow-400">{pnl.breakEvenBoats} Boats Required</span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* =================================================================== */}
        {/* NEW EVENT BID FORM + PUBLIC INTAKE LINK SHARER                      */}
        {/* =================================================================== */}
        {activeTab === 'request' && (
          <div className="max-w-3xl mx-auto bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-yellow-400">Redirected SCM / Website Intake</span>
                <h2 className="text-xl font-bold text-white mt-0.5">RSC — New Open Event Bid Form</h2>
              </div>

              <button
                type="button"
                onClick={() => copyTextHelper(`${window.location.origin}${window.location.pathname}?bid=new`, 'public-bid-url')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#091426] hover:bg-slate-800 border border-yellow-400/40 text-yellow-300 text-xs font-extrabold shrink-0"
              >
                {copiedKey === 'public-bid-url' ? <><Check className="w-3.5 h-3.5 text-emerald-400" /> Public Form Link Copied!</> : <><Globe className="w-3.5 h-3.5" /> Copy Zero-PIN Public Bid Link</>}
              </button>
            </div>

            {requestSubmitted ? (
              <div className="p-6 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <p className="text-base font-bold text-white">Event Bid Logged in Firestore!</p>
                <p className="text-xs text-slate-300">Routing to Event Pipeline...</p>
              </div>
            ) : (
              <form onSubmit={handleCreateEventRequest} className="space-y-4 text-sm">
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">1. Organiser &amp; Class Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Name of Organiser *</label>
                      <input required placeholder="Full name" value={requestForm.organiserName} onChange={(e) => setRequestForm({ ...requestForm, organiserName: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2 text-white text-base sm:text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Email / Phone *</label>
                      <input required placeholder="email@class.org / 07700..." value={requestForm.contactEmail} onChange={(e) => setRequestForm({ ...requestForm, contactEmail: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2 text-white text-base sm:text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Class Represented *</label>
                      <input required placeholder="e.g. Solo, RS Aero, Fireball" value={requestForm.classAssoc} onChange={(e) => setRequestForm({ ...requestForm, classAssoc: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2 text-white text-base sm:text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Position within Class *</label>
                      <input required placeholder="e.g. Fixtures Secretary" value={requestForm.organiserPosition} onChange={(e) => setRequestForm({ ...requestForm, organiserPosition: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2 text-white text-base sm:text-sm" />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-yellow-400">2. Event Dates, Fleet Size &amp; Rutland Member Support</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Event Name *</label>
                      <input required placeholder="e.g. UK National Championships 2027" value={requestForm.title} onChange={(e) => setRequestForm({ ...requestForm, title: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2 text-white text-base sm:text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Start Date (Plots on Calendar) *</label>
                      <input type="date" required value={requestForm.startDate} onChange={(e) => setRequestForm({ ...requestForm, startDate: e.target.value, endDate: requestForm.endDate || e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2 text-white text-base sm:text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">End Date *</label>
                      <input type="date" required value={requestForm.endDate} onChange={(e) => setRequestForm({ ...requestForm, endDate: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2 text-white text-base sm:text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Session Window</label>
                      <select value={requestForm.sessionSlot} onChange={(e) => setRequestForm({ ...requestForm, sessionSlot: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2 text-white text-base sm:text-sm">
                        <option value="All Day">All Day / Full Weekend</option>
                        <option value="AM">Morning Session (AM)</option>
                        <option value="PM">Afternoon Session (PM)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Estimated Boats *</label>
                      <input type="number" required value={requestForm.expectedBoats} onChange={(e) => setRequestForm({ ...requestForm, expectedBoats: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2 text-white text-base sm:text-sm" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-yellow-300 mb-1">Rutland Member Sponsor (Coordinator) *</label>
                      <input required placeholder="Name of Rutland SC member sponsor" value={requestForm.memberCoordinator} onChange={(e) => setRequestForm({ ...requestForm, memberCoordinator: e.target.value })} className="w-full bg-[#091426] border border-yellow-400/50 rounded-xl px-3.5 py-2 text-white text-base sm:text-sm" />
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-yellow-400">Initial Club Boats &amp; Facilities Requested</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {resources.map((res) => {
                      const selected = (requestForm.requestedResourceIds || []).includes(res.id);
                      return (
                        <button
                          type="button"
                          key={res.id}
                          onClick={() => toggleRequestedResource(res.id)}
                          className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                            selected ? 'bg-yellow-400 text-slate-950 border-yellow-300' : 'bg-[#091426] text-slate-300 border-slate-700 hover:border-slate-500'
                          }`}
                        >
                          {selected ? '✓ ' : '+ '}{res.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#091426] border border-slate-700/80 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                    <ShieldCheck className="w-4 h-4" />
                    <span>UK GDPR &amp; Rutland Sailing Club Data Privacy Notice</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Personal contact details are processed solely for evaluating Open Event applications and are redacted once the event concludes.
                  </p>
                  <label className="flex items-start gap-2 pt-1 cursor-pointer">
                    <input type="checkbox" required checked={requestForm.gdprAccepted} onChange={(e) => setRequestForm({ ...requestForm, gdprAccepted: e.target.checked })} className="mt-0.5 rounded border-slate-600 text-yellow-400" />
                    <span className="text-xs font-semibold text-slate-200">
                      I confirm the Class Organiser has consented to sharing their contact details with the RSC Open Team and Sailing Committee. *
                    </span>
                  </label>
                </div>

                <button type="submit" className="w-full py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold text-sm shadow-lg flex items-center justify-center gap-2">
                  <Send className="w-4 h-4" />
                  Submit Open Event Bid
                </button>
              </form>
            )}
          </div>
        )}

        {/* =================================================================== */}
        {/* OFFICE & ADMIN HUB (SCM SYNC + POOL + ROLE PINS + GDPR RETENTION)   */}
        {/* =================================================================== */}
        {activeTab === 'admin' && (
          <div className="space-y-5">
            <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-yellow-400">Back-Office &amp; Club Administration</span>
                <h2 className="text-xl font-bold text-white mt-0.5">Office &amp; Admin Hub</h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Manage Sail Club Manager CSV syncs, recurring fixture templates, the DW Coxswain/RO Pool, Role PINs, and UK GDPR retention.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 bg-[#091426] p-1.5 rounded-xl border border-slate-800 text-xs">
                {[
                  { id: 'scm', label: 'SCM Sync & Templates', icon: ArrowLeftRight },
                  { id: 'pool', label: `Coxswain & RO Pool (${volunteers.length})`, icon: LifeBuoy },
                  { id: 'pins', label: 'Role PINs & Access', icon: KeyRound },
                  { id: 'gdpr', label: 'UK GDPR Retention', icon: UserX },
                ].map((sub) => {
                  const SubIcon = sub.icon;
                  return (
                    <button
                      key={sub.id}
                      onClick={() => setAdminSubTab(sub.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition ${
                        adminSubTab === sub.id ? 'bg-yellow-400 text-slate-950' : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      <SubIcon className="w-3.5 h-3.5" />
                      {sub.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {adminSubTab === 'scm' && (
              <div className="space-y-5">
                <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="px-3 py-1.5 rounded-xl bg-[#091426] border border-slate-700 text-xs text-slate-300">
                    <strong>Last SCM Sync:</strong>{' '}
                    {lastScmSync?.lastSyncAt ? (
                      <span className="text-emerald-400 font-semibold">{lastScmSync.lastSyncAt} ({lastScmSync.lastSyncSummary})</span>
                    ) : (
                      <span className="text-amber-300">Not run yet</span>
                    )}
                  </div>

                  <button
                    onClick={handleExportConfirmedToScmCsv}
                    disabled={confirmedEventsCount === 0}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs shadow"
                  >
                    <Download className="w-4 h-4" />
                    Export Ratified Events to SCM CSV ({confirmedEventsCount})
                  </button>
                </div>

                {scmSyncSuccess && (
                  <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{scmSyncSuccess}</span>
                  </div>
                )}

                <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => { setScmSyncMode('fixtures'); setScmPreview(null); }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                          scmSyncMode === 'fixtures' ? 'bg-yellow-400 text-slate-950' : 'bg-[#091426] text-slate-300 border border-slate-700'
                        }`}
                      >
                        1. SCM Fixture List CSV
                      </button>
                      <button
                        onClick={() => { setScmSyncMode('duties'); setScmPreview(null); }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                          scmSyncMode === 'duties' ? 'bg-yellow-400 text-slate-950' : 'bg-[#091426] text-slate-300 border border-slate-700'
                        }`}
                      >
                        2. SCM Upcoming Duty Roster CSV
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const sample = scmSyncMode === 'fixtures' ? SAMPLE_SCM_FIXTURES_CSV : SAMPLE_SCM_DUTIES_CSV;
                        setScmCsvText(sample);
                        buildScmDiffPreview(sample, scmSyncMode);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-sky-300 border border-slate-700 text-xs font-bold"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      Load Sample SCM {scmSyncMode === 'fixtures' ? 'Fixtures' : 'Duties'} CSV
                    </button>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                    <label className="border-2 border-dashed border-slate-700 hover:border-yellow-400/70 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer bg-[#091426]/60 transition">
                      <UploadCloud className="w-9 h-9 text-yellow-400 mb-2" />
                      <span className="text-sm font-bold text-white">Drop SCM CSV File or Browse</span>
                      <span className="text-xs text-slate-400 mt-1">Lean Officials-Only Scope</span>
                      <input type="file" accept=".csv,text/csv" onChange={handleFileUpload} className="hidden" />
                    </label>

                    <div className="lg:col-span-2 flex flex-col justify-between space-y-2">
                      <textarea rows={5} placeholder="Or paste raw CSV text directly from SCM..." value={scmCsvText} onChange={(e) => setScmCsvText(e.target.value)} className="w-full flex-1 bg-[#091426] border border-slate-700 rounded-xl p-3 text-base sm:text-xs font-mono text-slate-200" />
                      <div className="flex justify-end">
                        <button
                          type="button"
                          disabled={!scmCsvText.trim()}
                          onClick={() => buildScmDiffPreview(scmCsvText, scmSyncMode)}
                          className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs flex items-center gap-1.5"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Parse &amp; Preview Diff
                        </button>
                      </div>
                    </div>
                  </div>

                  {scmPreview && (
                    <div className="p-4 rounded-2xl bg-[#091426] border border-yellow-400/40 space-y-4">
                      {scmPreview.error ? (
                        <p className="text-xs text-rose-300 font-bold">{scmPreview.error}</p>
                      ) : (
                        <>
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-extrabold text-yellow-400 uppercase">Sync Diff Preview:</span>
                              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">+ {scmPreview.newCount} New</span>
                              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">~ {scmPreview.updateCount} Updated</span>
                              <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 font-bold">= {scmPreview.unchangedCount} Unchanged</span>
                            </div>

                            <div className="flex items-center gap-2">
                              <button onClick={() => setScmPreview(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold">Discard</button>
                              <button
                                disabled={!can.manageAdminHub}
                                onClick={handleCommitScmSync}
                                className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                Confirm &amp; Commit Sync
                              </button>
                            </div>
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="border-b border-slate-800 text-slate-400 uppercase text-[11px]">
                                  <th className="py-2 px-3">Action</th>
                                  <th className="py-2 px-3">Date / Session</th>
                                  <th className="py-2 px-3">Event / Fixture</th>
                                  <th className="py-2 px-3">{scmPreview.mode === 'fixtures' ? 'Auto Resource Template' : 'Duty Role & Official'}</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-800/70">
                                {scmPreview.items.map((row, idx) => (
                                  <tr key={idx}>
                                    <td className="py-2 px-3">
                                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${row.action === 'new' ? 'bg-emerald-500/20 text-emerald-300' : row.action === 'update' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-400'}`}>
                                        {row.action}
                                      </span>
                                    </td>
                                    <td className="py-2 px-3 text-slate-300">{scmPreview.mode === 'fixtures' ? row.proposedDates : row.date} ({row.sessionSlot || row.session})</td>
                                    <td className="py-2 px-3 font-bold text-white">{scmPreview.mode === 'fixtures' ? row.title : row.eventName}</td>
                                    <td className="py-2 px-3 text-sky-300">{scmPreview.mode === 'fixtures' ? row.templateMatched : `${row.dutyRole}: ${row.volunteerName}`}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                  <div>
                    <h3 className="text-base font-bold text-yellow-400">Default Resource Templates for Recurring SCM Fixtures</h3>
                    <p className="text-xs text-slate-400">Matching keywords automatically reserve default boats and facilities on CSV sync.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {scmTemplates.map((tpl) => (
                      <div key={tpl.id} className="p-3.5 rounded-xl bg-[#091426] border border-slate-800 flex flex-col justify-between space-y-2 text-xs">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded bg-yellow-400/15 text-yellow-300 font-bold">Keyword: &ldquo;{tpl.keyword}&rdquo;</span>
                            {can.manageAdminHub && (
                              <button onClick={() => handleRemoveScmTemplate(tpl.id)} className="text-slate-500 hover:text-rose-400">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                          <p className="font-bold text-white mt-1.5">{tpl.label}</p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {(tpl.resourceIds || []).map((rid) => {
                              const rObj = resources.find((r) => r.id === rid);
                              return <span key={rid} className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px]">{rObj ? rObj.name : rid}</span>;
                            })}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {can.manageAdminHub && (
                    <form onSubmit={handleAddScmTemplate} className="pt-3 border-t border-slate-800 space-y-3 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input required placeholder="Match Keyword (e.g. Junior Week)" value={newTplKeyword} onChange={(e) => setNewTplKeyword(e.target.value)} className="bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white text-base sm:text-xs" />
                        <input required placeholder="Template Name" value={newTplLabel} onChange={(e) => setNewTplLabel(e.target.value)} className="bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white text-base sm:text-xs" />
                        <button type="submit" className="bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold rounded-lg px-4 py-2">+ Save Template Rule</button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {resources.map((res) => {
                          const active = newTplResources.includes(res.id);
                          return (
                            <button
                              type="button"
                              key={res.id}
                              onClick={() => setNewTplResources(active ? newTplResources.filter((id) => id !== res.id) : [...newTplResources, res.id])}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${active ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-[#091426] text-slate-400 border-slate-700'}`}
                            >
                              {active ? '✓ ' : '+ '}{res.name}
                            </button>
                          );
                        })}
                      </div>
                    </form>
                  )}
                </div>
              </div>
            )}

            {adminSubTab === 'pool' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-white">DW Coxswain &amp; Race Officer Pool</h3>
                    <p className="text-xs text-slate-400">UK GDPR Minimised Roster: Role, RYA qualification, availability &amp; phone only.</p>
                  </div>
                  {can.managePool && (
                    <button onClick={() => setShowAddVol(!showAddVol)} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-xs shadow">
                      <Plus className="w-4 h-4" />
                      {showAddVol ? 'Cancel' : 'Add Volunteer'}
                    </button>
                  )}
                </div>

                {showAddVol && can.managePool && (
                  <form onSubmit={handleSaveNewVolunteer} className="bg-[#0E1E36] border border-yellow-400/40 rounded-2xl p-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                      <input required placeholder="Full Name" value={volForm.name} onChange={(e) => setVolForm({ ...volForm, name: e.target.value })} className="bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white text-base sm:text-sm" />
                      <select value={volForm.role} onChange={(e) => setVolForm({ ...volForm, role: e.target.value })} className="bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white text-base sm:text-sm">
                        <option value="DW Coxswain">DW Coxswain</option>
                        <option value="Race Officer">Race Officer</option>
                        <option value="Both (RO & DW Coxswain)">Both (RO &amp; DW Coxswain)</option>
                      </select>
                      <input placeholder="Qualification" value={volForm.qualification} onChange={(e) => setVolForm({ ...volForm, qualification: e.target.value })} className="bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white text-base sm:text-sm" />
                      <input placeholder="Availability Notes" value={volForm.availability} onChange={(e) => setVolForm({ ...volForm, availability: e.target.value })} className="bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white text-base sm:text-sm" />
                      <input placeholder="Mobile Number" value={volForm.phone} onChange={(e) => setVolForm({ ...volForm, phone: e.target.value })} className="bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white text-base sm:text-sm" />
                      <button type="submit" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg px-4 py-2">Save Volunteer</button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {volunteers.map((vol) => {
                    const isEditing = editingVolId === vol.id;
                    return (
                      <div key={vol.id} className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-4 shadow space-y-3">
                        {isEditing ? (
                          <div className="space-y-2.5 text-sm">
                            <input value={volForm.name} onChange={(e) => setVolForm({ ...volForm, name: e.target.value })} className="w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-1.5 text-white font-bold text-base sm:text-sm" />
                            <div className="grid grid-cols-2 gap-2">
                              <select value={volForm.role} onChange={(e) => setVolForm({ ...volForm, role: e.target.value })} className="bg-[#091426] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-base sm:text-xs">
                                <option value="DW Coxswain">DW Coxswain</option>
                                <option value="Race Officer">Race Officer</option>
                                <option value="Both (RO & DW Coxswain)">Both (RO &amp; DW Coxswain)</option>
                              </select>
                              <input value={volForm.phone} onChange={(e) => setVolForm({ ...volForm, phone: e.target.value })} placeholder="Phone" className="bg-[#091426] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-base sm:text-xs" />
                            </div>
                            <input value={volForm.qualification} onChange={(e) => setVolForm({ ...volForm, qualification: e.target.value })} placeholder="Qualifications" className="w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-1.5 text-white text-base sm:text-xs" />
                            <input value={volForm.availability} onChange={(e) => setVolForm({ ...volForm, availability: e.target.value })} placeholder="Availability" className="w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-1.5 text-white text-base sm:text-xs" />
                            <div className="flex justify-end gap-2 pt-1">
                              <button onClick={() => setEditingVolId(null)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold">Cancel</button>
                              <button onClick={() => handleUpdateVolunteer(vol.id)} className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold flex items-center gap-1">
                                <Save className="w-3.5 h-3.5" /> Save Changes
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30 mb-1">{vol.role}</span>
                                <h3 className="text-base font-bold text-white">{vol.name}</h3>
                                <p className="text-xs text-slate-300 mt-0.5">{vol.qualification}</p>
                              </div>
                              {can.managePool && (
                                <div className="flex items-center gap-1.5">
                                  <button onClick={() => startEditVolunteer(vol)} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-yellow-400"><Edit3 className="w-4 h-4" /></button>
                                  <button onClick={() => handleDeleteVolunteer(vol.id)} className="p-2 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white"><Trash2 className="w-4 h-4" /></button>
                                </div>
                              )}
                            </div>
                            <div className="text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
                              <span>{vol.availability}</span>
                              {vol.phone && <span className="text-slate-300 font-medium">{vol.phone}</span>}
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {adminSubTab === 'pins' && (
              <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <div>
                  <h3 className="text-base font-bold text-yellow-400">Role-Assigned Access PINs (Annual Post-AGM Control)</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Members cannot choose their own role on login — their PIN determines which buttons are unlocked.{' '}
                    {can.manageAdminHub ? 'As Club Office Admin, you can update any PIN below.' : 'Sign in with the Club Office PIN to edit PINs.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {rolePins.map((rp) => (
                    <div key={rp.roleId} className="p-3.5 rounded-xl bg-[#091426] border border-slate-800 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-bold text-white">{rp.label}</p>
                        <p className="text-slate-400 mt-0.5">{rp.badge}</p>
                      </div>
                      {can.manageAdminHub ? (
                        <input
                          defaultValue={rp.pin}
                          onBlur={(e) => handleUpdateRolePin(rp.roleId, e.target.value)}
                          className="w-32 bg-[#0E1E36] border border-slate-700 rounded-lg px-2.5 py-1.5 text-yellow-300 font-mono font-bold text-right uppercase text-base sm:text-xs"
                          title="Edit PIN and click outside to save"
                        />
                      ) : (
                        <span className="px-2.5 py-1 rounded bg-slate-800 text-slate-400 font-mono">••••••</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SUB-TAB D: UK GDPR RETENTION CLEANUP (MOVED OUT OF ACTIVE PIPELINE CARDS) */}
            {adminSubTab === 'gdpr' && (
              <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
                <div>
                  <h3 className="text-base font-bold text-yellow-400">UK GDPR Organiser Contact Retention Purge</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Redact external Class Organiser names and emails once an event has concluded or been declined.
                  </p>
                </div>

                <div className="space-y-2">
                  {events.map((ev) => (
                    <div key={ev.id} className="p-3.5 rounded-xl bg-[#091426] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-bold text-white block">{ev.title} ({ev.proposedDates})</span>
                        <span className="text-slate-400">
                          Organiser: <strong className="text-slate-200">{ev.organiserName || 'None'}</strong> • {ev.contactEmail || 'No email stored'}
                        </span>
                      </div>
                      {ev.gdprPurged ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">
                          Redacted ✓
                        </span>
                      ) : (
                        <button
                          disabled={!can.gdprPurge}
                          onClick={() => handleGdprPurgeContact(ev.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-amber-500/20 text-amber-300 border border-slate-700 font-bold disabled:opacity-40"
                        >
                          <UserX className="w-3.5 h-3.5" /> Purge Organiser Details
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* ===================================================================== */}
      {/* BROADCAST & MICROSITE STUDIO MODAL (FOR CONFIRMED EVENTS)             */}
      {/* ===================================================================== */}
      {broadcastEvent && (() => {
        const publicUrl = `${window.location.origin}${window.location.pathname}?event=${encodeURIComponent(broadcastEvent.id)}`;
        const fd = broadcastEvent.formDetails || {};
        const pressCopy = `FOR IMMEDIATE RELEASE — RUTLAND SAILING CLUB CONFIRMS ${broadcastEvent.title.toUpperCase()}\n\nRutland Sailing Club is delighted to confirm that ${broadcastEvent.title} (${broadcastEvent.classAssoc}) will take place on Rutland Water on ${broadcastEvent.proposedDates}.\n\nWelcoming an estimated ${broadcastEvent.expectedBoats} boats, competitors will enjoy championship racing across Rutland Water's main basin, supported by full RSC safety RIB cover and shore facilities.\n\nDining & Social: ${fd.eveningDining || 'Clubhouse galley & bar open'}.\nCamping & Stays: ${fd.accommodationInterest || 'Pre-booked pitches available via Club Office'}.\n\nFull visitor guide and updates are live now at:\n${publicUrl}`;
        const whatsappCopy = `⛵ DATES CONFIRMED: ${broadcastEvent.title} at Rutland Sailing Club!\n📅 ${broadcastEvent.proposedDates} | 📍 Edith Weston, Rutland Water\n\n✅ Est. ${broadcastEvent.expectedBoats} boats (${fd.raceFormat || 'Fleet'} format)\n🍽️ ${fd.eveningDining || 'Clubhouse Galley & Bar open'}\n👉 Official Event Microsite:\n${publicUrl}`;
        const embedSnippet = `<iframe src="${publicUrl}" width="100%" height="560" frameborder="0" title="${broadcastEvent.title} - Rutland Sailing Club"></iframe>`;

        return (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div className="max-w-2xl w-full bg-[#0E1E36] border border-yellow-400/40 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4">
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-yellow-400">
                    Auto-Published Event Microsite &amp; Broadcast Studio
                  </span>
                  <h3 className="text-lg font-extrabold text-white mt-0.5">{broadcastEvent.title}</h3>
                </div>
                <button onClick={() => setBroadcastEventId(null)} className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Publish Toggle & Direct Sailor Link */}
              <div className="p-3.5 rounded-xl bg-[#091426] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold text-white block">Public Sailor Microsite</span>
                  <span className={`text-[11px] font-semibold ${broadcastEvent.micrositePublished !== false ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {broadcastEvent.micrositePublished !== false ? '● Live & Public (Zero-PIN Visitor View)' : '○ Hidden (Draft Mode)'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleMicrositePublish(broadcastEvent)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border ${
                      broadcastEvent.micrositePublished !== false
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    {broadcastEvent.micrositePublished !== false ? 'Published (Click to Hide)' : 'Publish Live'}
                  </button>
                  <a
                    href={publicUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold text-xs inline-flex items-center gap-1"
                  >
                    Preview <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Channel Tabs */}
              <div className="flex flex-wrap gap-1.5 text-xs">
                {[
                  { id: 'press', label: 'Press Release' },
                  { id: 'whatsapp', label: 'Class WhatsApp Post' },
                  { id: 'embed', label: 'Class Website Embed' },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setBroadcastTab(t.id)}
                    className={`px-3 py-1.5 rounded-lg font-extrabold ${
                      broadcastTab === t.id ? 'bg-yellow-400 text-slate-950' : 'bg-[#091426] text-slate-300 border border-slate-700'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <textarea
                readOnly
                rows={7}
                value={broadcastTab === 'press' ? pressCopy : broadcastTab === 'whatsapp' ? whatsappCopy : embedSnippet}
                className="w-full bg-[#091426] border border-slate-700 rounded-xl p-3 text-xs text-slate-200 font-mono leading-relaxed"
              />

              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => copyTextHelper(publicUrl, 'studio-link')}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5"
                >
                  {copiedKey === 'studio-link' ? <><Check className="w-3.5 h-3.5 text-emerald-400" /> URL Copied!</> : <><Copy className="w-3.5 h-3.5 text-yellow-400" /> Copy Microsite URL</>}
                </button>
                <button
                  type="button"
                  onClick={() => copyTextHelper(broadcastTab === 'press' ? pressCopy : broadcastTab === 'whatsapp' ? whatsappCopy : embedSnippet, 'studio-copy')}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow"
                >
                  {copiedKey === 'studio-copy' ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Ready-to-Send Text</>}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
