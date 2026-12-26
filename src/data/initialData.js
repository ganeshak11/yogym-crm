// Business details, message templates and prices for Som YOGYM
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
  logoUrl: "/yogym-logo.png"
};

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

// Public prices from the Som YOGYM website
export const PRICE_LIST = {
  membership: [
    { name: 'Monthly', duration: '1 Month', price: '₹3,000' },
    { name: 'Quarterly', duration: '3 Months', price: '₹6,000' },
    { name: 'Half-yearly', duration: '6 Months', price: '₹9,000' },
    { name: 'Annual', duration: '12 Months', price: '₹12,000' }
  ],
  sessions: [
    { name: 'Yoga classes, at the studio', price: '₹1,000 an hour' },
    { name: 'Yoga classes, online', price: '₹800 an hour' },
    { name: 'Strength Training PT, 12 sessions', price: '₹8,000' },
    { name: 'Strength + Yoga Combo, 12 sessions', price: '₹12,000' }
  ]
};
