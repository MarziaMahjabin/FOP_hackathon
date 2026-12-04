import {
  INITIAL_SETTINGS,
  INITIAL_DASHBOARD_APPLIANCES,
  INITIAL_USAGE_LOGS,
  TREND_DATASETS,
  HISTORICAL_SPENDING,
} from '../data/mockData';

// In-memory demo store used ONLY in Demo Mode when previewing without the Java backend.
// In production / Java backend mode, permanent persistence and calculations live in Java.
let demoStore = {
  settings: { ...INITIAL_SETTINGS },
  appliances: INITIAL_DASHBOARD_APPLIANCES.map((item) => ({ ...item })),
  usageLogs: INITIAL_USAGE_LOGS.map((log) => ({ ...log })),
  nextId: 100,
};

function wait(ms = 220) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Helper for preview calculations in Demo Mode.
// Real calculations will be executed by the Core Java backend.
function enrichAppliances(appliances, ratePerKwh) {
  return appliances.map((device) => {
    const dailyKwh = (device.watts * device.qty * device.hours) / 1000;
    const monthlyKwh = dailyKwh * 30;
    const monthlyCost = monthlyKwh * ratePerKwh;
    return {
      ...device,
      monthlyKwh: Number(monthlyKwh.toFixed(1)),
      monthlyCost: Number(monthlyCost.toFixed(2)),
    };
  });
}

function buildPredictionSummary(appliances, settings) {
  const enriched = enrichAppliances(appliances, settings.ratePerKwh);
  const totalMonthlyKwh = enriched.reduce((sum, item) => sum + item.monthlyKwh, 0);
  const predictedMonthlyBill = totalMonthlyKwh * settings.ratePerKwh;
  const dailyAverageKwh = totalMonthlyKwh / 30;
  const budgetUsedPercent =
    settings.monthlyBudget > 0
      ? Math.round((predictedMonthlyBill / settings.monthlyBudget) * 100)
      : 0;
  const remainingBudget = settings.monthlyBudget - predictedMonthlyBill;

  // Illustrative potential savings estimate (~20% of controllable cooling/heating/cooking)
  const potentialSavingsKwh = Number((totalMonthlyKwh * 0.218).toFixed(1));
  const potentialSavingsRm = Number((potentialSavingsKwh * settings.ratePerKwh).toFixed(2));

  const sortedByCost = [...enriched].sort((a, b) => b.monthlyCost - a.monthlyCost);
  const highestAppliance = sortedByCost[0] || null;

  return {
    isDemoMode: true,
    isEstimate: true,
    predictedMonthlyBill: Number(predictedMonthlyBill.toFixed(2)),
    estimatedMonthlyKwh: Number(totalMonthlyKwh.toFixed(1)),
    dailyAverageKwh: Number(dailyAverageKwh.toFixed(1)),
    budgetUsedPercent,
    remainingBudget: Number(remainingBudget.toFixed(2)),
    potentialSavingsRm,
    potentialSavingsKwh,
    highestAppliance,
    appliances: enriched,
  };
}

