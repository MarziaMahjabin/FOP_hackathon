# SaveTheWatt Frontend (React + Vite)

**Every Watt Matters.**  
SaveTheWatt is the React frontend for an AI-powered electricity bill prediction and energy-saving application built for the **WIX1002 Fundamentals of Programming** hackathon.

This repository keeps the original Google Stitch design exports untouched (`savethewatt_main_dashboard/` and `savethewatt_onboarding/`) and implements the interactive React GUI inside `frontend/`.

---

## 1. Quick Start

### Prerequisites
- Node.js 18+ and npm

### Install & Run in Demo Mode
```bash
cd frontend
npm install
npm run dev
```
Open the local URL printed by Vite (by default `http://localhost:5173`).

### Build for Production
```bash
cd frontend
npm run build
```

---

## 2. Demo Mode vs. Java Backend Mode

Because the Core Java backend will be built separately, the frontend supports two modes:

1. **Demo Mode (`VITE_USE_MOCK_API=true`, default):**  
   Calls `src/services/mockApi.js` using temporary in-memory JavaScript data so you can preview and test every onboarding step, dashboard chart, appliance CRUD action, Watt AI usage confirmation, and savings simulator immediately.  
   - Demo responses and figures are clearly labeled (**Demo Mode**, **Demo Preview**, **Demo Simulator**, **Estimate**).
   - No permanent data is stored in `localStorage`.

2. **Live Java Backend Mode (`VITE_USE_MOCK_API=false` or via Settings Modal):**  
   Calls `src/services/api.js` using `fetch()` against your Core Java `HttpServer`.  
   - In development, `vite.config.js` proxies `/api/*` requests to `http://localhost:8080`.
   - You can also configure a custom URL in `.env` using `VITE_API_BASE_URL` (see `.env.example`).

> **Note on Accuracy & Hackathon Rules:**  
> All electricity figures shown in this GUI are **estimates** calculated from registered appliance wattage and logged usage hours—not live smart-meter readings. In the complete system, permanent data storage (text files), plain Java arrays/counters, energy calculations, and `AIHelper` calls live in the Java backend.

---

## 3. Project Structure & File Purpose

