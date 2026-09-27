// Initial Seed Data for Som YOGYM CRM & Analytics Platform
// STRICT RULE COMPLIANCE: ZERO PAYMENT DATA / ZERO PAYMENT LOGIC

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

export const INITIAL_MEMBERS = [
  {
    id: "YGM-1001",
    name: "Rohan Verma",
    phone: "9845123456",
    email: "rohan.verma@gmail.com",
    emergencyContact: "+91 98451 99999 (Father)",
    gender: "Male",
    dateOfBirth: "1995-09-25", // Birthday tomorrow!
    joinedDate: "2025-09-24",
    program: "Gym",
    planDuration: "3 Months",
    startDate: "2026-06-25",
    endDate: "2026-09-25", // Expiring in 1 day!
    fitnessGoal: "Chest & Bench Press Strength Progression",
    healthConditions: "No acute injuries; right shoulder mobility check required",
    trainerAssigned: "Vikram Rao (Gym Coach)",
    batchTime: "Morning (06:00 AM - 07:30 AM)",
    notes: "Consistently benches 95kg. High discipline.",
    isFrozen: false,
    communicationHistory: [
      {
        id: "msg-101",
        timestamp: "2026-09-18T10:15:00",
        sender: "7019292002",
        recipient: "9845123456",
        recipientName: "Rohan Verma",
        type: "Expiry Reminder (7 Days)",
        message: "Namaste Rohan! Your Som YOGYM Gym membership expires in 7 days on 25-Sep-2026. Keep your bench press streak going! Speak with Master Som or front desk to renew your subscription.",
        status: "Read",
        ownerAlert: "Alert: Rohan Verma subscription expiring in 7 days (Gym - 3M)"
      },
      {
        id: "msg-102",
        timestamp: "2026-09-22T09:40:00",
        sender: "7019292002",
        recipient: "9845123456",
        recipientName: "Rohan Verma",
        type: "Expiry Reminder (3 Days)",
        message: "Hi Rohan! Only 3 days left on your Som YOGYM subscription. Don't lose your dedicated locker and workout slot. Let us know your preferred renewal duration!",
        status: "Delivered",
        ownerAlert: "Alert: Rohan Verma subscription expiring in 3 days (Gym - 3M)"
      }
    ]
  },
  {
    id: "YGM-1002",
    name: "Priya Sundaram",
    phone: "9876543210",
    email: "priya.sundaram@yoga.in",
    emergencyContact: "+91 98765 11111 (Husband)",
    gender: "Female",
    dateOfBirth: "1992-04-12",
    joinedDate: "2025-03-15",
    program: "Yoga",
    planDuration: "6 Months",
    startDate: "2026-03-27",
    endDate: "2026-09-27", // Expiring in 3 days!
    fitnessGoal: "Ashtanga Flow, Pranayama & Stress Relief",
    healthConditions: "Mild cervical spondylosis; advised avoid intense headstands",
    trainerAssigned: "Ananya Sharma (Lead Yoga Guru)",
    batchTime: "Sunrise Yoga (06:30 AM - 07:45 AM)",
    notes: "Attends all Saturday Sound Healing sessions faithfully.",
    isFrozen: false,
    communicationHistory: [
      {
        id: "msg-103",
        timestamp: "2026-09-20T11:00:00",
        sender: "7019292002",
        recipient: "9876543210",
        recipientName: "Priya Sundaram",
        type: "Expiry Reminder (7 Days)",
        message: "Hari Om Priya Ji! Your Som YOGYM Yoga Journey plan is completing 6 months on 27-Sep-2026. Maintain your mindfulness momentum and renew with guru Ananya.",
        status: "Read",
        ownerAlert: "Alert: Priya Sundaram subscription expiring in 7 days (Yoga - 6M)"
      }
    ]
  },
  {
    id: "YGM-1003",
    name: "Arjun Nair",
    phone: "9123456789",
    email: "arjun.nair@techcorp.com",
    emergencyContact: "+91 91234 88888 (Sister)",
    gender: "Male",
    dateOfBirth: "1989-11-08",
    joinedDate: "2024-10-10",
    program: "Hybrid",
    planDuration: "12 Months",
    startDate: "2025-10-10",
    endDate: "2026-10-10", // Active - 16 days left
    fitnessGoal: "Hypertrophy + Dynamic Flexibility (Weightlifting + Vinyasa)",
    healthConditions: "None",
    trainerAssigned: "Som & Ananya (Dual Coaching)",
    batchTime: "Evening (06:30 PM - 08:00 PM)",
    notes: "Annual member for 2 consecutive years. Highly satisfied.",
    isFrozen: false,
    communicationHistory: [
      {
        id: "msg-104",
        timestamp: "2025-10-10T12:00:00",
        sender: "7019292002",
        recipient: "9123456789",
        recipientName: "Arjun Nair",
        type: "Welcome & Subscription Started",
        message: "Welcome back Arjun! Your 1-Year Hybrid (Gym + Yoga) pass is now active at Som YOGYM. Access unlimited gym floor + sunrise/sunset yoga studio sessions!",
        status: "Read",
        ownerAlert: "New Renewal: Arjun Nair 12 Months Hybrid Activated"
      }
    ]
  },
  {
    id: "YGM-1004",
    name: "Meera Kulkarni",
    phone: "9731234567",
    email: "meera.kulkarni@outlook.com",
    emergencyContact: "+91 97312 00000 (Mother)",
    gender: "Female",
    dateOfBirth: "1998-09-24", // Birthday TODAY!
    joinedDate: "2026-01-15",
    program: "Yoga",
    planDuration: "3 Months",
    startDate: "2026-07-15",
    endDate: "2026-10-15", // Active
    fitnessGoal: "Core Stability, Flexibility & Meditation",
    healthConditions: "None",
    trainerAssigned: "Ananya Sharma (Lead Yoga Guru)",
    batchTime: "Morning (08:00 AM - 09:15 AM)",
    notes: "Requested weekend workshop updates.",
    isFrozen: false,
    communicationHistory: [
      {
        id: "msg-105",
        timestamp: "2026-09-24T07:00:00",
        sender: "7019292002",
        recipient: "9731234567",
        recipientName: "Meera Kulkarni",
        type: "Birthday Greetings",
        message: "Happy Birthday Meera! From all of us at Som YOGYM, may your day be filled with strength, joy, and peace. Wishing you great health on your wellness path!",
        status: "Delivered",
        ownerAlert: "Member Birthday: Meera Kulkarni wishes dispatched"
      }
    ]
  },
  {
    id: "YGM-1005",
    name: "Karthik Raja",
    phone: "9900112233",
    email: "karthik.raja@mysuru.in",
    emergencyContact: "+91 99001 55555 (Spouse)",
    gender: "Male",
    dateOfBirth: "1991-03-30",
    joinedDate: "2026-06-24",
    program: "Gym",
    planDuration: "3 Months",
    startDate: "2026-06-24",
    endDate: "2026-09-24", // Expiring TODAY!
    fitnessGoal: "Weight Loss & Functional Conditioning",
    healthConditions: "Hypertension under control with physician clearance",
    trainerAssigned: "Vikram Rao (Gym Coach)",
    batchTime: "Evening (07:30 PM - 08:45 PM)",
    notes: "Lost 5kg in 90 days. Very proud of progress.",
    isFrozen: false,
    communicationHistory: [
      {
        id: "msg-106",
        timestamp: "2026-09-21T09:00:00",
        sender: "7019292002",
        recipient: "9900112233",
        recipientName: "Karthik Raja",
        type: "Expiry Reminder (3 Days)",
        message: "Hi Karthik! Your 3-Month Gym plan ends in 3 days on 24-Sep-2026. Keep up the 5kg weight loss momentum! Renew today with coach Vikram.",
        status: "Read",
        ownerAlert: "Alert: Karthik Raja subscription expiring in 3 days (Gym - 3M)"
      },
      {
        id: "msg-107",
        timestamp: "2026-09-24T08:30:00",
        sender: "7019292002",
        recipient: "9900112233",
        recipientName: "Karthik Raja",
        type: "Expiry Day Alert",
        message: "Important: Today (24-Sep) is the final day of your active Som YOGYM Gym pass. Visit reception tonight or reply YES to continue without break!",
        status: "Delivered",
        ownerAlert: "URGENT Alert: Karthik Raja subscription expires TODAY"
      }
    ]
  },
  {
    id: "YGM-1006",
    name: "Dr. Shalini Hegde",
    phone: "9880123987",
    email: "dr.shalini@hospital.org",
    emergencyContact: "+91 98801 77777 (Clinic)",
    gender: "Female",
    dateOfBirth: "1983-08-19",
    joinedDate: "2026-03-20",
    program: "Yoga",
    planDuration: "6 Months",
    startDate: "2026-03-20",
    endDate: "2026-09-20", // Expired 4 days ago (Grace Period)
    fitnessGoal: "Hatha Yoga, Breathwork & Mental Clarity",
    healthConditions: "Knee osteo-strain; practices gentle knee-supported variations",
    trainerAssigned: "Ananya Sharma (Lead Yoga Guru)",
    batchTime: "Evening Gentle Yoga (05:30 PM - 06:45 PM)",
    notes: "Doctor with irregular on-call duty. Loves peaceful atmosphere.",
    isFrozen: false,
    communicationHistory: [
      {
        id: "msg-108",
        timestamp: "2026-09-20T10:00:00",
        sender: "7019292002",
        recipient: "9880123987",
        recipientName: "Dr. Shalini Hegde",
        type: "Expiry Day Alert",
        message: "Pranam Dr. Shalini. Your 6-Month Yoga pass completed today. We have held your usual mat slot in grace period for 3 days. Hope to see you in studio!",
        status: "Read",
        ownerAlert: "Dr. Shalini Hegde Yoga subscription expired today"
      },
      {
        id: "msg-109",
        timestamp: "2026-09-23T14:15:00",
        sender: "7019292002",
        recipient: "9880123987",
        recipientName: "Dr. Shalini Hegde",
        type: "Grace Period Courtesy",
        message: "Namaste Dr. Shalini! Your grace period ends tomorrow. We would love to have you continue with the evening batch. Quick 1-click renewal is ready whenever you are.",
        status: "Delivered",
        ownerAlert: "Grace Period Follow-up: Dr. Shalini Hegde"
      }
    ]
  },
  {
    id: "YGM-1007",
    name: "Vikramaditya Chauhan",
    phone: "9819988776",
    email: "vikram.chauhan@venture.com",
    emergencyContact: "+91 98199 44444 (Brother)",
    gender: "Male",
    dateOfBirth: "1987-12-05",
    joinedDate: "2025-01-10",
    program: "Gym",
    planDuration: "6 Months",
    startDate: "2026-01-10",
    endDate: "2026-07-10", // Expired 75 days ago (Churned/Inactive)
    fitnessGoal: "Bodybuilding & Deadlift Peak",
    healthConditions: "None",
    trainerAssigned: "Vikram Rao (Gym Coach)",
    batchTime: "Morning (07:00 AM - 08:30 AM)",
    notes: "Relocated temporarily for business travel. Target for Win-Back campaign.",
    isFrozen: false,
    communicationHistory: [
      {
        id: "msg-110",
        timestamp: "2026-07-10T10:00:00",
        sender: "7019292002",
        recipient: "9819988776",
        recipientName: "Vikramaditya Chauhan",
        type: "Subscription Expired",
        message: "Dear Vikramaditya, your Som YOGYM membership has concluded. Thank you for training hard with us! Reach out whenever you're back in the city.",
        status: "Read",
        ownerAlert: "Member Expired: Vikramaditya Chauhan"
      }
    ]
  },
  {
    id: "YGM-1008",
    name: "Ananya Iyer",
    phone: "9740112345",
    email: "ananya.iyer@designstudio.in",
    emergencyContact: "+91 97401 66666 (Father)",
    gender: "Female",
    dateOfBirth: "1996-07-22",
    joinedDate: "2025-11-01",
    program: "Hybrid",
    planDuration: "6 Months",
    startDate: "2026-05-01",
    endDate: "2026-11-01", // Active - 38 days left
    fitnessGoal: "Weight Training + Yin Yoga Mobility",
    healthConditions: "None",
    trainerAssigned: "Som (Master Coach)",
    batchTime: "Evening (05:00 PM - 06:30 PM)",
    notes: "Very consistent; rarely misses a Monday session.",
    isFrozen: false,
    communicationHistory: []
  },
  {
    id: "YGM-1009",
    name: "Suresh Gowda",
    phone: "9844055667",
    email: "suresh.gowda@realestate.in",
    emergencyContact: "+91 98440 22334 (Brother)",
    gender: "Male",
    dateOfBirth: "1980-05-18",
    joinedDate: "2026-04-01",
    program: "Gym",
    planDuration: "6 Months",
    startDate: "2026-04-01",
    endDate: "2026-10-01", // Expiring in 7 days!
    fitnessGoal: "General Fitness, Cardio Endurance & Core",
    healthConditions: "High cholesterol; on dietary regimen",
    trainerAssigned: "Vikram Rao (Gym Coach)",
    batchTime: "Morning (05:45 AM - 07:00 AM)",
    notes: "Likes cycling and incline treadmill walks.",
    isFrozen: false,
    communicationHistory: [
      {
        id: "msg-111",
        timestamp: "2026-09-24T09:15:00",
        sender: "7019292002",
        recipient: "9844055667",
        recipientName: "Suresh Gowda",
        type: "Expiry Reminder (7 Days)",
        message: "Namaste Suresh Ji! Your 6-Month Gym membership at Som YOGYM will expire on 01-Oct-2026 (in 7 days). Keep your morning cardio routine unbroken! Contact front desk to lock in your next season.",
        status: "Delivered",
        ownerAlert: "Alert: Suresh Gowda subscription expiring in 7 days (Gym - 6M)"
      }
    ]
  },
  {
    id: "YGM-1010",
    name: "Deepa Nambiar",
    phone: "9988776655",
    email: "deepa.nambiar@creatives.co",
    emergencyContact: "+91 99887 11223 (Mother)",
    gender: "Female",
    dateOfBirth: "1993-10-02",
    joinedDate: "2026-02-15",
    program: "Yoga",
    planDuration: "3 Months",
    startDate: "2026-08-01",
    endDate: "2026-11-01", // Active
    fitnessGoal: "Kundalini Yoga, Breath Awareness & Balance",
    healthConditions: "None",
    trainerAssigned: "Ananya Sharma (Lead Yoga Guru)",
    batchTime: "Morning (07:15 AM - 08:30 AM)",
    notes: "Interested in upcoming meditation retreats.",
    isFrozen: false,
    communicationHistory: []
  },
  {
    id: "YGM-1011",
    name: "Gaurav Malhotra",
    phone: "9811223344",
    email: "gaurav.malhotra@fintech.io",
    emergencyContact: "+91 98112 99001 (Spouse)",
    gender: "Male",
    dateOfBirth: "1990-02-14",
    joinedDate: "2025-08-20",
    program: "Gym",
    planDuration: "12 Months",
    startDate: "2025-08-20",
    endDate: "2026-09-26", // Expiring in 2 days!
    fitnessGoal: "Squat, Bench, Deadlift (Powerlifting Total)",
    healthConditions: "Occasional wrist strain; wears wrist wraps",
    trainerAssigned: "Som (Master Coach)",
    batchTime: "Late Evening (08:30 PM - 10:00 PM)",
    notes: "Participating in Som YOGYM Bench Championship.",
    isFrozen: false,
    communicationHistory: [
      {
        id: "msg-112",
        timestamp: "2026-09-23T11:20:00",
        sender: "7019292002",
        recipient: "9811223344",
        recipientName: "Gaurav Malhotra",
        type: "Expiry Reminder (3 Days)",
        message: "Hi Gaurav! Your 1-Year Som YOGYM Gym pass completes on 26-Sep-2026 (in 2 days). Don't miss your powerlifting peak! Confirm your annual renewal with Master Som.",
        status: "Read",
        ownerAlert: "Alert: Gaurav Malhotra annual subscription expiring in 3 days"
      }
    ]
  },
  {
    id: "YGM-1012",
    name: "Tanya Deshmukh",
    phone: "9945001122",
    email: "tanya.d@biotech.org",
    emergencyContact: "+91 99450 77889 (Father)",
    gender: "Female",
    dateOfBirth: "1997-01-30",
    joinedDate: "2026-07-01",
    program: "Hybrid",
    planDuration: "3 Months",
    startDate: "2026-07-01",
    endDate: "2026-10-01", // Expiring in 7 days!
    fitnessGoal: "Fat Loss & Flexibility",
    healthConditions: "None",
    trainerAssigned: "Vikram & Ananya",
    batchTime: "Evening (06:00 PM - 07:30 PM)",
    notes: "Very enthusiastic student.",
    isFrozen: false,
    communicationHistory: [
      {
        id: "msg-113",
        timestamp: "2026-09-24T09:15:00",
        sender: "7019292002",
        recipient: "9945001122",
        recipientName: "Tanya Deshmukh",
        type: "Expiry Reminder (7 Days)",
        message: "Namaste Tanya! Your 3-Month Hybrid Pass at Som YOGYM is concluding in 7 days (01-Oct-2026). Renew this week to retain your personal locker and batch time!",
        status: "Sent",
        ownerAlert: "Alert: Tanya Deshmukh subscription expiring in 7 days (Hybrid - 3M)"
      }
    ]
  },
  {
    id: "YGM-1013",
    name: "Harish Venkat",
    phone: "9845012399",
    email: "harish.v@consulting.com",
    emergencyContact: "+91 98450 44556 (Spouse)",
    gender: "Male",
    dateOfBirth: "1985-06-11",
    joinedDate: "2026-01-10",
    program: "Gym",
    planDuration: "6 Months",
    startDate: "2026-01-10",
    endDate: "2026-09-10", // Expired 14 days ago
    fitnessGoal: "Weight Loss & Posture Correction",
    healthConditions: "Desk worker postural slouch",
    trainerAssigned: "Vikram Rao (Gym Coach)",
    batchTime: "Morning (06:30 AM - 07:45 AM)",
    notes: "Travelled abroad in September. Follow up for resumption.",
    isFrozen: false,
    communicationHistory: []
  },
  {
    id: "YGM-1014",
    name: "Pooja Hegde",
    phone: "9886001234",
    email: "pooja.hegde@architects.in",
    emergencyContact: "+91 98860 99887 (Husband)",
    gender: "Female",
    dateOfBirth: "1991-11-20",
    joinedDate: "2025-05-10",
    program: "Yoga",
    planDuration: "12 Months",
    startDate: "2026-05-10",
    endDate: "2027-05-10", // Active - 228 days left
    fitnessGoal: "Prenatal and Postnatal Yoga Certification prep",
    healthConditions: "None",
    trainerAssigned: "Ananya Sharma (Lead Yoga Guru)",
    batchTime: "Morning (07:00 AM - 08:15 AM)",
    notes: "Studio ambassador, refers many new yoga seekers.",
    isFrozen: false,
    communicationHistory: []
  },
  {
    id: "YGM-1015",
    name: "Naveen Reddy",
    phone: "9871122334",
    email: "naveen.reddy@logistics.co",
    emergencyContact: "+91 98711 55667 (Father)",
    gender: "Male",
    dateOfBirth: "1993-04-05",
    joinedDate: "2026-05-15",
    program: "Gym",
    planDuration: "3 Months",
    startDate: "2026-05-15",
    endDate: "2026-08-15",
    fitnessGoal: "Arm & Shoulder Specialization",
    healthConditions: "Sprained ankle in July (paused subscription)",
    trainerAssigned: "Vikram Rao",
    batchTime: "Morning (08:00 AM - 09:30 AM)",
    notes: "Subscription currently frozen upon medical request.",
    isFrozen: true,
    communicationHistory: [
      {
        id: "msg-114",
        timestamp: "2026-07-20T11:00:00",
        sender: "7019292002",
        recipient: "9871122334",
        recipientName: "Naveen Reddy",
        type: "Subscription Frozen",
        message: "Hello Naveen, your Som YOGYM Gym pass has been temporarily paused as requested. Get well soon! Your days remain safely credited.",
        status: "Read",
        ownerAlert: "Membership paused: Naveen Reddy (Gym - 3M)"
      }
    ]
  }
];