// Parse natural language usage logs such as:
// "Today I used my AC for 6 hours, washing machine for 45 minutes and rice cooker for 30 minutes."
function parseUsageMessage(message, appliances) {
  const text = message.toLowerCase();
  const parsedItems = [];

  const matchDurationNear = (keywords) => {
    for (const kw of keywords) {
      const regex = new RegExp(
        `${kw}[^\\d.,]*(?:for\\s*)?(\\d+(?:\\.\\d+)?)\\s*(hours?|hrs?|hr|h|minutes?|mins?|min|m)\\b`,
        'i'
      );
      const match = text.match(regex);
      if (match) {
        const value = parseFloat(match[1]);
        const unit = match[2].toLowerCase();
        const minutes = unit.startsWith('h') ? Math.round(value * 60) : Math.round(value);
        return minutes;
      }
    }
    return null;
  };

  // Match registered appliances by name or category keywords
  const keywordMap = [
    {
      matchers: ['ac', 'air conditioner', 'aircond', 'air-con', 'air cond'],
      category: 'Air Conditioner',
    },
    {
      matchers: ['washing machine', 'washer', 'laundry'],
      category: 'Washing Machine',
    },
    {
      matchers: ['rice cooker', 'cooker', 'air fryer', 'induction', 'oven'],
      category: 'Cooking Appliance',
    },
    {
      matchers: ['water heater', 'heater', 'shower'],
      category: 'Water Heater',
    },
    {
      matchers: ['fan', 'ceiling fan'],
      category: 'Fan',
    },
    {
      matchers: ['light', 'lights', 'lamp'],
      category: 'Lights',
    },
    {
      matchers: ['fridge', 'refrigerator'],
      category: 'Refrigerator',
    },
  ];

  keywordMap.forEach((entry) => {
    const minutes = matchDurationNear(entry.matchers);
    if (minutes && minutes > 0) {
      const matchedDevice =
        appliances.find((a) => a.category === entry.category) ||
        appliances.find((a) =>
          entry.matchers.some((m) => a.name.toLowerCase().includes(m))
        );

      if (matchedDevice && !parsedItems.some((p) => p.applianceId === matchedDevice.id)) {
        parsedItems.push({
          applianceId: matchedDevice.id,
          name: matchedDevice.name,
          category: matchedDevice.category,
          watts: matchedDevice.watts,
          qty: matchedDevice.qty,
          minutes,
        });
      }
    }
  });

  // Fallback check if the user explicitly matches a custom appliance name
  appliances.forEach((device) => {
    if (parsedItems.some((p) => p.applianceId === device.id)) return;
    const escaped = device.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(
      `${escaped}[^\\d.,]*(?:for\\s*)?(\\d+(?:\\.\\d+)?)\\s*(hours?|hrs?|hr|h|minutes?|mins?|min|m)\\b`,
      'i'
    );
    const match = text.match(regex);
    if (match) {
      const val = parseFloat(match[1]);
      const unit = match[2].toLowerCase();
      const minutes = unit.startsWith('h') ? Math.round(val * 60) : Math.round(val);
      if (minutes > 0) {
        parsedItems.push({
          applianceId: device.id,
          name: device.name,
          category: device.category,
          watts: device.watts,
          qty: device.qty,
          minutes,
        });
      }
    }
  });

  return parsedItems;
}

