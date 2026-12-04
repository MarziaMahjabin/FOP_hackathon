// Demo and reference data for SaveTheWatt frontend preview.
// Note: All permanent application data and calculations will belong to the Core Java backend.
// No data here is stored in browser localStorage.

export const APPLIANCE_CATEGORIES = [
  'Air Conditioner',
  'Washing Machine',
  'Cooking Appliance',
  'Refrigerator',
  'Water Heater',
  'Fan',
  'Lights',
  'Custom',
];

export const HOUSEHOLD_ROOMS = [
  'Living Room',
  'Master Bedroom',
  'Kitchen',
  'Laundry',
  'Bathroom',
  'Other',
];

export const BILLING_PERIOD_OPTIONS = [
  '1st – 30th of every month',
  '15th – 14th of next month',
  '21st – 20th of next month',
];

// Illustrative rate presets ONLY — not verified official utility tariffs.
export const ILLUSTRATIVE_RATE_PRESETS = [
  { label: 'RM 0.22 (Low)', value: 0.22 },
  { label: 'RM 0.33 (Mid)', value: 0.33 },
  { label: 'RM 0.43 (Avg)', value: 0.43 },
  { label: 'RM 0.52 (High)', value: 0.52 },
];

// Quick-add appliance presets for Step 3 of Onboarding.
// Prioritizes Air Conditioners, Washing Machines, and Cooking Appliances first.
export const QUICK_ADD_PRESETS = [
  {
    id: 'preset-ac',
    label: 'Air Cond',
    name: 'Living Room Inverter AC',
    category: 'Air Conditioner',
    room: 'Living Room',
    watts: 1200,
    hours: 6,
    priority: true,
    icon: 'ac_unit',
  },
  {
    id: 'preset-washer',
    label: 'Washer',
    name: 'Front-Load Washing Machine',
    category: 'Washing Machine',
    room: 'Laundry',
    watts: 500,
    hours: 1,
    priority: true,
    icon: 'local_laundry_service',
  },
  {
    id: 'preset-cooking',
    label: 'Cooking',
    name: 'Smart Rice Cooker',
    category: 'Cooking Appliance',
    room: 'Kitchen',
    watts: 700,
    hours: 1,
    priority: true,
    icon: 'cooking',
  },
  {
    id: 'preset-fridge',
    label: 'Fridge',
    name: 'Kitchen Refrigerator',
    category: 'Refrigerator',
    room: 'Kitchen',
    watts: 180,
    hours: 24,
    priority: false,
    icon: 'kitchen',
  },
  {
    id: 'preset-fan',
    label: 'Fan',
    name: 'Ceiling Fan',
    category: 'Fan',
    room: 'Living Room',
    watts: 75,
    hours: 8,
    priority: false,
    icon: 'mode_fan',
  },
  {
    id: 'preset-lights',
    label: 'Lights',
    name: 'LED Lights',
    category: 'Lights',
    room: 'Living Room',
    watts: 40,
    hours: 6,
    priority: false,
    icon: 'lightbulb',
  },
  {
    id: 'preset-heater',
    label: 'Heater',
    name: 'Water Heater',
    category: 'Water Heater',
    room: 'Bathroom',
    watts: 3000,
    hours: 0.5,
    priority: false,
    icon: 'water_heater',
  },
  {
    id: 'preset-custom',
    label: 'Custom',
    name: '',
    category: 'Custom',
    room: 'Other',
    watts: 300,
    hours: 2,
    priority: false,
    icon: 'electrical_services',
  },
];

export const INITIAL_SETTINGS = {
  ratePerKwh: 0.43,
  monthlyBudget: 180,
  previousMonthBill: 196.4,
  billingPeriod: '1st – 30th of every month',
  trackingMethod: 'Manual Tracking',
};

export const INITIAL_ONBOARDING_APPLIANCES = [
  {
    id: 1,
    name: 'Living Room Inverter AC',
    category: 'Air Conditioner',
    room: 'Living Room',
    watts: 1200,
    qty: 1,
    hours: 6,
  },
  {
    id: 2,
    name: 'Front-Load Washing Machine',
    category: 'Washing Machine',
    room: 'Laundry',
    watts: 500,
    qty: 1,
    hours: 1,
  },
  {
    id: 3,
    name: 'Smart Rice Cooker',
    category: 'Cooking Appliance',
    room: 'Kitchen',
    watts: 700,
    qty: 1,
    hours: 0.75,
  },
];