```text
frontend/
├── public/assets/                     # Local images & SVG illustrations
│   ├── manual-tracking.png            # Extracted from Stitch onboarding HTML
│   ├── ai-meter-scanning.svg          # Coming Soon card illustration
│   └── smart-meter-connection.svg     # Coming Soon card illustration
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Icon.jsx               # BrandLogo, category icon mapper, inline SVG icons
│   │   │   ├── Modal.jsx              # Accessible Modal wrapper & DeleteConfirmDialog
│   │   │   ├── NotificationDrawer.jsx # Slide-over alerts drawer & Mark All Read
│   │   │   └── SettingsModal.jsx      # Rate, budget, billing cycle & Demo/Java toggle
│   │   ├── layout/
│   │   │   ├── Sidebar.jsx            # Collapsible desktop sidebar + 4 tabs + Estimate notice
│   │   │   ├── Header.jsx             # Top bar with title, mode badge, Add Device, alerts, settings
│   │   │   └── DashboardLayout.jsx    # Shared shell + responsive mobile bottom navigation
│   │   ├── onboarding/
│   │   │   ├── TrackingMethod.jsx     # Step 1: Manual Tracking (active) + Coming Soon cards
│   │   │   ├── EnergySetup.jsx        # Step 2: Rate, illustrative presets, budget, prev bill, period
│   │   │   └── ApplianceSetup.jsx     # Step 3: Priority quick-add presets, form, appliance list
│   │   ├── dashboard/
│   │   │   ├── SummaryCards.jsx       # 4 KPI bento cards (Bill, kWh, Budget, Potential Savings)
│   │   │   ├── ConsumptionChart.jsx   # Daily/Weekly/Monthly bar chart
│   │   │   ├── CostBreakdown.jsx      # Top devices by estimated monthly cost
│   │   │   └── OptimizationCards.jsx  # Smart Cooling, Smart Laundry, Smart Cooking cards
│   │   ├── devices/
│   │   │   ├── ApplianceCard.jsx      # Device summary card with High Draw badge
│   │   │   ├── ApplianceForm.jsx      # Add/Edit appliance modal form with validation
│   │   │   └── ApplianceDetails.jsx   # Slide-over drawer with cost, kWh, tip, Edit & Delete
│   │   ├── chat/
│   │   │   ├── ChatMessage.jsx        # User/AI bubbles + loading, error, offline, clarification UI
│   │   │   ├── ChatInput.jsx          # Message composer & Send button
│   │   │   ├── UsageConfirmation.jsx  # Inline-editable usage card + ManualUsageModal fallback
│   │   │   └── SavingsRecommendation.jsx # Actionable savings cards & manual entry shortcut
│   │   └── insights/
│   │       └── SavingsSimulator.jsx   # Interactive What-If sliders & bill comparison
│   ├── pages/
│   │   ├── Onboarding.jsx             # 3-step onboarding coordinator
│   │   ├── Overview.jsx               # Main Dashboard tab
│   │   ├── MyDevices.jsx              # Search, category filter, room/category grouping
│   │   ├── WattAI.jsx                 # Chat workspace + weather selector + starters
│   │   └── Insights.jsx               # Simulator, room breakdown, budget chart, CSV export
│   ├── services/
│   │   ├── api.js                     # Centralized fetch() client for Java HttpServer
│   │   └── mockApi.js                 # In-memory demo API matching all 12 Java endpoints
│   ├── data/
│   │   └── mockData.js                # Presets, starter prompts, initial demo data
│   ├── styles/
│   │   ├── variables.css              # Design tokens (Deep Pine, Electric Lime, Soft Ivory, etc.)
│   │   └── global.css                 # Reusable layout, cards, buttons, forms, responsive rules
│   ├── App.jsx                        # Shared React state & page/modal orchestration
│   └── main.jsx                       # React entry point
├── index.html                         # Loads Manrope & Inter fonts and mounts #root
├── package.json
├── vite.config.js                     # Vite config & /api proxy to localhost:8080
├── .env.example
└── .gitignore
```

---

## 4. How Components Communicate & Share State

State is lifted into `src/App.jsx` using standard React `useState`, `useEffect`, and `useMemo` hooks (no external state libraries):

1. **Onboarding -> Dashboard:** `Onboarding.jsx` collects `settings` and `appliances` across 3 steps and calls `onFinishOnboarding`. `App.jsx` seeds `mockApi` (in Demo Mode) or posts to `/api/settings` and `/api/appliances/add` (in Java mode), calls `loadDashboard()`, and switches `view` to `'dashboard'`.
2. **Dashboard Tabs:** `DashboardLayout.jsx` renders the active page (`Overview`, `MyDevices`, `WattAI`, or `Insights`) using the shared `prediction`, `settings`, and `usageLogs` state from `App.jsx`.
3. **Cross-Screen Updates:**
   - Editing rate or budget in `SettingsModal.jsx` calls `api.saveSettings`, reloads `prediction`, and updates KPIs, charts, device costs, and notifications everywhere.
   - Adding/editing/deleting an appliance in `ApplianceForm.jsx` or `ApplianceDetails.jsx` calls `api.addAppliance` / `updateAppliance` / `deleteAppliance` and refreshes `Overview`, `MyDevices`, and `Insights`.
   - Confirming parsed usage in `UsageConfirmation.jsx` (or saving via `ManualUsageModal`) calls `api.logUsage` and updates `Recent Usage Activity` on `Overview`.

---

## 5. Java Backend API Contracts (`HttpServer`)

All endpoints live under `/api` and exchange JSON.

