// Initial Seed Data for Som YOGYM CRM & Analytics Platform
// STRICT RULE COMPLIANCE: ZERO PAYMENT DATA / ZERO PAYMENT LOGIC
// PRODUCTION CONFIGURATION: ZERO MOCK MEMBERS, ZERO MOCK ATTENDANCE

export const SYSTEM_CONFIG = {
  businessName: "Som YOGYM",
  tagline: "The Bench Of Fitness",
  businessPhone: "7019292002", // The official notification sender phone
  formattedBusinessPhone: "+91 70192 92002",
  ownerPhone: "8618484882", // The owner's WhatsApp number receiving alerts
  formattedOwnerPhone: "+91 86184 84882",
  location: "Som YOGYM Flagship Studio, 80 Feet Road, Mysuru",
  workingHours: "05:30 AM - 10:30 PM (Mon-Sat) | 07:00 AM - 01:00 PM (Sun)",
  logoUrl: "/yogym-logo.png",
  apiVersion: "Meta WhatsApp Cloud API v19.0",
  apiStatus: "Connected & Verified (Green Badge)"
};

// Zero Mock Members - Clean Production Slate
export const INITIAL_MEMBERS = [];

export const INITIAL_EVENTS = [
  {
    id: "evt-01",
    title: "International Yoga & Tibetan Sound Bath Evening",
    category: "Yoga & Mindfulness",
    date: "2026-10-04",
    time: "05:30 PM - 07:30 PM",
    venue: "Som YOGYM Grand Yoga Shala",
    instructor: "Lead Yoga Guru",
    capacity: 45,
    registeredCount: 0,
    attendees: [],
    status: "Open",
    description: "An immersive evening featuring 90 minutes of restorative Yin Yoga coupled with resonant Tibetan singing bowls for deep cellular rejuvenation.",
    broadcastTemplate: "*Som YOGYM Special Event Alert*\n\nJoin us for the *International Yoga & Tibetan Sound Bath Evening*!\n\nDate: Sunday, 04-Oct-2026\nTime: 05:30 PM - 07:30 PM\nVenue: Som YOGYM Grand Yoga Shala\n\nComplimentary for all active Yoga & Hybrid members. Reserve your mat slot today via WhatsApp!"
  },
  {
    id: "evt-02",
    title: "YOGYM Annual Bench Press Championship 2026",
    category: "Gym & Strength",
    date: "2026-10-18",
    time: "09:00 AM - 01:00 PM",
    venue: "Som YOGYM Heavy Iron Zone",
    instructor: "Master Som (Head Coach)",
    capacity: 30,
    registeredCount: 0,
    attendees: [],
    status: "Open",
    description: "Our signature annual bench press tournament! Compete across weight divisions for the prestigious Som YOGYM Golden Bench Trophy.",
    broadcastTemplate: "*THE BENCH OF FITNESS CHAMPIONSHIP 2026*\n\nSom YOGYM presents our premier annual Bench Press Showdown!\n\nDate: 18-Oct-2026\nTime: 09:00 AM\nVenue: Som YOGYM Iron Zone\nTested Rules: 3 Attempts, Strict Pause, Master Som Judging\n\nShow your strength! Reply *BENCH* to register your slot."
  },
  {
    id: "evt-03",
    title: "Pranayama & Breathwork Masterclass for Lung Capacity",
    category: "Yoga",
    date: "2026-10-11",
    time: "06:30 AM - 08:00 AM",
    venue: "Som YOGYM Terrace Garden",
    instructor: "Yoga Instructor",
    capacity: 50,
    registeredCount: 0,
    attendees: [],
    status: "Open",
    description: "Learn ancient breath control techniques: Kapalabhati, Bhastrika, and Nadi Shodhana to expand VO2 max and eliminate mental fatigue.",
    broadcastTemplate: "*Sunrise Breathwork Masterclass*\n\nMaster the power of pure oxygen at Som YOGYM Terrace!\n\nDate: 11-Oct-2026\nTime: 06:30 AM - 08:00 AM\n\nBoost endurance and lung capacity. Open to all members."
  }
];