export const INITIAL_DASHBOARD_APPLIANCES = [
  {
    id: 1,
    name: 'Living Room Inverter AC',
    category: 'Air Conditioner',
    room: 'Living Room',
    watts: 1200,
    qty: 1,
    hours: 6,
  },
  {
    id: 2,
    name: 'Kitchen Refrigerator',
    category: 'Refrigerator',
    room: 'Kitchen',
    watts: 180,
    qty: 1,
    hours: 24,
  },
  {
    id: 3,
    name: 'Bathroom Water Heater',
    category: 'Water Heater',
    room: 'Bathroom',
    watts: 3000,
    qty: 1,
    hours: 0.45,
  },
  {
    id: 4,
    name: 'Smart Rice Cooker',
    category: 'Cooking Appliance',
    room: 'Kitchen',
    watts: 700,
    qty: 1,
    hours: 1,
  },
  {
    id: 5,
    name: 'Front-Load Washing Machine',
    category: 'Washing Machine',
    room: 'Laundry',
    watts: 500,
    qty: 1,
    hours: 1,
  },
  {
    id: 6,
    name: 'Living Room Ceiling Fans',
    category: 'Fan',
    room: 'Living Room',
    watts: 75,
    qty: 2,
    hours: 8,
  },
];

export const INITIAL_USAGE_LOGS = [
  {
    id: 'log-1',
    applianceId: 1,
    applianceName: 'Living Room Inverter AC',
    durationMinutes: 360,
    durationLabel: '6.0 hrs logged',
    kwh: 7.2,
    dateLabel: 'Today',
  },
  {
    id: 'log-2',
    applianceId: 5,
    applianceName: 'Front-Load Washing Machine',
    durationMinutes: 45,
    durationLabel: '45 mins',
    kwh: 0.38,
    dateLabel: 'Today',
  },
  {
    id: 'log-3',
    applianceId: 4,
    applianceName: 'Smart Rice Cooker',
    durationMinutes: 30,
    durationLabel: '30 mins',
    kwh: 0.35,
    dateLabel: 'Today',
  },
];

export const TREND_DATASETS = {
  daily: {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    values: [11.2, 10.8, 12.1, 11.9, 13.4, 14.8, 12.6],
  },
  weekly: {
    labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
    values: [86, 92, 88, 95],
  },
  monthly: {
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    values: [410, 430, 395, 456, 388, 368],
  },
};

export const HISTORICAL_SPENDING = [
  { month: 'Sep', estimatedBill: 165.6 },
  { month: 'Oct', estimatedBill: 192.0 },
  { month: 'Nov', estimatedBill: 172.8 },
];

export const SUGGESTED_CHAT_PROMPTS = [
  {
    id: 'starter-log',
    label: 'Log: AC 6h, Washer 45m, Rice Cooker 30m',
    message:
      'Today I used my AC for 6 hours, washing machine for 45 minutes and rice cooker for 30 minutes.',
    highlight: true,
  },
  {
    id: 'starter-ac-bill',
    label: 'How can I reduce my AC bill?',
    message: 'How can I reduce my AC bill?',
    highlight: false,
  },
  {
    id: 'starter-ac-temp',
    label: 'What AC temperature today?',
    message: 'What AC temperature should I use today?',
    highlight: false,
  },
  {
    id: 'starter-laundry',
    label: 'Plan my laundry schedule',
    message: 'Plan my laundry schedule.',
    highlight: false,
  },
  {
    id: 'starter-save-30',
    label: 'Save RM 30 this month',
    message: 'How can I save RM 30 this month?',
    highlight: false,
  },
  {
    id: 'starter-cooking',
    label: 'Highest cooking appliance?',
    message: 'Which cooking appliance consumes the most electricity?',
    highlight: false,
  },
];

export const ACTIONABLE_RECOMMENDATIONS = [
  {
    id: 'rec-ac',
    title: 'AC Eco Schedule',
    savingsText: '-RM 19.20/mo est.',
    description:
      'Assumed 22% duty-cycle reduction if Living Room AC runs 1 hour less or at a higher thermostat setting with sleep timer.',
    category: 'Air Conditioner',
  },
  {
    id: 'rec-laundry',
    title: 'Cold-Wash Laundry',
    savingsText: '-RM 8.10/mo est.',
    description:
      'Consolidate small loads into 3 full cold-water cycles per week and air-dry outdoors when weather permits.',
    category: 'Washing Machine',
  },
];