### `GET /api/dashboard`
Returns the combined initial dashboard payload.
```json
{
  "settings": {
    "ratePerKwh": 0.43,
    "monthlyBudget": 180,
    "previousMonthBill": 196.4,
    "billingPeriod": "1st – 30th of every month",
    "trackingMethod": "Manual Tracking"
  },
  "prediction": {
    "predictedMonthlyBill": 158.2,
    "estimatedMonthlyKwh": 367.9,
    "dailyAverageKwh": 12.3,
    "budgetUsedPercent": 88,
    "remainingBudget": 21.8,
    "potentialSavingsRm": 34.5,
    "potentialSavingsKwh": 80.2,
    "highestAppliance": { "id": 1, "name": "Living Room Inverter AC", "watts": 1200, "monthlyKwh": 216.0, "monthlyCost": 92.88 },
    "appliances": []
  },
  "usageLogs": [],
  "trends": {
    "daily": { "labels": ["Mon", "Tue"], "values": [11.2, 10.8] },
    "weekly": { "labels": ["Wk 1"], "values": [86] },
    "monthly": { "labels": ["Jul"], "values": [410] }
  },
  "historicalSpending": [
    { "month": "Sep", "estimatedBill": 165.6 }
  ]
}
```

### `GET /api/appliances`
Response:
```json
{
  "appliances": [
    {
      "id": 1,
      "name": "Living Room Inverter AC",
      "category": "Air Conditioner",
      "room": "Living Room",
      "watts": 1200,
      "qty": 1,
      "hours": 6,
      "monthlyKwh": 216.0,
      "monthlyCost": 92.88
    }
  ]
}
```

### `POST /api/appliances/add`
Request:
```json
{
  "name": "Master Bedroom AC",
  "category": "Air Conditioner",
  "room": "Master Bedroom",
  "watts": 1000,
  "qty": 1,
  "hours": 4
}
```
Response: `{ "appliance": { "id": 101, "...": "..." } }`

### `POST /api/appliances/update`
Request: same fields as `/add` plus `"id": 101`.  
Response: `{ "appliance": { "id": 101, "...": "..." } }`

### `POST /api/appliances/delete`
Request: `{ "id": 101 }`  
Response: `{ "deletedId": 101 }`

### `GET /api/prediction`
Response: same shape as the `prediction` object in `GET /api/dashboard`.

### `GET /api/settings` & `POST /api/settings`
Request (POST) / Response (GET & POST):
```json
{
  "settings": {
    "ratePerKwh": 0.43,
    "monthlyBudget": 180,
    "previousMonthBill": 196.4,
    "billingPeriod": "1st – 30th of every month",
    "trackingMethod": "Manual Tracking"
  }
}
```

### `POST /api/usage`
Request:
```json
{
  "entries": [
    { "applianceId": 1, "name": "Living Room Inverter AC", "watts": 1200, "qty": 1, "minutes": 360 }
  ]
}
```
Response:
```json
{
  "savedLogs": [
    {
      "id": "log-1700000000",
      "applianceId": 1,
      "applianceName": "Living Room Inverter AC",
      "durationMinutes": 360,
      "durationLabel": "6.0 hrs logged",
      "kwh": 7.2,
      "cost": 3.1,
      "dateLabel": "Just now"
    }
  ],
  "totalKwh": 7.2,
  "totalCost": 3.1
}
```

### `POST /api/simulate`
Request:
```json
{
  "adjustments": [
    { "applianceId": 1, "proposedHours": 4.5 }
  ]
}
```
Response:
```json
{
  "currentBill": 158.2,
  "proposedBill": 134.98,
  "monthlySavingsRm": 23.22,
  "energySavedKwh": 54.0
}
```

### `POST /api/advice`
Request:
```json
{
  "message": "Today I used my AC for 6 hours, washing machine for 45 minutes and rice cooker for 30 minutes.",
  "weather": "Sunny"
}
```
Response (`status` can be `"confirmation"`, `"advice"`, `"clarification"`, or `"error"`):
```json
{
  "status": "confirmation",
  "reply": "Please confirm these parsed durations before saving.",
  "parsedItems": [
    { "applianceId": 1, "name": "Living Room Inverter AC", "watts": 1200, "qty": 1, "minutes": 360 }
  ]
}
```

### `POST /api/reports`
Request: `{}` (or optional filter/summary payload)  
Response:
```json
{
  "filename": "SaveTheWatt_Energy_Report.csv",
  "csvContent": "Appliance,Category,Room,Wattage(W),Quantity,HoursPerDay,EstMonthlyKwh,EstMonthlyCost(RM)\n..."
}
```
