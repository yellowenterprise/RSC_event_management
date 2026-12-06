/**
 * ============================================================================
 * APP:     rsc_event_management (App 1 — Governance, Pipeline, Matrix, SCM Sync & Role Permissions)
 * VERSION: v1.6.0 (Batch 3 — Tier 1 Role-Scoped Button Permissions & UTF-8 CSV Fix)
 * UPDATED: 6 December 2026
 * DB:      rsc-events-database (Collections: rsc_open_events, rsc_resources, rsc_volunteer_pool, rsc_duty_rosters, rsc_system_lists)
 * ============================================================================
 */
const APP_VERSION = 'v1.6.0 • Batch 3';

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
} from 'lucide-react';

// Shared Committee Access PIN
const CLUB_ACCESS_PIN = 'RSC2027';

// Tier 1 Role Profiles
const TIER1_ROLES = [
  { id: 'admin', label: 'Admin / Club Office (Kirsty)', badge: 'Full Control + SCM Sync' },
  { id: 'open-team', label: 'Open Events Subcommittee', badge: 'Stage 1 & Stage 3 Sign-Off' },
  { id: 'race-org', label: 'Race Organisation Lead', badge: 'Stage 2 Race Org Sign-Off' },
  { id: 'coxswains', label: 'Coxswain Leader / Bosun', badge: 'Stage 2 Coxswains + Fleet Status' },
  { id: 'facilities', label: 'Facilities & Galley Lead', badge: 'Stage 2 Facilities + Site Status' },
  { id: 'committee', label: 'Full Sailing Committee', badge: 'Final Calendar Ratification' },
  { id: 'observer', label: 'Observer / Read-Only', badge: 'View Only' },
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
      <path
        d="M16 14 Q52 4 112 36 Q68 56 21 76 Z"
        fill="#FACC15"
        stroke="#1E293B"
        strokeWidth="2"
      />
      <path
        d="M42 46 C38 34, 44 20, 56 20 C68 20, 74 34, 70 46"
        fill="none"
        stroke="#15803D"
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path d="M55 25 L55 43 L45 43 Z" fill="#15803D" />
      <path d="M57 27 L64 43 L57 43 Z" fill="#166534" />
      <text
        x="56"
        y="57"
        textAnchor="middle"
        fill="#0F172A"
        fontSize="11"
        fontWeight="900"
        fontFamily="serif"
        letterSpacing="1"
      >
        RSC
      </text>
    </svg>
  );
}

// --- DEFAULT CLUB RESOURCES ---
const DEFAULT_CLUB_RESOURCES = [
  {
    id: 'res-cb-1',
    name: 'Committee Boat 1 (Rutland Start)',
    category: 'On-Water Fleet',
    status: 'ready',
    note: 'Fuelled & VHF checked.',
    ownerRole: 'Head Coxswain',
  },
  {
    id: 'res-ml-1',
    name: 'Mark Layer 1',
    category: 'On-Water Fleet',
    status: 'ready',
    note: 'Inflatable & ground tackle loaded.',
    ownerRole: 'Head Coxswain',
  },
  {
    id: 'res-rib-1',
    name: 'Safety RIB 1',
    category: 'On-Water Fleet',
    status: 'ready',
    note: 'Ready for duty.',
    ownerRole: 'Head Coxswain',
  },
  {
    id: 'res-rib-2',
    name: 'Safety RIB 2',
    category: 'On-Water Fleet',
    status: 'ready',
    note: 'Ready for duty.',
    ownerRole: 'Head Coxswain',
  },
  {
    id: 'res-rib-3',
    name: 'Safety RIB 3',
    category: 'On-Water Fleet',
    status: 'restricted',
    note: 'Trim gauge intermittent — fine for inner harbour / inshore cover.',
    ownerRole: 'Head Coxswain',
  },
  {
    id: 'res-rib-4',
    name: 'Safety RIB 4',
    category: 'On-Water Fleet',
    status: 'ready',
    note: 'Ready for duty.',
    ownerRole: 'Head Coxswain',
  },
  {
    id: 'res-racebox',
    name: 'Main Race Box / Crow’s Nest',
    category: 'Ashore & Facilities',
    status: 'ready',
    note: 'Hooter, flags & base VHF operational.',
    ownerRole: 'Race Officials (RJ)',
  },
  {
    id: 'res-galley',
    name: 'Clubhouse Main Hall & Galley',
    category: 'Ashore & Facilities',
    status: 'ready',
    note: 'Available for briefings & prize-giving.',
    ownerRole: 'Galley Lead',
  },
  {
    id: 'res-slipway',
    name: 'Main Slipways & Beach Matting',
    category: 'Ashore & Facilities',
    status: 'ready',
    note: 'Clear access; Check-Clean-Dry station active.',
    ownerRole: 'Beachmaster',
  },
];

// --- DEFAULT RESOURCE TEMPLATES FOR RECURRING SCM FIXTURES ---
const DEFAULT_SCM_TEMPLATES = [
  {
    id: 'scm-tpl-racing',
    keyword: 'Club Racing',
    label: 'Standard Club Racing',
    resourceIds: ['res-cb-1', 'res-rib-1', 'res-rib-2', 'res-racebox'],
  },
  {
    id: 'scm-tpl-training',
    keyword: 'Training',
    label: 'RYA / Junior Training Session',
    resourceIds: ['res-rib-3', 'res-rib-4', 'res-slipway'],
  },
  {
    id: 'scm-tpl-cruiser',
    keyword: 'Cruiser',
    label: 'Cruiser Series / Lift-In',
    resourceIds: ['res-rib-1', 'res-racebox'],
  },
];

// --- SAMPLE SCM CSVs FOR INSTANT TESTING ---
const SAMPLE_SCM_FIXTURES_CSV = `Event Name,Dates,Session,Class,Expected Boats,Race Officer,Safety Lead
Sunday Club Racing — Spring Series R1,04 Apr 2027,AM,Club Handicap,45,David Thorne,Mark Henderson
RYA Adult Level 2 Training Course,04 Apr 2027,All Day,Club Training,16,Training Lead,Pauline Mercer
Wednesday Evening Pursuit Series,07 Apr 2027,PM,All Classes,35,Claire Vance,Mark Henderson`;

const SAMPLE_SCM_DUTIES_CSV = `Date,Session,Event Name,Duty Role,Volunteer Name,Email
04 Apr 2027,AM,Sunday Club Racing — Spring Series R1,Race Officer,David Thorne,d.thorne@example.org
04 Apr 2027,AM,Sunday Club Racing — Spring Series R1,Lead Coxswain,Mark Henderson,m.henderson@example.org
04 Apr 2027,All Day,RYA Adult Level 2 Training Course,Senior Instructor,Pauline Mercer,p.mercer@example.org`;

// --- SIMPLE CSV PARSER ---
function parseCsvRows(rawText) {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const splitLine = (line) => {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === ',' && !inQuotes) {
        out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const headers = splitLine(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(1).map((line) => {
    const vals = splitLine(line);
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = vals[idx] || '';
    });
    return obj;
  });
}

// --- INITIAL SEED DATA ---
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
    sessionSlot: 'All Day',
    expectedBoats: 185,
    status: 'Sailing Committee Review',
    calendarState: 'Provisional dates reserved in event calendar',
    gdprPurged: false,
    allocatedResourceIds: [
      'res-cb-1',
      'res-ml-1',
      'res-rib-1',
      'res-rib-2',
      'res-rib-3',
      'res-rib-4',
      'res-galley',
      'res-slipway',
    ],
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
    reviews: {
      initialOpenTeam: 'approved',
      raceOrganisation: 'approved',
      facilities: 'approved',
      coxswains: 'approved',
      openTeamFinal: 'approved',
      sailingCommittee: 'pending',
    },
    financials: {
      entryFeePerBoat: 165,
      barCateringNet: 4200,
      sponsorIncome: 1500,
      safetyFuelCost: 1450,
      raceMgmtCost: 1100,
      adminOverheads: 950,
      targetSurplus: 12000,
    },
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
    sessionSlot: 'All Day',
    expectedBoats: 95,
    status: 'Provisional - Functional Review',
    calendarState: 'Provisional dates reserved in event calendar',
    gdprPurged: false,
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
    reviews: {
      initialOpenTeam: 'approved',
      raceOrganisation: 'approved',
      facilities: 'pending',
      coxswains: 'pending',
      openTeamFinal: 'pending',
      sailingCommittee: 'pending',
    },
    financials: {
      entryFeePerBoat: 75,
      barCateringNet: 1650,
      sponsorIncome: 0,
      safetyFuelCost: 520,
      raceMgmtCost: 380,
      adminOverheads: 350,
      targetSurplus: 4500,
    },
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
    sessionSlot: 'All Day',
    expectedBoats: 48,
    status: 'Initial Review',
    calendarState: 'Unreserved (Awaiting Open Team Qualification)',
    gdprPurged: false,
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
    reviews: {
      initialOpenTeam: 'pending',
      raceOrganisation: 'pending',
      facilities: 'pending',
      coxswains: 'pending',
      openTeamFinal: 'pending',
      sailingCommittee: 'pending',
    },
    financials: {
      entryFeePerBoat: 65,
      barCateringNet: 850,
      sponsorIncome: 250,
      safetyFuelCost: 340,
      raceMgmtCost: 220,
      adminOverheads: 200,
      targetSurplus: 2200,
    },
    notes: 'Submitted via redirected SCM link; checking clash with Club Spring Series.',
  },
];