export const mockApi = {
  // Replace or seed the in-memory demo store when onboarding completes
  seedFromOnboarding({ settings, appliances }) {
    if (settings) {
      demoStore.settings = { ...demoStore.settings, ...settings };
    }
    if (Array.isArray(appliances)) {
      demoStore.appliances = appliances.map((a, idx) => ({
        ...a,
        id: a.id || idx + 1,
      }));
    }
  },

  async getDashboard() {
    await wait(160);
    const prediction = buildPredictionSummary(demoStore.appliances, demoStore.settings);
    return {
      isDemoMode: true,
      settings: { ...demoStore.settings },
      prediction,
      usageLogs: demoStore.usageLogs.map((l) => ({ ...l })),
      trends: TREND_DATASETS,
      historicalSpending: HISTORICAL_SPENDING,
    };
  },

  async getAppliances() {
    await wait(120);
    return {
      isDemoMode: true,
      appliances: enrichAppliances(demoStore.appliances, demoStore.settings.ratePerKwh),
    };
  },

  async addAppliance(appliance) {
    await wait(150);
    const newAppliance = {
      ...appliance,
      id: demoStore.nextId++,
      watts: Number(appliance.watts),
      qty: Number(appliance.qty),
      hours: Number(appliance.hours),
    };
    demoStore.appliances = [newAppliance, ...demoStore.appliances];
    return {
      isDemoMode: true,
      appliance: enrichAppliances([newAppliance], demoStore.settings.ratePerKwh)[0],
    };
  },

  async updateAppliance(appliance) {
    await wait(150);
    demoStore.appliances = demoStore.appliances.map((item) =>
      item.id === appliance.id
        ? {
            ...item,
            ...appliance,
            watts: Number(appliance.watts),
            qty: Number(appliance.qty),
            hours: Number(appliance.hours),
          }
        : item
    );
    return {
      isDemoMode: true,
      appliance: enrichAppliances([appliance], demoStore.settings.ratePerKwh)[0],
    };
  },

  async deleteAppliance(id) {
    await wait(140);
    demoStore.appliances = demoStore.appliances.filter((item) => item.id !== id);
    return { isDemoMode: true, deletedId: id };
  },

  async getPrediction() {
    await wait(140);
    return buildPredictionSummary(demoStore.appliances, demoStore.settings);
  },

  async getSettings() {
    await wait(100);
    return { isDemoMode: true, settings: { ...demoStore.settings } };
  },

  async saveSettings(newSettings) {
    await wait(150);
    demoStore.settings = { ...demoStore.settings, ...newSettings };
    return { isDemoMode: true, settings: { ...demoStore.settings } };
  },

  async logUsage(entries) {
    await wait(180);
    const rate = demoStore.settings.ratePerKwh;
    const savedLogs = entries.map((entry, idx) => {
      const hours = entry.minutes / 60;
      const kwh = Number((((entry.watts || 1000) * (entry.qty || 1) * hours) / 1000).toFixed(2));
      const durationLabel =
        entry.minutes >= 60
          ? `${(entry.minutes / 60).toFixed(1)} hrs logged`
          : `${entry.minutes} mins`;

      return {
        id: `log-${Date.now()}-${idx}`,
        applianceId: entry.applianceId,
        applianceName: entry.name,
        durationMinutes: entry.minutes,
        durationLabel,
        kwh,
        cost: Number((kwh * rate).toFixed(2)),
        dateLabel: 'Just now',
      };
    });

    demoStore.usageLogs = [...savedLogs, ...demoStore.usageLogs].slice(0, 8);
    const totalKwh = Number(savedLogs.reduce((s, item) => s + item.kwh, 0).toFixed(2));
    const totalCost = Number((totalKwh * rate).toFixed(2));

    return {
      isDemoMode: true,
      savedLogs,
      totalKwh,
      totalCost,
    };
  },

  async simulateSavings(adjustments) {
    await wait(100);
    const rate = demoStore.settings.ratePerKwh;
    const enriched = enrichAppliances(demoStore.appliances, rate);
    const currentBill = enriched.reduce((sum, item) => sum + item.monthlyCost, 0);

    let proposedBill = 0;
    let totalSavedKwh = 0;

    enriched.forEach((device) => {
      const override = adjustments.find((adj) => adj.applianceId === device.id);
      const proposedHours = override ? Number(override.proposedHours) : device.hours;
      const proposedKwh = ((device.watts * device.qty * proposedHours) / 1000) * 30;
      const proposedCost = proposedKwh * rate;
      proposedBill += proposedCost;
      totalSavedKwh += device.monthlyKwh - proposedKwh;
    });

    const monthlySavingsRm = currentBill - proposedBill;

    return {
      isDemoMode: true,
      isIllustrativeEstimate: true,
      currentBill: Number(currentBill.toFixed(2)),
      proposedBill: Number(Math.max(0, proposedBill).toFixed(2)),
      monthlySavingsRm: Number(monthlySavingsRm.toFixed(2)),
      energySavedKwh: Number(totalSavedKwh.toFixed(1)),
    };
  },

  async askAdvice({ message, weather = 'Sunny' }) {
    await wait(380);
    const trimmed = (message || '').trim();
    const lower = trimmed.toLowerCase();
    const rate = demoStore.settings.ratePerKwh;
    const budget = demoStore.settings.monthlyBudget;

    if (!trimmed) {
      return {
        isDemoMode: true,
        status: 'error',
        reply: 'Please enter a message describing your appliance usage or energy question.',
      };
    }

    // Check if user wants to log usage
    const parsedItems = parseUsageMessage(trimmed, demoStore.appliances);
    if (parsedItems.length > 0) {
      return {
        isDemoMode: true,
        status: 'confirmation',
        reply:
          'Demo Parser: I matched these registered appliances from your message. Please verify the durations and click "Confirm & Save" before anything is recorded.',
        parsedItems,
      };
    }

    // Clarification state if user mentions usage or an appliance without a duration
    const mentionsUsageVerb =
      lower.includes('used') || lower.includes('ran') || lower.includes('turned on') || lower.includes('log');
    if (mentionsUsageVerb) {
      return {
        isDemoMode: true,
        status: 'clarification',
        reply:
          'Quick clarification: which registered appliance did you use and for how long? For example: "Today I used my AC for 4 hours and rice cooker for 30 minutes."',
      };
    }

    // Weather-aware advice responses (clearly labelled as demo estimates)
    if (lower.includes('temperature') || lower.includes('reduce my ac') || lower.includes('ac bill')) {
      const recTemp =
        weather === 'Rainy'
          ? '26°C or Fan-only mode'
          : weather === 'Cloudy'
          ? '25°C with Eco mode'
          : '24°C with Eco Sleep timer';
      return {
        isDemoMode: true,
        status: 'advice',
        reply: `Demo Tip (${weather} weather): Consider setting your Air Conditioner to ${recTemp} and pairing it with a ceiling fan. At RM ${rate.toFixed(
          2
        )}/kWh, trimming 1 hour of daily compressor runtime on a 1,200W unit can save roughly RM ${(
          1.2 *
          30 *
          rate
        ).toFixed(2)}/month (illustrative estimate depending on room insulation and inverter duty cycle).`,
      };
    }

    if (lower.includes('laundry') || lower.includes('wash')) {
      const dryAdvice =
        weather === 'Sunny'
          ? 'Because today is Sunny, air-drying outdoors avoids extra spin/dryer electricity.'
          : `Because today is ${weather}, use a high-speed spin cycle and hang clothes in a ventilated area with a fan rather than heated drying.`;
      return {
        isDemoMode: true,
        status: 'advice',
        reply: `Demo Laundry Plan (${weather}): Consolidate smaller washes into 3 full cold-water cycles per week instead of daily partial loads. ${dryAdvice}`,
      };
    }

    if (lower.includes('cooking') || lower.includes('cooker')) {
      const cookingDevices = demoStore.appliances.filter((a) => a.category === 'Cooking Appliance');
      const topCooker = cookingDevices[0];
      if (topCooker) {
        const kwhMo = (((topCooker.watts * topCooker.qty * topCooker.hours) / 1000) * 30).toFixed(1);
        return {
          isDemoMode: true,
          status: 'advice',
          reply: `Demo Breakdown: Among your registered cooking devices, "${topCooker.name}" (${topCooker.watts}W) is estimated at ${kwhMo} kWh/month. Turning off Keep-Warm mode after 20 minutes helps cut standby draw.`,
        };
      }
      return {
        isDemoMode: true,
        status: 'advice',
        reply:
          'Demo Tip: You have no cooking appliances registered yet. Add your rice cooker, kettle, or induction hob in My Devices to estimate their share.',
      };
    }

    if (lower.includes('save') || lower.includes('30') || lower.includes('budget')) {
      return {
        isDemoMode: true,
        status: 'advice',
        reply: `Demo Budget Strategy (Target RM ${budget}): (1) Trim 1 hr/day of AC runtime (-RM ${(
          1.2 *
          30 *
          rate
        ).toFixed(2)} est.), (2) Cut water heater usage by 10 mins/day (-RM ${(
          3.0 *
          (10 / 60) *
          30 *
          rate
        ).toFixed(2)} est.), and (3) Run cold-water laundry cycles. Try the Insights simulator to test exact slider values.`,
      };
    }

    return {
      isDemoMode: true,
      status: 'advice',
      reply: `Demo Assistant (${weather}): Your current estimated rate is RM ${rate.toFixed(
        2
      )}/kWh against a RM ${budget} monthly budget. You can type appliance usage like "Used AC for 3 hours" to log usage, or ask about AC, laundry, or cooking savings.`,
    };
  },

  async generateReport() {
    await wait(160);
    const summary = buildPredictionSummary(demoStore.appliances, demoStore.settings);
    const header = 'Appliance,Category,Room,Wattage(W),Quantity,HoursPerDay,EstMonthlyKwh,EstMonthlyCost(RM)';
    const rows = summary.appliances.map(
      (a) =>
        `"${a.name}","${a.category}","${a.room}",${a.watts},${a.qty},${a.hours},${a.monthlyKwh},${a.monthlyCost.toFixed(
          2
        )}`
    );
    const csvContent = [
      `# SaveTheWatt Energy Estimate Report (Demo Mode)`,
      `# Rate: RM ${demoStore.settings.ratePerKwh.toFixed(2)}/kWh | Budget: RM ${demoStore.settings.monthlyBudget}`,
      `# Predicted Monthly Bill: RM ${summary.predictedMonthlyBill.toFixed(2)} (${summary.estimatedMonthlyKwh} kWh)`,
      header,
      ...rows,
    ].join('\n');

    return {
      isDemoMode: true,
      filename: 'SaveTheWatt_Energy_Report.csv',
      csvContent,
    };
  },
};