export const INITIAL_OFFERS = [
  {
    id: "off-01",
    title: "Festive Pre-Season Renewal Privilege",
    code: "YOGYM-RENEW-BONUS",
    program: "All Programs (Gym / Yoga / Hybrid)",
    validUntil: "2026-10-15",
    description: "Renew your 6-Month or 12-Month subscription before expiry and receive 15 extra complimentary workout days added to your account.",
    targetAudience: "Expiring within 14 Days",
    broadcastMessage: "*EXCLUSIVE MEMBER PRIVILEGE*\n\nDear Member, renew your Som YOGYM plan this week and get *15 Extra Complimentary Days* added immediately to your subscription!\n\nKeep your streak unbroken. Reply *RENEW* to lock in your extension with Master Som."
  },
  {
    id: "off-02",
    title: "Dual Discipline Hybrid Upgrade Month",
    code: "HYBRID-UPGRADE",
    program: "Hybrid Combo",
    validUntil: "2026-10-31",
    description: "Exclusive for single-discipline Gym or Yoga members: Upgrade to our Hybrid Pass (Full Gym Floor + Daily Yoga Studio) with priority trainer assessment.",
    targetAudience: "Gym Only & Yoga Only Members",
    broadcastMessage: "*UPGRADE TO DUAL FITNESS*\n\nCombine the raw power of the Gym with the fluidity and inner peace of Yoga!\n\nUpgrade your current single plan to *Som YOGYM Hybrid Pass* this month. Experience complete holistic fitness under one roof."
  },
  {
    id: "off-03",
    title: "Workout Buddy Pass Week",
    code: "BUDDY-PASS",
    program: "All Programs",
    validUntil: "2026-10-07",
    description: "Active members can bring one workout partner or yoga companion for 3 complimentary guest sessions this week.",
    targetAudience: "All Active Members",
    broadcastMessage: "*BRING A WORKOUT BUDDY TO SOM YOGYM*\n\nFitness is better together! As an active member, you are invited to bring a friend, family member, or colleague for 3 free guest passes this week.\n\nShow them why Som YOGYM is The Bench Of Fitness!"
  }
];