export const INITIAL_EVENTS = [
  {
    id: "evt-01",
    title: "International Yoga & Tibetan Sound Bath Evening",
    category: "Yoga & Mindfulness",
    date: "2026-10-04",
    time: "05:30 PM - 07:30 PM",
    venue: "Som YOGYM Grand Yoga Shala",
    instructor: "Ananya Sharma & Guest Sound Healer",
    capacity: 45,
    registeredCount: 4,
    attendees: ["YGM-1002", "YGM-1004", "YGM-1006", "YGM-1014"],
    status: "Open",
    description: "An immersive evening featuring 90 minutes of restorative Yin Yoga coupled with resonant Tibetan singing bowls for deep cellular rejuvenation.",
    broadcastTemplate: "*Som YOGYM Special Event Alert*\n\nJoin us for the *International Yoga & Tibetan Sound Bath Evening*!\n\nDate: Sunday, 04-Oct-2026\nTime: 05:30 PM - 07:30 PM\nVenue: Som YOGYM Grand Yoga Shala\nLed by: Ananya Sharma\n\nComplimentary for all active Yoga & Hybrid members. Reserve your mat slot today via WhatsApp!"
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
    registeredCount: 4,
    attendees: ["YGM-1001", "YGM-1003", "YGM-1005", "YGM-1011"],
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
    instructor: "Ananya Sharma",
    capacity: 50,
    registeredCount: 3,
    attendees: ["YGM-1002", "YGM-1004", "YGM-1012"],
    status: "Open",
    description: "Learn ancient breath control techniques: Kapalabhati, Bhastrika, and Nadi Shodhana to expand VO2 max and eliminate mental fatigue.",
    broadcastTemplate: "*Sunrise Breathwork Masterclass*\n\nMaster the power of pure oxygen with Master Ananya at Som YOGYM Terrace!\n\nDate: 11-Oct-2026\nTime: 06:30 AM - 08:00 AM\n\nBoost endurance and lung capacity. Open to all members."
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
    name: "Som",
    role: "Owner / Head Coach",
    roleType: "owner",
    phone: "8618484882",
    specialization: "Strength, Bodybuilding & Overall Gym Management",
    joinedDate: "2020-01-01",
    status: "Active",
    canViewAnalytics: true,
    canSendBroadcasts: true,
    canConfigureApi: true
  },
  {
    id: "STF-02",
    name: "Ananya Sharma",
    role: "Lead Yoga Guru",
    roleType: "staff",
    phone: "9876500112",
    specialization: "Ashtanga, Vinyasa, Pranayama & Sound Meditation",
    joinedDate: "2022-03-15",
    status: "Active",
    canViewAnalytics: false,
    canSendBroadcasts: false,
    canConfigureApi: false
  },
  {
    id: "STF-03",
    name: "Vikram Rao",
    role: "Senior Strength Trainer",
    roleType: "staff",
    phone: "9845011998",
    specialization: "Hypertrophy, Powerlifting & Functional Conditioning",
    joinedDate: "2023-06-01",
    status: "Active",
    canViewAnalytics: false,
    canSendBroadcasts: false,
    canConfigureApi: false
  },
  {
    id: "STF-04",
    name: "Sneha Patel",
    role: "Front Desk & Member Relations",
    roleType: "staff",
    phone: "9900223344",
    specialization: "Member Check-in, Expiry Tracking & WhatsApp Alerts",
    joinedDate: "2024-02-01",
    status: "Active",
    canViewAnalytics: false,
    canSendBroadcasts: false,
    canConfigureApi: false
  }
];