const SEED_VOLUNTEERS = [
  {
    id: 'vol-1',
    name: 'David Thorne',
    role: 'Race Officer',
    qualification: 'RYA National Race Officer (NRO)',
    availability: 'High — Available for 4+ Major Opens',
    phone: '07700 900112',
    gdprConsent: true,
  },
  {
    id: 'vol-2',
    name: 'Claire Vance',
    role: 'Race Officer',
    qualification: 'RYA Regional Race Officer (RRO)',
    availability: 'Medium — Weekends May–Sept',
    phone: '07700 900248',
    gdprConsent: true,
  },
  {
    id: 'vol-3',
    name: 'Mark Henderson',
    role: 'DW Coxswain',
    qualification: 'RYA Safety Boat & Advanced Powerboat',
    availability: 'High — Lead DW Coxswain',
    phone: '07700 900391',
    gdprConsent: true,
  },
  {
    id: 'vol-4',
    name: 'Pauline Mercer',
    role: 'Both (RO & DW Coxswain)',
    qualification: 'Club RO + RYA Powerboat Level 2 / Safety Boat',
    availability: 'Medium — Available on request',
    phone: '07700 900514',
    gdprConsent: true,
  },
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
  // Auth, GDPR PIN & Tier 1 Role State
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [activeRole, setActiveRole] = useState(
    () => localStorage.getItem('rsc_tier1_role') || 'admin'
  );

  // App State
  const [activeTab, setActiveTab] = useState('pipeline');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  // Resource Matrix Filter & Add Asset State
  const [matrixFilter, setMatrixFilter] = useState('all');
  const [newResName, setNewResName] = useState('');
  const [newResCategory, setNewResCategory] = useState('On-Water Fleet');
  const [newResOwner, setNewResOwner] = useState('Head Coxswain');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');

  // Volunteer Pool State
  const [editingVolId, setEditingVolId] = useState(null);
  const [volForm, setVolForm] = useState({
    name: '',
    role: 'DW Coxswain',
    qualification: '',
    availability: '',
    phone: '',
    gdprConsent: true,
  });
  const [showAddVol, setShowAddVol] = useState(false);

  // Event Request Form State
  const [requestForm, setRequestForm] = useState({
    organiserName: '',
    contactEmail: '',
    classAssoc: '',
    organiserPosition: '',
    title: '',
    proposedDates: '',
    sessionSlot: 'All Day',
    expectedBoats: 60,
    entryFeePerBoat: 70,
    sourceChannel: 'Redirected SCM Request Link',
    eveningDining: 'Yes - some may choose to eat there but no formal meal required',
    raceFormat: 'Fleet',
    bringRaceOfficer: 'No',
    bringRibs: 'No',
    volunteerHelpers: '1-5',
    willingToShare: 'Yes',
    handleEntriesRegistration: 'Yes',
    needClubResults: 'Yes',
    entryRestrictions: 'No',
    waiveRestrictionsForRsc: 'Yes',
    accommodationChoice: 'Yes',
    accommodationOther: '',
    memberCoordinator: '',
    requestedResourceIds: ['res-cb-1', 'res-rib-1', 'res-rib-2', 'res-slipway'],
    notes: '',
    gdprAccepted: false,
  });
  const [requestSubmitted, setRequestSubmitted] = useState(false);

  // Persist Role Selection
  const handleSelectRole = (roleId) => {
    setActiveRole(roleId);
    localStorage.setItem('rsc_tier1_role', roleId);
  };

  // --- TIER 1 ROLE PERMISSION MATRIX ---
  const can = useMemo(() => {
    const isAdmin = activeRole === 'admin';
    return {
      stage1OpenTeam: isAdmin || activeRole === 'open-team',
      stage2RaceOrg: isAdmin || activeRole === 'race-org',
      stage2Facilities: isAdmin || activeRole === 'facilities',
      stage2Coxswains: isAdmin || activeRole === 'coxswains',
      stage3OpenTeamFinal: isAdmin || activeRole === 'open-team',
      stage4SailingCommittee: isAdmin || activeRole === 'committee',
      manageResources:
        isAdmin ||
        activeRole === 'coxswains' ||
        activeRole === 'facilities' ||
        activeRole === 'open-team',
      manageScmSync: isAdmin || activeRole === 'open-team',
      managePool: isAdmin || activeRole === 'coxswains' || activeRole === 'race-org',
      gdprPurge: isAdmin || activeRole === 'open-team',
    };
  }, [activeRole]);

  // --- MONITOR FIREBASE AUTH STATE ---
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubAuth();
  }, []);

  // --- REAL-TIME CLOUD FIRESTORE LISTENERS ---
  useEffect(() => {
    if (!user) return;

    const eventsRef = collection(db, 'rsc_open_events');
    const resourcesRef = collection(db, 'rsc_resources');
    const volsRef = collection(db, 'rsc_volunteer_pool');
    const dutiesRef = collection(db, 'rsc_duty_rosters');
    const scmMetaRef = doc(db, 'rsc_system_lists', 'scm_bridge_config');

    const unsubEvents = onSnapshot(
      eventsRef,
      async (snapshot) => {
        setDbStatus('live');
        setDbError('');
        if (snapshot.empty) {
          for (const evt of SEED_EVENTS) {
            await setDoc(doc(db, 'rsc_open_events', evt.id), evt);
          }
        } else {
          const loaded = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          setEvents(loaded);
          if (!selectedEventId && loaded.length > 0) {
            setSelectedEventId(loaded[0].id);
          }
        }
      },
      (err) => {
        console.error('Firestore events error:', err);
        setDbStatus('error');
        setDbError(err.message || 'Unable to connect to Cloud Firestore');
      }
    );

    const unsubResources = onSnapshot(
      resourcesRef,
      async (snapshot) => {
        if (snapshot.empty) {
          for (const res of DEFAULT_CLUB_RESOURCES) {
            await setDoc(doc(db, 'rsc_resources', res.id), res);
          }
        } else {
          const loadedRes = snapshot.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (a.category + a.name).localeCompare(b.category + b.name));
          setResources(loadedRes);
        }
      },
      (err) => {
        console.error('Firestore resources error:', err);
      }
    );

    const unsubVols = onSnapshot(
      volsRef,
      async (snapshot) => {
        if (snapshot.empty) {
          for (const vol of SEED_VOLUNTEERS) {
            await setDoc(doc(db, 'rsc_volunteer_pool', vol.id), vol);
          }
        } else {
          setVolunteers(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      },
      (err) => {
        console.error('Firestore volunteers error:', err);
      }
    );

    const unsubDuties = onSnapshot(dutiesRef, (snapshot) => {
      setDutyRosters(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const unsubScmMeta = onSnapshot(scmMetaRef, async (docSnap) => {
      if (!docSnap.exists()) {
        await setDoc(scmMetaRef, {
          templates: DEFAULT_SCM_TEMPLATES,
          lastSyncAt: null,
          lastSyncSummary: '',
        });
      } else {
        const data = docSnap.data();
        if (data.templates) setScmTemplates(data.templates);
        if (data.lastSyncAt) setLastScmSync(data);
      }
    });

    return () => {
      unsubEvents();
      unsubResources();
      unsubVols();
      unsubDuties();
      unsubScmMeta();
    };
  }, [user]);

  // --- PIN LOGIN HANDLER ---
  const handlePinUnlock = async (e) => {
    e.preventDefault();
    setPinError('');
    if (pinInput.trim().toUpperCase() !== CLUB_ACCESS_PIN.toUpperCase()) {
      setPinError('Incorrect Committee Access PIN. Please check with the Open Team.');
      return;
    }
    try {
      await signInAnonymously(auth);
      setPinInput('');
    } catch (err) {
      setPinError(
        'Firebase Anonymous Auth is not enabled yet. Enable Authentication -> Sign-in method -> Anonymous in Firebase Console.'
      );
    }
  };

  const handleLockPortal = async () => {
    await signOut(auth);
    setEvents([]);
    setResources([]);
    setVolunteers([]);
  };

  // --- SCM CSV DROPZONE PARSE, DIFF/PREVIEW & COMMIT ---
  const matchResourceTemplate = (eventTitle) => {
    const lower = (eventTitle || '').toLowerCase();
    const matched = scmTemplates.find((tpl) => lower.includes(tpl.keyword.toLowerCase()));
    return matched ? matched : null;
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
      setScmPreview({
        error: 'No valid CSV data rows detected. Ensure header row + at least 1 data row.',
      });
      return;
    }

    if (mode === 'fixtures') {
      const items = rows.map((r, idx) => {
        const title = r['event name'] || r['title'] || r['fixture'] || `SCM Fixture ${idx + 1}`;
        const dates = r['dates'] || r['date'] || 'TBC';
        const sessionSlot = r['session'] || 'All Day';
        const classAssoc = r['class'] || 'Club Fleet';
        const expectedBoats = Number(r['expected boats'] || r['boats'] || 30) || 30;
        const raceOfficer = r['race officer'] || r['ro'] || '';
        const safetyLead = r['safety lead'] || r['coxswain'] || '';

        const existing = events.find(
          (e) =>
            e.title.toLowerCase() === title.toLowerCase() &&
            (e.proposedDates || '').toLowerCase() === dates.toLowerCase()
        );

        const matchedTpl = matchResourceTemplate(title);
        const allocatedResourceIds = existing
          ? existing.allocatedResourceIds || []
          : matchedTpl
          ? matchedTpl.resourceIds
          : ['res-cb-1', 'res-rib-1'];

        let action = 'new';
        if (existing) {
          const changed =
            existing.sessionSlot !== sessionSlot ||
            Number(existing.expectedBoats) !== expectedBoats;
          action = changed ? 'update' : 'unchanged';
        }

        return {
          action,
          existingId: existing?.id || null,
          title,
          proposedDates: dates,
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
        const existing = dutyRosters.find(
          (d) => `${d.date}|${d.session}|${d.dutyRole}`.toLowerCase() === key
        );

        let action = 'new';
        if (existing) {
          action =
            existing.volunteerName !== volunteerName || existing.email !== email
              ? 'update'
              : 'unchanged';
        }

        return {
          action,
          existingId: existing?.id || null,
          date,
          session,
          eventName,
          dutyRole,
          volunteerName,
          email,
        };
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
    if (!scmPreview || scmPreview.error || !can.manageScmSync) return;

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
            sessionSlot: item.sessionSlot,
            expectedBoats: item.expectedBoats,
            status: 'Confirmed',
            calendarState: 'Confirmed via SCM Fixture Sync',
            gdprPurged: false,
            allocatedResourceIds: item.allocatedResourceIds,
            reviews: {
              initialOpenTeam: 'approved',
              raceOrganisation: 'approved',
              facilities: 'approved',
              coxswains: 'approved',
              openTeamFinal: 'approved',
              sailingCommittee: 'approved',
            },
            financials: {
              entryFeePerBoat: 0,
              barCateringNet: 0,
              sponsorIncome: 0,
              safetyFuelCost: 150,
              raceMgmtCost: 50,
              adminOverheads: 0,
              targetSurplus: 0,
            },
            notes: `Synced from SCM (${item.templateMatched}). RO: ${
              item.raceOfficer || 'TBC'
            } | Safety: ${item.safetyLead || 'TBC'}.`,
          });
        } else if (item.action === 'update' && item.existingId) {
          await updateDoc(doc(db, 'rsc_open_events', item.existingId), {
            sessionSlot: item.sessionSlot,
            expectedBoats: item.expectedBoats,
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

    const nowStr = new Date().toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const summaryStr = `${scmPreview.mode.toUpperCase()}: +${scmPreview.newCount} new, ~${
      scmPreview.updateCount
    } updated`;
    await setDoc(
      doc(db, 'rsc_system_lists', 'scm_bridge_config'),
      {
        templates: scmTemplates,
        lastSyncAt: nowStr,
        lastSyncSummary: summaryStr,
      },
      { merge: true }
    );

    setScmSyncSuccess(`Sync committed (${summaryStr}) at ${nowStr}`);
    setScmPreview(null);
    setScmCsvText('');
  };

  // --- ONE-CLICK EXPORT RATIFIED EVENTS TO SCM CSV (WITH UTF-8 BOM FOR EXCEL) ---
  const handleExportConfirmedToScmCsv = () => {
    const confirmed = events.filter((e) => e.status === 'Confirmed');
    const headers = [
      'Event Name',
      'Proposed Dates',
      'Session',
      'Class Association',
      'Expected Boats',
      'Member Coordinator',
      'Allocated Resources',
      'Calendar Status',
    ];

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = confirmed.map((ev) => {
      const resNames = resources
        .filter((r) => (ev.allocatedResourceIds || []).includes(r.id))
        .map((r) => r.name)
        .join('; ');
      return [
        escapeCsv(ev.title),
        escapeCsv(ev.proposedDates),
        escapeCsv(ev.sessionSlot || 'All Day'),
        escapeCsv(ev.classAssoc),
        escapeCsv(ev.expectedBoats),
        escapeCsv(ev.memberCoordinator),
        escapeCsv(resNames),
        escapeCsv(ev.calendarState),
      ].join(',');
    });

    // Prepend UTF-8 BOM (\uFEFF) so Excel opens em-dashes and £ signs cleanly
    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `RSC_Confirmed_Events_For_SCM_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // --- SAVE SCM RESOURCE TEMPLATES ---
  const handleAddScmTemplate = async (e) => {
    e.preventDefault();
    if (!newTplKeyword.trim() || !newTplLabel.trim() || !can.manageScmSync) return;
    const updated = [
      ...scmTemplates,
      {
        id: `scm-tpl-${Date.now()}`,
        keyword: newTplKeyword.trim(),
        label: newTplLabel.trim(),
        resourceIds: newTplResources,
      },
    ];
    setScmTemplates(updated);
    await setDoc(
      doc(db, 'rsc_system_lists', 'scm_bridge_config'),
      { templates: updated },
      { merge: true }
    );
    setNewTplKeyword('');
    setNewTplLabel('');
  };

  const handleRemoveScmTemplate = async (tplId) => {
    if (!can.manageScmSync) return;
    const updated = scmTemplates.filter((t) => t.id !== tplId);
    setScmTemplates(updated);
    await setDoc(
      doc(db, 'rsc_system_lists', 'scm_bridge_config'),
      { templates: updated },
      { merge: true }
    );
  };

  // --- RESOURCE MATRIX & READINESS MUTATIONS ---
  const handleToggleAllocation = async (eventObj, resourceId) => {
    if (!can.manageResources) return;
    const existing = eventObj.allocatedResourceIds || [];
    const updated = existing.includes(resourceId)
      ? existing.filter((id) => id !== resourceId)
      : [...existing, resourceId];
    await updateDoc(doc(db, 'rsc_open_events', eventObj.id), {
      allocatedResourceIds: updated,
    });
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
    await setDoc(doc(db, 'rsc_resources', id), {
      id,
      name: newResName.trim(),
      category: newResCategory,
      status: 'ready',
      note: 'Ready for duty.',
      ownerRole: newResOwner,
    });
    setNewResName('');
  };

  const handleDeleteResource = async (resourceId) => {
    if (!can.manageResources) return;
    await deleteDoc(doc(db, 'rsc_resources', resourceId));
  };

  // --- WORKFLOW GATE UPDATER (TIER 1 ROLE-SCOPED) ---
  const handleGateUpdate = async (eventObj, gateKey, decision) => {
    if (gateKey === 'initialOpenTeam' && !can.stage1OpenTeam) return;
    if (gateKey === 'raceOrganisation' && !can.stage2RaceOrg) return;
    if (gateKey === 'facilities' && !can.stage2Facilities) return;
    if (gateKey === 'coxswains' && !can.stage2Coxswains) return;
    if (gateKey === 'openTeamFinal' && !can.stage3OpenTeamFinal) return;
    if (gateKey === 'sailingCommittee' && !can.stage4SailingCommittee) return;

    const updatedReviews = {
      ...eventObj.reviews,
      [gateKey]: decision,
    };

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
      } else if (
        updatedReviews.raceOrganisation === 'approved' &&
        updatedReviews.facilities === 'approved' &&
        updatedReviews.coxswains === 'approved'
      ) {
        nextStatus = 'Open Team Approved';
        updatedReviews.openTeamFinal = 'approved';
        nextCalendarState = 'Provisional dates reserved — Ready for Sailing Committee';
      }
    }

    if (gateKey === 'openTeamFinal') {
      if (decision === 'approved') {
        nextStatus = 'Sailing Committee Review';
        nextCalendarState = 'Provisional dates reserved — Presented to Sailing Committee';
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

  // --- UK GDPR DATA MINIMISATION / PURGE HANDLER ---
  const handleGdprPurgeContact = async (eventId) => {
    if (!can.gdprPurge) return;
    await updateDoc(doc(db, 'rsc_open_events', eventId), {
      organiserName: '[REDACTED — UK GDPR]',
      contactEmail: '[REDACTED — UK GDPR Retention Purge]',
      gdprPurged: true,
    });
  };

  // --- VOLUNTEER POOL CRUD HANDLERS ---
  const handleSaveNewVolunteer = async (e) => {
    e.preventDefault();
    if (!volForm.name.trim() || !can.managePool) return;
    await addDoc(collection(db, 'rsc_volunteer_pool'), {
      ...volForm,
      gdprConsent: true,
    });
    setVolForm({
      name: '',
      role: 'DW Coxswain',
      qualification: '',
      availability: '',
      phone: '',
      gdprConsent: true,
    });
    setShowAddVol(false);
  };

  const startEditVolunteer = (vol) => {
    setEditingVolId(vol.id);
    setVolForm({
      name: vol.name,
      role: vol.role,
      qualification: vol.qualification,
      availability: vol.availability,
      phone: vol.phone || '',
      gdprConsent: vol.gdprConsent !== false,
    });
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

  // --- NEW EVENT REQUEST SUBMISSION ---
  const toggleRequestedResource = (resId) => {
    const current = requestForm.requestedResourceIds || [];
    const next = current.includes(resId)
      ? current.filter((id) => id !== resId)
      : [...current, resId];
    setRequestForm({ ...requestForm, requestedResourceIds: next });
  };

  const handleCreateEventRequest = async (e) => {
    e.preventDefault();
    if (
      !requestForm.title.trim() ||
      !requestForm.organiserName.trim() ||
      !requestForm.memberCoordinator.trim() ||
      !requestForm.gdprAccepted
    ) {
      return;
    }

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
      proposedDates: requestForm.proposedDates.trim(),
      sessionSlot: requestForm.sessionSlot,
      expectedBoats: Number(requestForm.expectedBoats) || 50,
      status: 'Initial Review',
      calendarState: 'Unreserved (Awaiting Open Team Qualification)',
      gdprPurged: false,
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
      reviews: {
        initialOpenTeam: 'pending',
        raceOrganisation: 'pending',
        facilities: 'pending',
        coxswains: 'pending',
        openTeamFinal: 'pending',
        sailingCommittee: 'pending',
      },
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
    setRequestSubmitted(true);
    setRequestForm({
      organiserName: '',
      contactEmail: '',
      classAssoc: '',
      organiserPosition: '',
      title: '',
      proposedDates: '',
      sessionSlot: 'All Day',
      expectedBoats: 60,
      entryFeePerBoat: 70,
      sourceChannel: 'Redirected SCM Request Link',
      eveningDining: 'Yes - some may choose to eat there but no formal meal required',
      raceFormat: 'Fleet',
      bringRaceOfficer: 'No',
      bringRibs: 'No',
      volunteerHelpers: '1-5',
      willingToShare: 'Yes',
      handleEntriesRegistration: 'Yes',
      needClubResults: 'Yes',
      entryRestrictions: 'No',
      waiveRestrictionsForRsc: 'Yes',
      accommodationChoice: 'Yes',
      accommodationOther: '',
      memberCoordinator: '',
      requestedResourceIds: ['res-cb-1', 'res-rib-1', 'res-rib-2', 'res-slipway'],
      notes: '',
      gdprAccepted: false,
    });
    setTimeout(() => {
      setRequestSubmitted(false);
      setActiveTab('pipeline');
    }, 1400);
  };

  // --- FINANCIAL HELPER ---
  const calcPnL = (evt) => {
    const f = evt.financials || {};
    const entryRev = (evt.expectedBoats || 0) * (f.entryFeePerBoat || 0);
    const totalIncome = entryRev + (f.barCateringNet || 0) + (f.sponsorIncome || 0);
    const totalCost = (f.safetyFuelCost || 0) + (f.raceMgmtCost || 0) + (f.adminOverheads || 0);
    const netSurplus = totalIncome - totalCost;
    const breakEvenBoats =
      (f.entryFeePerBoat || 0) > 0
        ? Math.max(
            0,
            Math.ceil((totalCost - (f.barCateringNet || 0) - (f.sponsorIncome || 0)) / f.entryFeePerBoat)
          )
        : 0;
    return { entryRev, totalIncome, totalCost, netSurplus, breakEvenBoats };
  };

  const matrixEvents = useMemo(() => {
    if (matrixFilter === 'confirmed') return events.filter((e) => e.status === 'Confirmed');
    if (matrixFilter === 'active') return events.filter((e) => e.status !== 'Rejected');
    return events;
  }, [events, matrixFilter]);

  const unavailableResourcesCount = useMemo(
    () => resources.filter((r) => r.status !== 'ready').length,
    [resources]
  );

  const confirmedEventsCount = useMemo(
    () => events.filter((e) => e.status === 'Confirmed').length,
    [events]
  );

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#07111F] flex items-center justify-center text-yellow-400 font-semibold">
        Checking Rutland Sailing Club session...
      </div>
    );
  }

  // --- UK GDPR COMMITTEE PIN + TIER 1 ROLE GATE ---
  if (!user) {
    return (
      <div className="min-h-screen bg-[#07111F] text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#0E1E36] border border-yellow-400/30 rounded-2xl p-6 shadow-2xl space-y-5">
          <div className="flex items-center gap-3">
            <RscFlagEmblem className="w-12 h-11" />
            <div>
              <h1 className="text-lg font-extrabold text-yellow-400">Rutland Sailing Club</h1>
              <p className="text-xs text-slate-300">Open Events Governance &amp; Resource Portal</p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#091426] border border-slate-800 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>UK GDPR &amp; Tier 1 Role-Scoped Access</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Select your committee role and enter the RSC Committee PIN. All leads can view the
              full picture while sign-off buttons are scoped to your role.
            </p>
          </div>

          <form onSubmit={handlePinUnlock} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Your Committee Role (Tier 1 Scope)
              </label>
              <select
                value={activeRole}
                onChange={(e) => handleSelectRole(e.target.value)}
                className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white text-xs font-semibold"
              >
                {TIER1_ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label} — {r.badge}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Committee Access PIN
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="Enter Committee PIN"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className="w-full bg-[#091426] border border-slate-700 rounded-xl pl-9 pr-3.5 py-2.5 text-white text-sm tracking-widest"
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
              Unlock Governance Portal
            </button>
          </form>
        </div>
      </div>
    );
  }

  const selectedEvent = events.find((e) => e.id === selectedEventId) || events[0];
  const committeeQueue = events.filter(
    (e) =>
      e.status === 'Sailing Committee Review' ||
      e.status === 'Open Team Approved' ||
      e.status === 'Confirmed'
  );

  const navItems = [
    { id: 'pipeline', label: 'Approval Pipeline', icon: Compass, badge: events.length },
    {
      id: 'committee',
      label: 'Sailing Committee',
      icon: Award,
      badge: events.filter(
        (e) => e.status === 'Sailing Committee Review' || e.status === 'Open Team Approved'
      ).length,
    },
    {
      id: 'resources',
      label: 'Busyness & Resources',
      icon: Layers,
      badge: unavailableResourcesCount > 0 ? unavailableResourcesCount : undefined,
    },
    { id: 'scm-sync', label: 'SCM Sync', icon: ArrowLeftRight },
    { id: 'finance', label: 'Break-Even & P&L', icon: PoundSterling },
    { id: 'pool', label: 'DW Coxswain & RO Pool', icon: LifeBuoy, badge: volunteers.length },
    { id: 'request', label: 'Event Form', icon: Plus },
  ];

  return (
    <div className="min-h-screen bg-[#07111F] text-slate-100 font-sans pb-16">
      {/* TOP HEADER */}
      <header className="sticky top-0 z-40 bg-[#0B192C]/95 backdrop-blur border-b border-slate-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <RscFlagEmblem className="w-12 h-11" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-yellow-400">
                  Rutland Sailing Club
                </h1>
                <span className="hidden sm:inline-block text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-yellow-400/15 text-yellow-300 border border-yellow-400/30">
                  {APP_VERSION}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium text-yellow-200/90">
                Open Events Governance, Busyness Matrix &amp; SCM Bridge
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Tier 1 Active Role Selector Pill */}
            <div className="hidden md:flex items-center gap-1.5 bg-[#091426] border border-slate-700 rounded-xl px-2.5 py-1 text-xs">
              <UserCheck className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
              <select
                value={activeRole}
                onChange={(e) => handleSelectRole(e.target.value)}
                className="bg-transparent text-slate-200 font-bold focus:outline-none cursor-pointer"
                title="Switch Tier 1 Role Permission Scope"
              >
                {TIER1_ROLES.map((r) => (
                  <option key={r.id} value={r.id} className="bg-[#0E1E36] text-white">
                    Role: {r.label}
                  </option>
                ))}
              </select>
            </div>

            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                dbStatus === 'live'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : dbStatus === 'error'
                  ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              }`}
              title="Authenticated Cloud Firestore Sync"
            >
              <Database className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {dbStatus === 'live'
                  ? 'GDPR Secured • Live'
                  : dbStatus === 'error'
                  ? 'DB Offline'
                  : 'Syncing...'}
              </span>
            </div>

            <button
              onClick={handleLockPortal}
              className="p-2 rounded-lg bg-slate-800/90 border border-slate-700 text-slate-300 hover:text-yellow-300"
              title="Lock Portal"
            >
              <LogOut className="w-4 h-4" />
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg bg-slate-800/90 border border-slate-700 text-yellow-400 hover:bg-slate-700"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* NAVIGATION BAR */}
        <nav
          className={`bg-[#091526] border-t border-slate-800/80 ${
            mobileMenuOpen ? 'block' : 'hidden md:block'
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 py-1.5 flex flex-col md:flex-row md:items-center justify-between gap-1">
            <div className="flex flex-col md:flex-row md:items-center gap-1">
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
                    className={`flex items-center justify-between md:justify-start gap-2 px-3 py-2.5 md:py-2 rounded-lg text-xs lg:text-sm font-semibold transition-all ${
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

            {/* Mobile Role Switcher */}
            <div className="md:hidden pt-1 pb-2">
              <select
                value={activeRole}
                onChange={(e) => handleSelectRole(e.target.value)}
                className="w-full bg-[#0E1E36] border border-slate-700 rounded-lg px-3 py-2 text-xs font-bold text-yellow-300"
              >
                {TIER1_ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    Role: {r.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </nav>
      </header>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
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
        {/* TAB 1: OPEN EVENT APPROVAL PIPELINE (TIER 1 ROLE-SCOPED BUTTONS)    */}
        {/* =================================================================== */}
        {activeTab === 'pipeline' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Open Event Application &amp; Approval Pipeline
                </h2>
                <p className="text-sm text-slate-400">
                  Interactive sign-off buttons are scoped to your active Tier 1 role (
                  <strong className="text-yellow-300">
                    {TIER1_ROLES.find((r) => r.id === activeRole)?.label}
                  </strong>
                  ).
                </p>
              </div>
              <button
                onClick={() => setActiveTab('request')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-sm shadow"
              >
                <Plus className="w-4 h-4" />
                Log New Event Bid
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5">
              {events.map((evt) => {
                const r = evt.reviews || {};
                const fd = evt.formDetails || {};
                const allocatedAssets = resources.filter((res) =>
                  (evt.allocatedResourceIds || []).includes(res.id)
                );
                const functionalDone =
                  r.raceOrganisation === 'approved' &&
                  r.facilities === 'approved' &&
                  r.coxswains === 'approved';

                return (
                  <div
                    key={evt.id}
                    className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 border-b border-slate-800 pb-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                            Via: {evt.sourceChannel}
                          </span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-yellow-400/10 text-yellow-300 border border-yellow-400/30">
                            RSC Sponsor: {evt.memberCoordinator}
                          </span>
                          {fd.raceFormat && (
                            <span className="text-xs font-semibold px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                              {fd.raceFormat} Format
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-white">{evt.title}</h3>
                        <p className="text-xs text-slate-400">
                          {evt.classAssoc} •{' '}
                          <strong className="text-slate-200">{evt.proposedDates}</strong> (
                          {evt.sessionSlot || 'All Day'}) • Est.{' '}
                          <strong className="text-slate-200">{evt.expectedBoats} boats</strong>
                        </p>
                        {evt.organiserName && (
                          <p className="text-xs text-slate-400">
                            Organiser:{' '}
                            <span className="text-slate-200 font-medium">{evt.organiserName}</span>
                            {evt.organiserPosition ? ` (${evt.organiserPosition})` : ''}
                            {evt.contactEmail ? ` • ${evt.contactEmail}` : ''}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col items-start md:items-end gap-1.5">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold border ${
                            STATUS_BADGES[evt.status] || STATUS_BADGES['Initial Review']
                          }`}
                        >
                          {evt.status}
                        </span>
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-yellow-400" />
                          {evt.calendarState}
                        </span>
                      </div>
                    </div>

                    {/* Allocated Club Assets Strip */}
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-[#091426] border border-slate-800/90 rounded-xl px-3.5 py-2.5 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-yellow-400 flex items-center gap-1 mr-1">
                          <Anchor className="w-3.5 h-3.5" /> Requested / Held Assets (
                          {allocatedAssets.length}):
                        </span>
                        {allocatedAssets.length === 0 ? (
                          <span className="text-slate-500 italic">None allocated</span>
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
                      <button
                        onClick={() => setActiveTab('resources')}
                        className="text-yellow-400 hover:underline font-bold"
                      >
                        View Busyness Matrix →
                      </button>
                    </div>

                    {/* Website Request Form Operational Summary Strip */}
                    {evt.formDetails && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs bg-[#091426]/80 border border-slate-800/90 rounded-xl p-3">
                        <div className="space-y-1">
                          <p className="font-bold text-sky-400 flex items-center gap-1">
                            <Flag className="w-3.5 h-3.5" /> Race Org Inputs
                          </p>
                          <p className="text-slate-300">
                            Own RO: <strong>{fd.bringRaceOfficer || 'TBC'}</strong> • Share Fleet:{' '}
                            <strong>{fd.willingToShare || 'TBC'}</strong>
                          </p>
                          <p className="text-slate-400">
                            Entries: {fd.handleEntriesRegistration || 'TBC'} • Club Results:{' '}
                            {fd.needClubResults || 'TBC'}
                          </p>
                        </div>

                        <div className="space-y-1">
                          <p className="font-bold text-emerald-400 flex items-center gap-1">
                            <LifeBuoy className="w-3.5 h-3.5" /> Coxswain &amp; Safety Inputs
                          </p>
                          <p className="text-slate-300">
                            Bringing RIBs: <strong>{fd.bringRibs || 'TBC'}</strong>
                          </p>
                          <p className="text-slate-400">
                            Class Helpers Offered: <strong>{fd.volunteerHelpers || 'TBC'}</strong>
                          </p>
                        </div>

                        <div className="space-y-1">
                          <p className="font-bold text-amber-400 flex items-center gap-1">
                            <Utensils className="w-3.5 h-3.5" /> Facilities &amp; Member Access
                          </p>
                          <p className="text-slate-300 truncate" title={fd.eveningDining}>
                            Dining: <strong>{fd.eveningDining || 'TBC'}</strong>
                          </p>
                          <p className="text-slate-400">
                            Accomm: {fd.accommodationInterest || 'TBC'} • Waive Restrictions:{' '}
                            {fd.waiveRestrictionsForRsc || 'TBC'}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* 4-Stage Process with Tier 1 Button Controls */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div className="bg-[#091426] border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between space-y-3">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-yellow-400">
                            Stage 1 • Open Team
                          </span>
                          <p className="text-sm font-semibold text-white mt-0.5">
                            Initial Qualification Check
                          </p>
                          <p className="text-xs text-slate-400 mt-1">
                            Scoped to: <strong>Open Team / Admin</strong>
                          </p>
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            disabled={!can.stage1OpenTeam}
                            onClick={() => handleGateUpdate(evt, 'initialOpenTeam', 'approved')}
                            title={
                              can.stage1OpenTeam
                                ? 'Approve Stage 1'
                                : 'Locked — Switch role to Open Team or Admin'
                            }
                            className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold border transition disabled:opacity-40 disabled:cursor-not-allowed ${
                              r.initialOpenTeam === 'approved'
                                ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-emerald-400'
                            }`}
                          >
                            Yes (Reserve)
                          </button>
                          <button
                            disabled={!can.stage1OpenTeam}
                            onClick={() => handleGateUpdate(evt, 'initialOpenTeam', 'rejected')}
                            className={`py-1.5 px-2.5 rounded-lg text-xs font-bold border transition disabled:opacity-40 disabled:cursor-not-allowed ${
                              r.initialOpenTeam === 'rejected'
                                ? 'bg-rose-500 text-white border-rose-400'
                                : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:border-rose-400'
                            }`}
                          >
                            No
                          </button>
                        </div>
                      </div>

                      <div className="md:col-span-2 bg-[#091426] border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">
                            Stage 2 • Parallel Functional Reviews (Role-Scoped)
                          </span>
                          {functionalDone && (
                            <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> All 3 Accepted
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {[
                            {
                              key: 'raceOrganisation',
                              label: 'Race Organisation',
                              icon: Flag,
                              allowed: can.stage2RaceOrg,
                            },
                            {
                              key: 'facilities',
                              label: 'Facilities',
                              icon: Building2,
                              allowed: can.stage2Facilities,
                            },
                            {
                              key: 'coxswains',
                              label: 'Coxswains',
                              icon: LifeBuoy,
                              allowed: can.stage2Coxswains,
                            },
                          ].map((fn) => {
                            const FnIcon = fn.icon;
                            const val = r[fn.key] || 'pending';
                            const isEnabled = r.initialOpenTeam === 'approved' && fn.allowed;
                            return (
                              <div
                                key={fn.key}
                                className="p-2.5 rounded-lg bg-[#0E1E36] border border-slate-800/90 flex flex-col justify-between gap-2"
                              >
                                <div className="flex items-center justify-between gap-1 text-xs font-semibold text-slate-200">
                                  <span className="flex items-center gap-1.5">
                                    <FnIcon className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                                    <span>{fn.label}</span>
                                  </span>
                                  {!fn.allowed && (
                                    <Lock
                                      className="w-3 h-3 text-slate-500 shrink-0"
                                      title={`Scoped to ${fn.label} Lead`}
                                    />
                                  )}
                                </div>
                                <div className="flex gap-1.5">
                                  <button
                                    disabled={!isEnabled}
                                    onClick={() => handleGateUpdate(evt, fn.key, 'approved')}
                                    className={`flex-1 py-1 rounded text-[11px] font-bold border disabled:opacity-35 disabled:cursor-not-allowed ${
                                      val === 'approved'
                                        ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-emerald-400'
                                    }`}
                                  >
                                    Accept
                                  </button>
                                  <button
                                    disabled={!isEnabled}
                                    onClick={() => handleGateUpdate(evt, fn.key, 'rejected')}
                                    className={`px-2 py-1 rounded text-[11px] font-bold border disabled:opacity-35 disabled:cursor-not-allowed ${
                                      val === 'rejected'
                                        ? 'bg-rose-500 text-white border-rose-400'
                                        : 'bg-slate-800 text-slate-300 border-slate-700 hover:border-rose-400'
                                    }`}
                                  >
                                    No
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="bg-[#091426] border border-slate-800 rounded-xl p-3.5 flex flex-col justify-between space-y-3">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                            Stage 3 • Open Team Sign-Off
                          </span>
                          <p className="text-sm font-semibold text-white mt-0.5">
                            Submit to Sailing Committee
                          </p>
                          <p className="text-xs text-slate-400 mt-1">
                            Scoped to: <strong>Open Team / Admin</strong>
                          </p>
                        </div>

                        {r.sailingCommittee === 'approved' ? (
                          <div className="py-1.5 px-2.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold text-center">
                            Ratified by Sailing Committee
                          </div>
                        ) : (
                          <button
                            disabled={!functionalDone || !can.stage3OpenTeamFinal}
                            onClick={() => handleGateUpdate(evt, 'openTeamFinal', 'approved')}
                            className="w-full py-1.5 px-2.5 rounded-lg text-xs font-bold bg-yellow-400 text-slate-950 hover:bg-yellow-300 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition"
                          >
                            {evt.status === 'Sailing Committee Review'
                              ? 'Queued for Committee →'
                              : 'Approve & Send to Committee'}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                      {evt.notes ? (
                        <p className="text-xs text-slate-300 bg-slate-900/80 px-3 py-2 rounded-lg border border-slate-800 flex-1">
                          <strong className="text-yellow-400">Notes:</strong> {evt.notes}
                        </p>
                      ) : (
                        <div />
                      )}

                      {!evt.gdprPurged && evt.contactEmail && can.gdprPurge && (
                        <button
                          onClick={() => handleGdprPurgeContact(evt.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700 shrink-0"
                          title="UK GDPR Retention: Redact external organiser contact details while preserving event metrics"
                        >
                          <UserX className="w-3.5 h-3.5 text-amber-400" />
                          GDPR Purge Organiser
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 2: SEPARATE SAILING COMMITTEE SCREEN (+ 1-CLICK SCM CSV EXPORT) */}
        {/* =================================================================== */}
        {activeTab === 'committee' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-[#0E1E36] to-[#13294B] border border-yellow-400/30 rounded-2xl p-5 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-yellow-400">
                    Full Sailing Committee Decision Board
                  </span>
                  <h2 className="text-xl font-bold text-white mt-0.5">
                    Events Presented to Full Sailing Committee
                  </h2>
                  <p className="text-sm text-slate-300 mt-1">
                    Ratification buttons are scoped to{' '}
                    <strong className="text-yellow-300">Full Sailing Committee / Admin</strong>.
                  </p>
                </div>
                <button
                  onClick={handleExportConfirmedToScmCsv}
                  disabled={confirmedEventsCount === 0}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs shadow shrink-0"
                  title="Download UTF-8 CSV formatted for Kirsty to import ratified events into Sail Club Manager"
                >
                  <Download className="w-4 h-4" />
                  Export Ratified Events to SCM CSV ({confirmedEventsCount})
                </button>
              </div>
            </div>

            {committeeQueue.length === 0 ? (
              <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-8 text-center space-y-2">
                <p className="text-base font-semibold text-white">
                  No events currently awaiting Sailing Committee ratification.
                </p>
                <p className="text-sm text-slate-400">
                  Events appear here once Race Organisation, Facilities, Coxswains, and the Open
                  Team approve them in the pipeline.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {committeeQueue.map((evt) => {
                  const pnl = calcPnL(evt);
                  const isConfirmed = evt.status === 'Confirmed';

                  return (
                    <div
                      key={evt.id}
                      className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-lg font-bold text-white">{evt.title}</h3>
                            <p className="text-xs text-slate-400">
                              {evt.proposedDates} • {evt.expectedBoats} Boats • RSC Sponsor:{' '}
                              <span className="text-slate-200">{evt.memberCoordinator}</span>
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold border ${
                              STATUS_BADGES[evt.status]
                            }`}
                          >
                            {evt.status}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div className="p-2 rounded-lg bg-[#091426] border border-slate-800">
                            <p className="text-[11px] text-slate-400">Race Org</p>
                            <p className="text-xs font-bold text-emerald-400 mt-0.5">Accepted ✓</p>
                          </div>
                          <div className="p-2 rounded-lg bg-[#091426] border border-slate-800">
                            <p className="text-[11px] text-slate-400">Facilities</p>
                            <p className="text-xs font-bold text-emerald-400 mt-0.5">Accepted ✓</p>
                          </div>
                          <div className="p-2 rounded-lg bg-[#091426] border border-slate-800">
                            <p className="text-[11px] text-slate-400">Coxswains</p>
                            <p className="text-xs font-bold text-emerald-400 mt-0.5">Accepted ✓</p>
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-[#091426] border border-slate-800 flex items-center justify-between text-xs">
                          <div>
                            <span className="text-slate-400 block">Projected Club Surplus</span>
                            <span className="text-base font-extrabold text-emerald-400">
                              £{pnl.netSurplus.toLocaleString()}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-slate-400 block">Break-Even Threshold</span>
                            <span className="text-sm font-bold text-yellow-300">
                              {pnl.breakEvenBoats} boats
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800 flex items-center gap-3">
                        <button
                          disabled={!can.stage4SailingCommittee}
                          onClick={() => handleGateUpdate(evt, 'sailingCommittee', 'approved')}
                          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed ${
                            isConfirmed
                              ? 'bg-emerald-500 text-slate-950'
                              : 'bg-yellow-400 hover:bg-yellow-300 text-slate-950 shadow'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {isConfirmed
                            ? 'Dates Confirmed in Calendar'
                            : 'Ratify & Confirm Calendar Dates'}
                        </button>
                        {!isConfirmed && (
                          <button
                            disabled={!can.stage4SailingCommittee}
                            onClick={() => handleGateUpdate(evt, 'sailingCommittee', 'rejected')}
                            className="py-2.5 px-3 rounded-xl text-xs font-bold bg-slate-800 hover:bg-rose-600 text-slate-200 hover:text-white border border-slate-700 transition disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            Decline
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 3: CLUB BUSYNESS & RESOURCE ALLOCATION MATRIX                   */}
        {/* =================================================================== */}
        {activeTab === 'resources' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Club Busyness &amp; Resource Allocation Matrix
                </h2>
                <p className="text-sm text-slate-400">
                  Live view of club boats, RIBs, Race Box &amp; facilities across Confirmed events and
                  Pending/Provisional bids (synced live with <code>rsc_event_control</code>).
                </p>
              </div>

              <div className="flex items-center gap-1.5 bg-[#0E1E36] p-1 rounded-xl border border-slate-800 text-xs">
                {[
                  { id: 'all', label: 'All Events' },
                  { id: 'active', label: 'Confirmed + Pending' },
                  { id: 'confirmed', label: 'Confirmed Only' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setMatrixFilter(opt.id)}
                    className={`px-3 py-1.5 rounded-lg font-bold transition ${
                      matrixFilter === opt.id
                        ? 'bg-yellow-400 text-slate-950'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Matrix Legend */}
            <div className="flex flex-wrap items-center gap-4 text-xs bg-[#0E1E36] border border-slate-800 rounded-xl px-4 py-2.5">
              <span className="font-bold text-slate-300">Matrix Key:</span>
              <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
                <span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Confirmed Allocation
              </span>
              <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold">
                <span className="w-3 h-3 rounded border border-dashed border-amber-400 bg-amber-500/20 inline-block" />{' '}
                Pending / Provisional Bid
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-300 font-semibold">
                <span className="w-3 h-3 rounded bg-rose-500/40 border border-rose-500 inline-block" />{' '}
                Asset Restricted / Out of Service
              </span>
              {can.manageResources ? (
                <span className="text-slate-400">• Tap any cell to toggle asset allocation</span>
              ) : (
                <span className="text-amber-300">• Read-only for current role</span>
              )}
            </div>

            {/* Interactive Resource Matrix Table */}
            <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl shadow-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#091426] border-b border-slate-800 text-slate-300">
                      <th className="py-3.5 px-4 font-extrabold uppercase tracking-wider min-w-[230px]">
                        Club Asset &amp; Live Readiness
                      </th>
                      {matrixEvents.map((ev) => (
                        <th
                          key={ev.id}
                          className="py-3.5 px-3 text-center border-l border-slate-800/80 min-w-[165px]"
                        >
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border mb-1 ${
                              STATUS_BADGES[ev.status] || STATUS_BADGES['Initial Review']
                            }`}
                          >
                            {ev.status === 'Confirmed' ? 'CONFIRMED' : 'PENDING / PROV'}
                          </span>
                          <div className="font-extrabold text-white text-xs leading-snug">
                            {ev.title}
                          </div>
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
                        <td className="py-3 px-4">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-[10px] font-bold uppercase text-slate-400 block">
                                {res.category}
                              </span>
                              <span className="font-bold text-slate-100 text-xs">{res.name}</span>
                            </div>
                            {can.manageResources && (
                              <button
                                onClick={() => handleDeleteResource(res.id)}
                                className="text-slate-600 hover:text-rose-400 p-0.5"
                                title="Remove Resource"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          {/* Quick Bosun / Facilities Status Toggle */}
                          <div className="flex items-center gap-1 mt-1.5">
                            {[
                              { id: 'ready', label: 'Green', active: 'bg-emerald-500 text-slate-950' },
                              {
                                id: 'restricted',
                                label: 'Amber',
                                active: 'bg-amber-400 text-slate-950',
                              },
                              {
                                id: 'out-of-service',
                                label: 'Red',
                                active: 'bg-rose-500 text-white',
                              },
                            ].map((st) => (
                              <button
                                key={st.id}
                                disabled={!can.manageResources}
                                onClick={() => handleSetResourceStatus(res.id, st.id)}
                                className={`px-2 py-0.5 rounded text-[10px] font-bold border transition disabled:cursor-not-allowed ${
                                  res.status === st.id
                                    ? `${st.active} border-transparent`
                                    : 'bg-[#091426] text-slate-400 border-slate-800 hover:text-white'
                                }`}
                              >
                                {st.label}
                              </button>
                            ))}
                          </div>

                          {editingNoteId === res.id && can.manageResources ? (
                            <div className="flex gap-1 mt-1.5">
                              <input
                                value={noteDraft}
                                onChange={(e) => setNoteDraft(e.target.value)}
                                className="flex-1 bg-[#091426] border border-slate-700 rounded px-2 py-1 text-[11px] text-white"
                              />
                              <button
                                onClick={() => handleSaveResourceNote(res.id)}
                                className="px-2 py-1 rounded bg-emerald-500 text-slate-950 font-bold text-[10px]"
                              >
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
                              className={`py-3 px-3 text-center border-l border-slate-800/80 select-none ${
                                can.manageResources ? 'cursor-pointer' : 'cursor-default'
                              }`}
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
                                  {res.status === 'out-of-service'
                                    ? '⚠ OOS Clash'
                                    : isConfirmed
                                    ? '✓ Confirmed'
                                    : 'Provisional Hold'}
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

                    {/* Summary Load Row */}
                    <tr className="bg-[#091426] font-extrabold text-xs">
                      <td className="py-3 px-4 text-yellow-400 uppercase">
                        Total Club Capacity Committed
                      </td>
                      {matrixEvents.map((ev) => {
                        const count = (ev.allocatedResourceIds || []).length;
                        const pct =
                          resources.length === 0 ? 0 : Math.round((count / resources.length) * 100);
                        return (
                          <td
                            key={ev.id}
                            className="py-3 px-3 text-center border-l border-slate-800/80"
                          >
                            <span
                              className={`px-2.5 py-1 rounded-full ${
                                pct >= 75
                                  ? 'bg-rose-500/20 text-rose-300'
                                  : pct >= 50
                                  ? 'bg-amber-500/20 text-amber-300'
                                  : 'bg-emerald-500/20 text-emerald-300'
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

            {/* Flexible Add New Club Resource Bar */}
            {can.manageResources && (
              <form
                onSubmit={handleAddResource}
                className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row gap-2 items-center text-xs"
              >
                <span className="font-bold text-yellow-400 whitespace-nowrap">
                  + Add Club Asset / Space:
                </span>
                <input
                  required
                  placeholder="e.g. Safety RIB 5, Training Room, Overflow Dinghy Park"
                  value={newResName}
                  onChange={(e) => setNewResName(e.target.value)}
                  className="flex-1 w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
                <select
                  value={newResCategory}
                  onChange={(e) => setNewResCategory(e.target.value)}
                  className="w-full sm:w-auto bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white"
                >
                  <option value="On-Water Fleet">On-Water Fleet</option>
                  <option value="Club Training Fleet">Club Training Fleet</option>
                  <option value="Ashore & Facilities">Ashore &amp; Facilities</option>
                </select>
                <input
                  placeholder="Lead Role (e.g. Head Coxswain)"
                  value={newResOwner}
                  onChange={(e) => setNewResOwner(e.target.value)}
                  className="w-full sm:w-auto bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white"
                />
                <button
                  type="submit"
                  className="w-full sm:w-auto px-4 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold"
                >
                  Add Resource
                </button>
              </form>
            )}
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 4: SCM SYNC DROPZONE, DIFF/PREVIEW & RESOURCE TEMPLATES         */}
        {/* =================================================================== */}
        {activeTab === 'scm-sync' && (
          <div className="space-y-6">
            <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-yellow-400">
                  Lean Officials-Only Bridge (No General Member Directory Imported)
                </span>
                <h2 className="text-xl font-bold text-white mt-0.5">
                  Sail Club Manager (SCM) Sync Dropzone &amp; Export
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Drop Kirsty’s scheduled SCM Fixture or Duty Roster CSV exports to preview changes
                  before committing, or export ratified events back to SCM.
                </p>
              </div>

              <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
                <div className="px-3 py-1.5 rounded-xl bg-[#091426] border border-slate-700 text-xs text-slate-300">
                  <strong>Last SCM Sync:</strong>{' '}
                  {lastScmSync?.lastSyncAt ? (
                    <span className="text-emerald-400 font-semibold">
                      {lastScmSync.lastSyncAt} ({lastScmSync.lastSyncSummary})
                    </span>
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
            </div>

            {scmSyncSuccess && (
              <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{scmSyncSuccess}</span>
              </div>
            )}

            {/* DROPZONE CARD */}
            <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setScmSyncMode('fixtures');
                      setScmPreview(null);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                      scmSyncMode === 'fixtures'
                        ? 'bg-yellow-400 text-slate-950'
                        : 'bg-[#091426] text-slate-300 border border-slate-700'
                    }`}
                  >
                    1. SCM Fixture List CSV
                  </button>
                  <button
                    onClick={() => {
                      setScmSyncMode('duties');
                      setScmPreview(null);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                      scmSyncMode === 'duties'
                        ? 'bg-yellow-400 text-slate-950'
                        : 'bg-[#091426] text-slate-300 border border-slate-700'
                    }`}
                  >
                    2. SCM Upcoming Duty Roster CSV
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const sample =
                      scmSyncMode === 'fixtures'
                        ? SAMPLE_SCM_FIXTURES_CSV
                        : SAMPLE_SCM_DUTIES_CSV;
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
                  <span className="text-sm font-bold text-white">
                    Drop SCM CSV File or Click to Browse
                  </span>
                  <span className="text-xs text-slate-400 mt-1">
                    {scmSyncMode === 'fixtures'
                      ? 'Expected columns: Event Name, Dates, Session, Class, Expected Boats, Race Officer, Safety Lead'
                      : 'Expected columns: Date, Session, Event Name, Duty Role, Volunteer Name, Email'}
                  </span>
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>

                <div className="lg:col-span-2 flex flex-col justify-between space-y-2">
                  <textarea
                    rows={5}
                    placeholder="Or paste raw CSV text directly from Kirsty's SCM export..."
                    value={scmCsvText}
                    onChange={(e) => setScmCsvText(e.target.value)}
                    className="w-full flex-1 bg-[#091426] border border-slate-700 rounded-xl p-3 text-xs font-mono text-slate-200"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      disabled={!scmCsvText.trim()}
                      onClick={() => buildScmDiffPreview(scmCsvText, scmSyncMode)}
                      className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-extrabold text-xs flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Parse &amp; Preview Diff Before Sync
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
                          <span className="font-extrabold text-yellow-400 uppercase">
                            Sync Diff Preview:
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                            + {scmPreview.newCount} New
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                            ~ {scmPreview.updateCount} Updated
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400 font-bold">
                            = {scmPreview.unchangedCount} Unchanged
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setScmPreview(null)}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-bold"
                          >
                            Discard
                          </button>
                          <button
                            disabled={!can.manageScmSync}
                            onClick={handleCommitScmSync}
                            className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 text-xs font-extrabold flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Confirm &amp; Commit Sync to Firestore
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
                              <th className="py-2 px-3">
                                {scmPreview.mode === 'fixtures'
                                  ? 'Auto Resource Template Applied'
                                  : 'Duty Role & Official'}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/70">
                            {scmPreview.items.map((row, idx) => (
                              <tr key={idx}>
                                <td className="py-2 px-3">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                      row.action === 'new'
                                        ? 'bg-emerald-500/20 text-emerald-300'
                                        : row.action === 'update'
                                        ? 'bg-amber-500/20 text-amber-300'
                                        : 'bg-slate-800 text-slate-400'
                                    }`}
                                  >
                                    {row.action}
                                  </span>
                                </td>
                                <td className="py-2 px-3 text-slate-300">
                                  {scmPreview.mode === 'fixtures' ? row.proposedDates : row.date} (
                                  {row.sessionSlot || row.session})
                                </td>
                                <td className="py-2 px-3 font-bold text-white">
                                  {scmPreview.mode === 'fixtures' ? row.title : row.eventName}
                                </td>
                                <td className="py-2 px-3 text-sky-300">
                                  {scmPreview.mode === 'fixtures'
                                    ? row.templateMatched
                                    : `${row.dutyRole}: ${row.volunteerName}`}
                                </td>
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

            {dutyRosters.length > 0 && (
              <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
                <h3 className="text-base font-bold text-sky-400">
                  Synced Upcoming Duty Officials ({dutyRosters.length} Rostered Slots — Action Links
                  in <code>rsc_event_control</code>)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  {dutyRosters.map((d) => (
                    <div
                      key={d.id}
                      className="p-3 rounded-xl bg-[#091426] border border-slate-800 space-y-1"
                    >
                      <span className="text-[11px] font-bold text-yellow-400 uppercase block">
                        {d.date} ({d.session}) • {d.dutyRole}
                      </span>
                      <p className="font-bold text-white text-sm">{d.volunteerName}</p>
                      <p className="text-slate-400">{d.eventName}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* DEFAULT RESOURCE TEMPLATES FOR RECURRING SCM FIXTURES */}
            <div className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
              <div>
                <h3 className="text-base font-bold text-yellow-400">
                  Default Resource Templates for Recurring SCM Fixtures
                </h3>
                <p className="text-xs text-slate-400">
                  When Kirsty uploads an SCM Fixture CSV, any event matching a keyword below
                  automatically reserves its default boats and facilities on the Busyness Matrix.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {scmTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="p-3.5 rounded-xl bg-[#091426] border border-slate-800 flex flex-col justify-between space-y-2 text-xs"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded bg-yellow-400/15 text-yellow-300 font-bold">
                          Keyword: &ldquo;{tpl.keyword}&rdquo;
                        </span>
                        {can.manageScmSync && (
                          <button
                            onClick={() => handleRemoveScmTemplate(tpl.id)}
                            className="text-slate-500 hover:text-rose-400"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="font-bold text-white mt-1.5">{tpl.label}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {(tpl.resourceIds || []).map((rid) => {
                          const rObj = resources.find((r) => r.id === rid);
                          return (
                            <span
                              key={rid}
                              className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px]"
                            >
                              {rObj ? rObj.name : rid}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {can.manageScmSync && (
                <form
                  onSubmit={handleAddScmTemplate}
                  className="pt-3 border-t border-slate-800 space-y-3 text-xs"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      required
                      placeholder="Match Keyword (e.g. Junior Week)"
                      value={newTplKeyword}
                      onChange={(e) => setNewTplKeyword(e.target.value)}
                      className="bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white"
                    />
                    <input
                      required
                      placeholder="Template Name (e.g. Junior Week Fleet)"
                      value={newTplLabel}
                      onChange={(e) => setNewTplLabel(e.target.value)}
                      className="bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white"
                    />
                    <button
                      type="submit"
                      className="bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold rounded-lg px-4 py-2"
                    >
                      + Save Auto-Template Rule
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {resources.map((res) => {
                      const active = newTplResources.includes(res.id);
                      return (
                        <button
                          type="button"
                          key={res.id}
                          onClick={() =>
                            setNewTplResources(
                              active
                                ? newTplResources.filter((id) => id !== res.id)
                                : [...newTplResources, res.id]
                            )
                          }
                          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                            active
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-[#091426] text-slate-400 border-slate-700'
                          }`}
                        >
                          {active ? '✓ ' : '+ '}
                          {res.name}
                        </button>
                      );
                    })}
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 5: BREAK-EVEN & P&L CALCULATOR                                  */}
        {/* =================================================================== */}
        {activeTab === 'finance' && selectedEvent && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Event Financial &amp; Break-Even Model
                </h2>
                <p className="text-sm text-slate-400">
                  Live P&amp;L modelling synced to Cloud Firestore.
                </p>
              </div>
              <select
                value={selectedEvent.id}
                onChange={(e) => setSelectedEventId(e.target.value)}
                className="bg-[#0E1E36] border border-slate-700 text-white text-sm rounded-xl px-3.5 py-2 font-semibold"
              >
                {events.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {ev.title}
                  </option>
                ))}
              </select>
            </div>

            {(() => {
              const pnl = calcPnL(selectedEvent);
              const f = selectedEvent.financials || {};
              const updateFin = async (field, val) => {
                await updateDoc(doc(db, 'rsc_open_events', selectedEvent.id), {
                  financials: { ...f, [field]: Number(val) || 0 },
                });
              };

              return (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  <div className="lg:col-span-2 bg-[#0E1E36] border border-slate-800 rounded-2xl p-5 space-y-4">
                    <h3 className="text-base font-bold text-yellow-400">
                      Revenue &amp; Cost Assumptions ({selectedEvent.expectedBoats} Expected Boats)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Entry Fee per Boat (£)
                        </label>
                        <input
                          type="number"
                          value={f.entryFeePerBoat || 0}
                          onChange={(e) => updateFin('entryFeePerBoat', e.target.value)}
                          className="w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Net Bar &amp; Galley Contribution (£)
                        </label>
                        <input
                          type="number"
                          value={f.barCateringNet || 0}
                          onChange={(e) => updateFin('barCateringNet', e.target.value)}
                          className="w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Sponsorship / Class Grant (£)
                        </label>
                        <input
                          type="number"
                          value={f.sponsorIncome || 0}
                          onChange={(e) => updateFin('sponsorIncome', e.target.value)}
                          className="w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Safety Boats &amp; Fuel Cost (£)
                        </label>
                        <input
                          type="number"
                          value={f.safetyFuelCost || 0}
                          onChange={(e) => updateFin('safetyFuelCost', e.target.value)}
                          className="w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Race Management &amp; Marks (£)
                        </label>
                        <input
                          type="number"
                          value={f.raceMgmtCost || 0}
                          onChange={(e) => updateFin('raceMgmtCost', e.target.value)}
                          className="w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Admin, Trophies &amp; Overheads (£)
                        </label>
                        <input
                          type="number"
                          value={f.adminOverheads || 0}
                          onChange={(e) => updateFin('adminOverheads', e.target.value)}
                          className="w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white font-semibold"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#0E1E36] border border-yellow-400/30 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                    <div className="space-y-3">
                      <h3 className="text-base font-bold text-white">Projected P&amp;L Summary</h3>
                      <div className="flex justify-between text-sm py-1.5 border-b border-slate-800">
                        <span className="text-slate-400">Entry Fee Revenue</span>
                        <span className="font-semibold text-white">
                          £{pnl.entryRev.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm py-1.5 border-b border-slate-800">
                        <span className="text-slate-400">Total Gross Income</span>
                        <span className="font-semibold text-sky-300">
                          £{pnl.totalIncome.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm py-1.5 border-b border-slate-800">
                        <span className="text-slate-400">Direct Event Costs</span>
                        <span className="font-semibold text-rose-300">
                          -£{pnl.totalCost.toLocaleString()}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-[#091426] border border-slate-800">
                        <span className="text-xs text-slate-400 block">
                          Projected Net Club Surplus
                        </span>
                        <span
                          className={`text-2xl font-extrabold ${
                            pnl.netSurplus >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          £{pnl.netSurplus.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-yellow-400/10 border border-yellow-400/30">
                      <span className="text-xs text-yellow-200 block">Break-Even Boat Count</span>
                      <span className="text-xl font-extrabold text-yellow-400">
                        {pnl.breakEvenBoats} Boats Required
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 6: DW COXSWAIN & RACE OFFICER POOL                              */}
        {/* =================================================================== */}
        {activeTab === 'pool' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white">
                  DW Coxswain &amp; Race Officer Pool
                </h2>
                <p className="text-sm text-slate-400">
                  UK GDPR Minimised Roster: Stores role, RYA qualification, availability &amp;
                  contact number only.
                </p>
              </div>
              {can.managePool && (
                <button
                  onClick={() => setShowAddVol(!showAddVol)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-sm shadow"
                >
                  <Plus className="w-4 h-4" />
                  {showAddVol ? 'Cancel' : 'Add Volunteer'}
                </button>
              )}
            </div>

            {showAddVol && can.managePool && (
              <form
                onSubmit={handleSaveNewVolunteer}
                className="bg-[#0E1E36] border border-yellow-400/40 rounded-2xl p-5 space-y-4"
              >
                <h3 className="text-base font-bold text-yellow-400">
                  Add to DW Coxswain / RO Pool
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-sm">
                  <input
                    required
                    placeholder="Full Name (e.g. Ian Walker)"
                    value={volForm.name}
                    onChange={(e) => setVolForm({ ...volForm, name: e.target.value })}
                    className="bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white"
                  />
                  <select
                    value={volForm.role}
                    onChange={(e) => setVolForm({ ...volForm, role: e.target.value })}
                    className="bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="DW Coxswain">DW Coxswain</option>
                    <option value="Race Officer">Race Officer</option>
                    <option value="Both (RO & DW Coxswain)">Both (RO &amp; DW Coxswain)</option>
                  </select>
                  <input
                    placeholder="Qualification (e.g. RYA Safety Boat)"
                    value={volForm.qualification}
                    onChange={(e) => setVolForm({ ...volForm, qualification: e.target.value })}
                    className="bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white"
                  />
                  <input
                    placeholder="Availability Notes"
                    value={volForm.availability}
                    onChange={(e) => setVolForm({ ...volForm, availability: e.target.value })}
                    className="bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white"
                  />
                  <input
                    placeholder="Mobile / Contact Number"
                    value={volForm.phone}
                    onChange={(e) => setVolForm({ ...volForm, phone: e.target.value })}
                    className="bg-[#091426] border border-slate-700 rounded-lg px-3 py-2 text-white"
                  />
                  <button
                    type="submit"
                    className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg px-4 py-2"
                  >
                    Save Volunteer
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {volunteers.map((vol) => {
                const isEditing = editingVolId === vol.id;

                return (
                  <div
                    key={vol.id}
                    className="bg-[#0E1E36] border border-slate-800 rounded-2xl p-4 shadow space-y-3"
                  >
                    {isEditing ? (
                      <div className="space-y-2.5 text-sm">
                        <input
                          value={volForm.name}
                          onChange={(e) => setVolForm({ ...volForm, name: e.target.value })}
                          className="w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-1.5 text-white font-bold"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={volForm.role}
                            onChange={(e) => setVolForm({ ...volForm, role: e.target.value })}
                            className="bg-[#091426] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs"
                          >
                            <option value="DW Coxswain">DW Coxswain</option>
                            <option value="Race Officer">Race Officer</option>
                            <option value="Both (RO & DW Coxswain)">
                              Both (RO &amp; DW Coxswain)
                            </option>
                          </select>
                          <input
                            value={volForm.phone}
                            onChange={(e) => setVolForm({ ...volForm, phone: e.target.value })}
                            placeholder="Phone"
                            className="bg-[#091426] border border-slate-700 rounded-lg px-2.5 py-1.5 text-white text-xs"
                          />
                        </div>
                        <input
                          value={volForm.qualification}
                          onChange={(e) =>
                            setVolForm({ ...volForm, qualification: e.target.value })
                          }
                          placeholder="Qualifications"
                          className="w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-1.5 text-white text-xs"
                        />
                        <input
                          value={volForm.availability}
                          onChange={(e) =>
                            setVolForm({ ...volForm, availability: e.target.value })
                          }
                          placeholder="Availability"
                          className="w-full bg-[#091426] border border-slate-700 rounded-lg px-3 py-1.5 text-white text-xs"
                        />
                        <div className="flex justify-end gap-2 pt-1">
                          <button
                            onClick={() => setEditingVolId(null)}
                            className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleUpdateVolunteer(vol.id)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold flex items-center gap-1"
                          >
                            <Save className="w-3.5 h-3.5" /> Save Changes
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30 mb-1">
                              {vol.role}
                            </span>
                            <h3 className="text-base font-bold text-white">{vol.name}</h3>
                            <p className="text-xs text-slate-300 mt-0.5">{vol.qualification}</p>
                          </div>
                          {can.managePool && (
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => startEditVolunteer(vol)}
                                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-yellow-400"
                                title="Edit Volunteer"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteVolunteer(vol.id)}
                                className="p-2 rounded-lg bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white"
                                title="Remove Volunteer (UK GDPR Right to Erasure)"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>
                        <div className="text-xs text-slate-400 flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
                          <span>{vol.availability}</span>
                          {vol.phone && (
                            <span className="text-slate-300 font-medium">{vol.phone}</span>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* TAB 7: FULL RSC WEBSITE OPEN EVENT REQUEST FORM (+ ASSET REQUESTS)  */}
        {/* =================================================================== */}
        {activeTab === 'request' && (
          <div className="max-w-3xl mx-auto bg-[#0E1E36] border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-yellow-400">
                Redirected SCM / Website Intake
              </span>
              <h2 className="text-xl font-bold text-white mt-0.5">
                RSC — Open Event Request Form
              </h2>
            </div>

            {requestSubmitted ? (
              <div className="p-6 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <p className="text-base font-bold text-white">Event Request Logged in Firestore!</p>
                <p className="text-xs text-slate-300">
                  Routing to Open Team Initial Review &amp; Busyness Matrix...
                </p>
              </div>
            ) : (
              <form onSubmit={handleCreateEventRequest} className="space-y-5 text-sm">
                <div className="space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-sky-400">
                    1. Organiser &amp; Class Details
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Name of Organiser *
                      </label>
                      <input
                        required
                        placeholder="Full name"
                        value={requestForm.organiserName}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, organiserName: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Contact Email / Phone Number *
                      </label>
                      <input
                        required
                        placeholder="email@class.org / 07700..."
                        value={requestForm.contactEmail}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, contactEmail: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Which Class are you representing? *
                      </label>
                      <input
                        required
                        placeholder="e.g. Solo, RS Aero, Fireball"
                        value={requestForm.classAssoc}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, classAssoc: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Position within Class / Association *
                      </label>
                      <input
                        required
                        placeholder="e.g. Fixtures Secretary, Class Chair"
                        value={requestForm.organiserPosition}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, organiserPosition: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-yellow-400">
                    2. Event Dates, Fleet Size &amp; Rutland Member Support
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Name of Event you wish to hold at RSC *
                      </label>
                      <input
                        required
                        placeholder="e.g. UK National Championships 2027"
                        value={requestForm.title}
                        onChange={(e) => setRequestForm({ ...requestForm, title: e.target.value })}
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Preferred Date / Date Options *
                      </label>
                      <input
                        required
                        placeholder="e.g. 12–13 June 2027 (or 19–20 June)"
                        value={requestForm.proposedDates}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, proposedDates: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Session Window
                      </label>
                      <select
                        value={requestForm.sessionSlot}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, sessionSlot: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white"
                      >
                        <option value="All Day">All Day / Full Weekend</option>
                        <option value="AM">Morning Session (AM)</option>
                        <option value="PM">Afternoon Session (PM)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Estimated Number of Boats *
                      </label>
                      <input
                        type="number"
                        required
                        value={requestForm.expectedBoats}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, expectedBoats: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2.5 text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-yellow-300 mb-1">
                        Rutland Member Supporting Event (Coordinator) *
                      </label>
                      <input
                        required
                        placeholder="Name of Rutland SC member sponsor"
                        value={requestForm.memberCoordinator}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, memberCoordinator: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-yellow-400/50 rounded-xl px-3.5 py-2.5 text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-yellow-400">
                    Initial Club Boats &amp; Facilities Requested (Feeds Busyness Matrix)
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {resources.map((res) => {
                      const selected = (requestForm.requestedResourceIds || []).includes(res.id);
                      return (
                        <button
                          type="button"
                          key={res.id}
                          onClick={() => toggleRequestedResource(res.id)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                            selected
                              ? 'bg-yellow-400 text-slate-950 border-yellow-300'
                              : 'bg-[#091426] text-slate-300 border-slate-700 hover:border-slate-500'
                          }`}
                        >
                          {selected ? '✓ ' : '+ '}
                          {res.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    3. Race Organisation &amp; On-Water Support
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Fleet or Handicap Event?
                      </label>
                      <select
                        value={requestForm.raceFormat}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, raceFormat: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                      >
                        <option value="Fleet">Fleet</option>
                        <option value="Handicap">Handicap</option>
                        <option value="Mix">Mix</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Bringing a Race Officer?
                      </label>
                      <select
                        value={requestForm.bringRaceOfficer}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, bringRaceOfficer: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                        <option value="Maybe">Maybe</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Bringing RIBs to Support?
                      </label>
                      <select
                        value={requestForm.bringRibs}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, bringRibs: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                        <option value="Maybe">Maybe</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Able to Provide Helpers?
                      </label>
                      <select
                        value={requestForm.volunteerHelpers}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, volunteerHelpers: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                      >
                        <option value="No">No</option>
                        <option value="1-5">1-5</option>
                        <option value="5+">5+</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Willing to Share with Another Fleet?
                      </label>
                      <select
                        value={requestForm.willingToShare}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, willingToShare: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                        <option value="Maybe">Maybe</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Collect Entries &amp; Registration?
                      </label>
                      <select
                        value={requestForm.handleEntriesRegistration}
                        onChange={(e) =>
                          setRequestForm({
                            ...requestForm,
                            handleEntriesRegistration: e.target.value,
                          })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                        <option value="Maybe">Maybe</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Need Club to Process Results?
                      </label>
                      <select
                        value={requestForm.needClubResults}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, needClubResults: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Restrictions on Who Can Enter?
                      </label>
                      <select
                        value={requestForm.entryRestrictions}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, entryRestrictions: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Waive Restrictions for RSC Members?
                      </label>
                      <select
                        value={requestForm.waiveRestrictionsForRsc}
                        onChange={(e) =>
                          setRequestForm({
                            ...requestForm,
                            waiveRestrictionsForRsc: e.target.value,
                          })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                        <option value="Maybe">Maybe</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-slate-800">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    4. Catering, Accommodation &amp; Intake Channel
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Wish to Eat at the Club on an Evening? *
                      </label>
                      <select
                        value={requestForm.eveningDining}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, eveningDining: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                      >
                        <option value="Yes - would like to explore a sit down dinner">
                          Yes - would like to explore a sit down dinner
                        </option>
                        <option value="Yes - some may choose to eat there but no formal meal required">
                          Yes - some may choose to eat there but no formal meal required
                        </option>
                        <option value="No - we would prefer to go to another venue">
                          No - we would prefer to go to another venue
                        </option>
                        <option value="Unsure at this time">Unsure at this time</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Interest in Club or Camping Accommodation?
                      </label>
                      <select
                        value={requestForm.accommodationChoice}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, accommodationChoice: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                      >
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    {requestForm.accommodationChoice === 'Other' && (
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-slate-300 mb-1">
                          Accommodation Details (Other)
                        </label>
                        <input
                          placeholder="Specify campervan / motorhome / local accommodation notes"
                          value={requestForm.accommodationOther}
                          onChange={(e) =>
                            setRequestForm({ ...requestForm, accommodationOther: e.target.value })
                          }
                          className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2 text-white text-xs"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Submission Channel
                      </label>
                      <select
                        value={requestForm.sourceChannel}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, sourceChannel: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                      >
                        <option value="Redirected SCM Request Link">
                          Redirected SCM &quot;Request Event&quot; Link
                        </option>
                        <option value="RSC Website">Request for Open Event — via RSC Website</option>
                        <option value="Committee Member">
                          Request for Open Event — Committee Member
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">
                        Est. Entry Fee per Boat (£)
                      </label>
                      <input
                        type="number"
                        value={requestForm.entryFeePerBoat}
                        onChange={(e) =>
                          setRequestForm({ ...requestForm, entryFeePerBoat: e.target.value })
                        }
                        className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2 text-white text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Additional Committee / Facility Notes
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Any extra context for Open Team, Race Org, Facilities or Coxswains..."
                    value={requestForm.notes}
                    onChange={(e) => setRequestForm({ ...requestForm, notes: e.target.value })}
                    className="w-full bg-[#091426] border border-slate-700 rounded-xl px-3.5 py-2 text-white text-xs"
                  />
                </div>

                <div className="p-3.5 rounded-xl bg-[#091426] border border-slate-700/80 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                    <ShieldCheck className="w-4 h-4" />
                    <span>UK GDPR &amp; Rutland Sailing Club Data Privacy Notice</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Personal contact details submitted in this form are processed by Rutland Sailing
                    Club solely for evaluating and administering Open Event applications in
                    accordance with UK GDPR and the Club Privacy Policy, and are redacted once the
                    event concludes.
                  </p>
                  <label className="flex items-start gap-2 pt-1 cursor-pointer">
                    <input
                      type="checkbox"
                      required
                      checked={requestForm.gdprAccepted}
                      onChange={(e) =>
                        setRequestForm({ ...requestForm, gdprAccepted: e.target.checked })
                      }
                      className="mt-0.5 rounded border-slate-600 text-yellow-400 focus:ring-yellow-400"
                    />
                    <span className="text-xs font-semibold text-slate-200">
                      I confirm the Class Organiser has consented to sharing their contact details
                      with the RSC Open Team and Sailing Committee. *
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold text-sm shadow-lg flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  Submit Open Event Request to Pipeline
                </button>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}