export const WHATSAPP_TEMPLATES = [
  {
    id: "tpl-01",
    title: "Welcome & Subscription Activated",
    category: "Subscription Onboarding",
    trigger: "Automatic on new member registration or plan start",
    content: "Namaste {{name}}!\n\nWelcome to *Som YOGYM - The Bench Of Fitness*! Your {{duration}} {{program}} subscription is now active from {{start_date}} to {{end_date}}.\n\nStudio: 80ft Road, Mysuru\nGym Desk: +91 70192 92002\nHead Coach: Master Som\n\nWe are committed to your fitness journey. Let's achieve greatness together!",
    variables: ["name", "duration", "program", "start_date", "end_date"]
  },
  {
    id: "tpl-02",
    title: "7-Day Expiry Notice",
    category: "Expiry Alerts",
    trigger: "Automatic 7 days before subscription end date",
    content: "Namaste {{name}}!\n\nYour *Som YOGYM* {{program}} subscription will complete in *7 days* on *{{end_date}}*.\n\nDon't let your hard-earned progress pause. Speak with our front desk or reply to this message to continue your daily training unbroken.\n\nSom YOGYM Desk: +91 70192 92002",
    variables: ["name", "program", "end_date"]
  },
  {
    id: "tpl-03",
    title: "3-Day Urgent Expiry Notice",
    category: "Expiry Alerts",
    trigger: "Automatic 3 days before subscription end date",
    content: "Hi {{name}}!\n\nOnly *3 days remaining* on your Som YOGYM {{program}} membership (Expires on {{end_date}}).\n\nTo retain your regular batch timing, locker facility, and trainer schedule, let us know your preferred renewal duration today!\n\nReply *RENEW* or call us at +91 70192 92002.",
    variables: ["name", "program", "end_date"]
  },
  {
    id: "tpl-04",
    title: "Expiry Day Final Alert",
    category: "Expiry Alerts",
    trigger: "Automatic on the day of expiry",
    content: "Dear {{name}},\n\nToday (*{{end_date}}*) is the *last day* of your active Som YOGYM subscription.\n\nIt has been a pleasure having you train with us. Visit reception today to renew and maintain your spot without interruption.\n\nWarm regards,\n*Som YOGYM Management*",
    variables: ["name", "end_date"]
  },
  {
    id: "tpl-05",
    title: "Grace Period Courtesy Reminder",
    category: "Retention & Win-Back",
    trigger: "Automatic 2 days after plan expiry",
    content: "Pranam {{name}}\n\nYour Som YOGYM subscription ended on {{end_date}}, but we have reserved your slot in our *3-Day Grace Window*.\n\nWe miss seeing you in the studio! Renew within 48 hours to preserve your consecutive attendance record.",
    variables: ["name", "end_date"]
  },
  {
    id: "tpl-06",
    title: "Subscription Renewal Confirmation",
    category: "Subscription Lifecycle",
    trigger: "Automatic on plan renewal extension",
    content: "Thank you {{name}}!\n\nYour *Som YOGYM {{program}}* subscription has been successfully renewed for *{{duration}}*!\n\nNew End Date: *{{new_end_date}}*\nYour dedication inspires the whole community.\n\nSee you at your next session!\n*Som YOGYM - The Bench Of Fitness*",
    variables: ["name", "program", "duration", "new_end_date"]
  },
  {
    id: "tpl-07",
    title: "Birthday Celebration Wishes",
    category: "Greetings & Relationship",
    trigger: "Automatic on member birthday",
    content: "Happy Birthday {{name}}!\n\nWishing you boundless energy, radiant health, and immense strength on your special day from the entire team at *Som YOGYM*.\n\nEnjoy your celebration, and we look forward to powering your fitness all year round!",
    variables: ["name"]
  }
];

export const STAFF_MEMBERS = [
  {
    id: "STF-01",
    name: "Master Som",
    role: "Owner / Super Admin",
    roleType: "owner",
    phone: "8618484882",
    email: "sowmyabhumi@gmail.com",
    aliases: ["sowmyabhumi@gamil.com", "som@yogym.in", "som"],
    specialization: "Superior Business Management, Strength & Overall Gym Direction",
    joinedDate: "2020-01-01",
    status: "Active",
    canViewAnalytics: true,
    canSendBroadcasts: true,
    canConfigureApi: true
  },
  {
    id: "STF-02",
    name: "Gym Desk",
    role: "Gym Desk Administrator",
    roleType: "staff",
    phone: "7019292002",
    email: "yogymclub@gmail.com",
    aliases: ["desk@yogym.in", "desk"],
    specialization: "Official WhatsApp Desk, Check-In Terminal & Subscription Operations",
    joinedDate: "2022-01-01",
    status: "Active",
    canViewAnalytics: false,
    canSendBroadcasts: true,
    canConfigureApi: false
  },
  {
    id: "STF-03",
    name: "Tech Co-Admin",
    role: "Technical Co-Admin",
    roleType: "owner",
    phone: "9483512676",
    email: "akshayakshay.k12333@gmail.com",
    aliases: ["admin@yogym.in", "akshay", "admin"],
    specialization: "Full WhatsApp CRM, Mass Broadcasting, Analytics & System Governance",
    joinedDate: "2023-01-01",
    status: "Active",
    canViewAnalytics: true,
    canSendBroadcasts: true,
    canConfigureApi: true
  }
];