// Historical Monthly Analytics Data (Strictly member counts, subscription tenures, retention %, churn %, gym vs yoga - 0 payments!)
export const HISTORICAL_ANALYTICS = [
  { month: "Oct 2025", totalActive: 142, gymActive: 82, yogaActive: 44, hybridActive: 16, renewals: 38, newJoins: 22, churned: 5, retentionRate: 88.4 },
  { month: "Nov 2025", totalActive: 154, gymActive: 88, yogaActive: 48, hybridActive: 18, renewals: 42, newJoins: 20, churned: 8, retentionRate: 84.0 },
  { month: "Dec 2025", totalActive: 159, gymActive: 90, yogaActive: 50, hybridActive: 19, renewals: 39, newJoins: 16, churned: 11, retentionRate: 78.0 },
  { month: "Jan 2026", totalActive: 198, gymActive: 110, yogaActive: 62, hybridActive: 26, renewals: 52, newJoins: 55, churned: 6, retentionRate: 89.6 }, // New Year Surge
  { month: "Feb 2026", totalActive: 205, gymActive: 114, yogaActive: 64, hybridActive: 27, renewals: 49, newJoins: 19, churned: 12, retentionRate: 80.3 },
  { month: "Mar 2026", totalActive: 212, gymActive: 118, yogaActive: 66, hybridActive: 28, renewals: 54, newJoins: 21, churned: 14, retentionRate: 79.4 },
  { month: "Apr 2026", totalActive: 228, gymActive: 126, yogaActive: 71, hybridActive: 31, renewals: 58, newJoins: 29, churned: 13, retentionRate: 81.7 }, // Pre-Summer Peak
  { month: "May 2026", totalActive: 236, gymActive: 130, yogaActive: 74, hybridActive: 32, renewals: 62, newJoins: 24, churned: 16, retentionRate: 79.5 },
  { month: "Jun 2026", totalActive: 245, gymActive: 132, yogaActive: 79, hybridActive: 34, renewals: 65, newJoins: 26, churned: 17, retentionRate: 79.3 }, // Yoga Day spike
  { month: "Jul 2026", totalActive: 240, gymActive: 130, yogaActive: 76, hybridActive: 34, renewals: 59, newJoins: 15, churned: 20, retentionRate: 74.7 }, // Monsoon dip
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

export const INITIAL_ATTENDANCE = [
  {
    id: "att-101",
    memberId: "YGM-1001",
    memberName: "Rohan Verma",
    phone: "9845123456",
    program: "Gym",
    batchTime: "Morning (06:00 AM - 07:30 AM)",
    trainer: "Vikram Rao (Gym Coach)",
    date: "2026-09-25",
    checkInTime: "06:14 AM",
    streak: 6
  },
  {
    id: "att-102",
    memberId: "YGM-1002",
    memberName: "Priya Sundaram",
    phone: "9876543210",
    program: "Yoga",
    batchTime: "Sunrise Yoga (06:30 AM - 07:45 AM)",
    trainer: "Ananya Sharma (Lead Yoga Guru)",
    date: "2026-09-25",
    checkInTime: "06:28 AM",
    streak: 11
  },
  {
    id: "att-103",
    memberId: "YGM-1004",
    memberName: "Meera Kulkarni",
    phone: "9731234567",
    program: "Yoga",
    batchTime: "Morning (08:00 AM - 09:15 AM)",
    trainer: "Ananya Sharma (Lead Yoga Guru)",
    date: "2026-09-25",
    checkInTime: "08:02 AM",
    streak: 4
  },
  {
    id: "att-104",
    memberId: "YGM-1011",
    memberName: "Gaurav Malhotra",
    phone: "9811223344",
    program: "Gym",
    batchTime: "Morning (06:30 AM - 08:00 AM)",
    trainer: "Master Som (Head Coach)",
    date: "2026-09-25",
    checkInTime: "06:45 AM",
    streak: 18
  },
  {
    id: "att-105",
    memberId: "YGM-1003",
    memberName: "Arjun Nair",
    phone: "9123456789",
    program: "Hybrid",
    batchTime: "Evening (06:30 PM - 08:00 PM)",
    trainer: "Som & Ananya (Dual Coaching)",
    date: "2026-09-25",
    checkInTime: "06:32 PM",
    streak: 9
  },
  {
    id: "att-106",
    memberId: "YGM-1005",
    memberName: "Karthik Raja",
    phone: "9900112233",
    program: "Gym",
    batchTime: "Evening (07:30 PM - 08:45 PM)",
    trainer: "Vikram Rao (Gym Coach)",
    date: "2026-09-25",
    checkInTime: "07:25 PM",
    streak: 5
  },
  // Yesterday's attendance
  {
    id: "att-091",
    memberId: "YGM-1001",
    memberName: "Rohan Verma",
    phone: "9845123456",
    program: "Gym",
    batchTime: "Morning (06:00 AM - 07:30 AM)",
    trainer: "Vikram Rao (Gym Coach)",
    date: "2026-09-24",
    checkInTime: "06:18 AM",
    streak: 5
  },
  {
    id: "att-092",
    memberId: "YGM-1002",
    memberName: "Priya Sundaram",
    phone: "9876543210",
    program: "Yoga",
    batchTime: "Sunrise Yoga (06:30 AM - 07:45 AM)",
    trainer: "Ananya Sharma (Lead Yoga Guru)",
    date: "2026-09-24",
    checkInTime: "06:30 AM",
    streak: 10
  },
  {
    id: "att-093",
    memberId: "YGM-1003",
    memberName: "Arjun Nair",
    phone: "9123456789",
    program: "Hybrid",
    batchTime: "Evening (06:30 PM - 08:00 PM)",
    trainer: "Som & Ananya (Dual Coaching)",
    date: "2026-09-24",
    checkInTime: "06:35 PM",
    streak: 8
  },
  {
    id: "att-094",
    memberId: "YGM-1004",
    memberName: "Meera Kulkarni",
    phone: "9731234567",
    program: "Yoga",
    batchTime: "Morning (08:00 AM - 09:15 AM)",
    trainer: "Ananya Sharma (Lead Yoga Guru)",
    date: "2026-09-24",
    checkInTime: "08:10 AM",
    streak: 3
  },
  {
    id: "att-095",
    memberId: "YGM-1011",
    memberName: "Gaurav Malhotra",
    phone: "9811223344",
    program: "Gym",
    batchTime: "Morning (06:30 AM - 08:00 AM)",
    trainer: "Master Som (Head Coach)",
    date: "2026-09-24",
    checkInTime: "06:40 AM",
    streak: 17
  },
  {
    id: "att-096",
    memberId: "YGM-1012",
    memberName: "Tanya Deshmukh",
    phone: "9945001122",
    program: "Hybrid",
    batchTime: "Evening (06:00 PM - 07:30 PM)",
    trainer: "Vikram & Ananya",
    date: "2026-09-24",
    checkInTime: "06:05 PM",
    streak: 7
  }
];