// Historical Monthly Analytics Data (Strictly member counts, subscription tenures, retention %, churn %, gym vs yoga - 0 payments!)
export const HISTORICAL_ANALYTICS = [
  { month: "Oct 2025", totalActive: 142, gymActive: 82, yogaActive: 44, hybridActive: 16, renewals: 38, newJoins: 22, churned: 5, retentionRate: 88.4 },
  { month: "Nov 2025", totalActive: 154, gymActive: 88, yogaActive: 48, hybridActive: 18, renewals: 42, newJoins: 20, churned: 8, retentionRate: 84.0 },
  { month: "Dec 2025", totalActive: 159, gymActive: 90, yogaActive: 50, hybridActive: 19, renewals: 39, newJoins: 16, churned: 11, retentionRate: 78.0 },
  { month: "Jan 2026", totalActive: 198, gymActive: 110, yogaActive: 62, hybridActive: 26, renewals: 52, newJoins: 55, churned: 6, retentionRate: 89.6 },
  { month: "Feb 2026", totalActive: 205, gymActive: 114, yogaActive: 64, hybridActive: 27, renewals: 49, newJoins: 19, churned: 12, retentionRate: 80.3 },
  { month: "Mar 2026", totalActive: 212, gymActive: 118, yogaActive: 66, hybridActive: 28, renewals: 54, newJoins: 21, churned: 14, retentionRate: 79.4 },
  { month: "Apr 2026", totalActive: 228, gymActive: 126, yogaActive: 71, hybridActive: 31, renewals: 58, newJoins: 29, churned: 13, retentionRate: 81.7 },
  { month: "May 2026", totalActive: 236, gymActive: 130, yogaActive: 74, hybridActive: 32, renewals: 62, newJoins: 24, churned: 16, retentionRate: 79.5 },
  { month: "Jun 2026", totalActive: 245, gymActive: 132, yogaActive: 79, hybridActive: 34, renewals: 65, newJoins: 26, churned: 17, retentionRate: 79.3 },
  { month: "Jul 2026", totalActive: 240, gymActive: 130, yogaActive: 76, hybridActive: 34, renewals: 59, newJoins: 15, churned: 20, retentionRate: 74.7 },
  { month: "Aug 2026", totalActive: 248, gymActive: 134, yogaActive: 79, hybridActive: 35, renewals: 67, newJoins: 23, churned: 15, retentionRate: 81.7 },
  { month: "Sep 2026", totalActive: 258, gymActive: 138, yogaActive: 83, hybridActive: 37, renewals: 72, newJoins: 28, churned: 18, retentionRate: 80.0 }
];

export const SEASONALITY_INSIGHTS = [
  {
    period: "January - New Year Surge",
    impact: "+35% Joinee Spike",
    gymTrend: "High Gym Surge",
    yogaTrend: "Moderate Yoga Rise",
    recommendation: "Run morning onboarding batches and send motivational WhatsApp workout accountability digests."
  },
  {
    period: "April - May - Pre-Summer Fitness Drive",
    impact: "+22% Membership Surge",
    gymTrend: "High Hypertrophy Focus",
    yogaTrend: "High Sunrise Yoga Demand",
    recommendation: "Promote Hybrid pass (Gym + Yoga) to capture both strength and mobility enthusiasts."
  },
  {
    period: "June - International Yoga Month",
    impact: "+40% Yoga Trial Inquiries",
    gymTrend: "Stable",
    yogaTrend: "Peak Yoga Registrations",
    recommendation: "Host rooftop sound healing masterclasses and broadcast complimentary companion passes."
  },
  {
    period: "July - August - Monsoon Transition",
    impact: "-8% Attendance Dip (Rainy mornings)",
    gymTrend: "Slight Morning Drop",
    yogaTrend: "Evening Sessions Rise",
    recommendation: "Deploy WhatsApp attendance check-ins and indoor wellness challenges."
  },
  {
    period: "October - November - Festival & Post-Diwali Revival",
    impact: "+28% Renewal & Detox Surge",
    gymTrend: "Post-Festive Heavy Training",
    yogaTrend: "Detox & Pranayama Surges",
    recommendation: "Send early renewal privilege broadcasts with 15-day complimentary extensions."
  }
];

// Zero Mock Attendance - Clean Production Slate
export const INITIAL_ATTENDANCE = [];
