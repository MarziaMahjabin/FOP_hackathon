import React, { useState } from 'react';
import { Icon, getCategoryIconName } from '../common/Icon';
import {
  APPLIANCE_CATEGORIES,
  HOUSEHOLD_ROOMS,
  QUICK_ADD_PRESETS,
} from '../../data/mockData';

/**
 * Onboarding Step 3: Add Household Appliances.
 * Features priority quick-add presets (AC, Washer, Cooking), full appliance form,
 * live list with estimated monthly kWh/cost preview, and Skip / Go to Dashboard buttons.
 */
export function ApplianceSetup({
  ratePerKwh,
  appliances,
  onAddAppliance,
  onRemoveAppliance,
  onBack,
  onSkip,
  onComplete,
}) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Air Conditioner');
  const [room, setRoom] = useState('Master Bedroom');
  const [watts, setWatts] = useState(1000);
  const [qty, setQty] = useState(1);
  const [hours, setHours] = useState(4);
  const [formError, setFormError] = useState('');

  const numericRate = parseFloat(ratePerKwh) || 0.43;

  const handlePrefill = (preset) => {
    setName(preset.name);
    setCategory(preset.category);
    setRoom(preset.room);
    setWatts(preset.watts);
    setQty(1);
    setHours(preset.hours);
    setFormError('');
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedWatts = parseInt(watts, 10);
    const parsedQty = parseInt(qty, 10);
    const parsedHours = parseFloat(hours);

    if (!trimmedName) {
      setFormError('Please enter an appliance name.');
      return;
    }
    if (Number.isNaN(parsedWatts) || parsedWatts < 1) {
      setFormError('Wattage must be at least 1W.');
      return;
    }
    if (Number.isNaN(parsedQty) || parsedQty < 1 || parsedQty > 20) {
      setFormError('Quantity must be between 1 and 20.');
      return;
    }
    if (Number.isNaN(parsedHours) || parsedHours < 0.25 || parsedHours > 24) {
      setFormError('Daily usage hours must be between 0.25 and 24 hours.');
      return;
    }

    onAddAppliance({
      id: Date.now(),
      name: trimmedName,
      category,
      room: room || 'Other',
      watts: parsedWatts,
      qty: parsedQty,
      hours: parsedHours,
    });
    setName('');
    setFormError('');
  };

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div style={{ maxWidth: '672px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h1 className="text-display-lg">Add your household appliances</h1>
          <p className="text-body-lg text-muted">
            Start with high-impact devices like air conditioners, washing machines, and cooking
            appliances. You can add more or skip for now.
          </p>
        </div>
        <button
          type="button"
          onClick={onSkip}
          className="btn btn-secondary"
          style={{ borderColor: 'transparent', color: 'var(--color-on-surface-muted)' }}
        >
          Skip this step
        </button>
      </div>

      {/* Quick-Add Priority Presets */}
      <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <h2 className="text-title-md">Quick-add common appliances</h2>
          <span className="text-body-sm text-muted">Tap to pre-fill form</span>
        </div>

        <div className="quick-add-grid">
          {QUICK_ADD_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePrefill(preset)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                padding: '12px 8px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: preset.priority
                  ? 'var(--color-accent-container)'
                  : 'var(--color-surface-subtle)',
                border: preset.priority
                  ? '1px solid rgba(16, 46, 42, 0.3)'
                  : '1px solid var(--color-outline)',
                color: 'var(--color-on-surface)',
              }}
            >
              <Icon
                name={preset.icon}
                size={22}
                className={preset.priority ? 'text-primary' : ''}
              />
              <span className="text-label-sm">{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Form + Registered List */}
      <div className="grid-12" style={{ alignItems: 'start' }}>
        <form
          onSubmit={handleAdd}
          className="card col-span-5"
          style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}
        >
          <h2 className="text-title-md">Appliance details</h2>

          <div className="form-field">
            <label htmlFor="onboard-app-name" className="text-label-md">
              Appliance Name *
            </label>
            <input
              id="onboard-app-name"
              type="text"
              placeholder="e.g. Living Room Inverter AC"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-field">
              <label htmlFor="onboard-app-cat" className="text-label-md">
                Category
              </label>
              <select
                id="onboard-app-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="select"
              >
                {APPLIANCE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="onboard-app-room" className="text-label-md">
                Room (Optional)
              </label>
              <select
                id="onboard-app-room"
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="select"
              >
                {HOUSEHOLD_ROOMS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div className="form-field">
              <label htmlFor="onboard-app-watts" className="text-label-md">
                Wattage (W) *
              </label>
              <input
                id="onboard-app-watts"
                type="number"
                min="1"
                value={watts}
                onChange={(e) => setWatts(e.target.value)}
                className="input tabular-nums"
              />
            </div>

            <div className="form-field">
              <label htmlFor="onboard-app-qty" className="text-label-md">
                Quantity *
              </label>
              <input
                id="onboard-app-qty"
                type="number"
                min="1"
                max="20"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="input tabular-nums"
              />
            </div>

            <div className="form-field">
              <label htmlFor="onboard-app-hours" className="text-label-md">
                Hrs / day *
              </label>
              <input
                id="onboard-app-hours"
                type="number"
                step="0.25"
                min="0.25"
                max="24"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="input tabular-nums"
              />
            </div>
          </div>

          {formError && (
            <p className="text-body-sm text-error" role="alert">
              {formError}
            </p>
          )}

          <button type="submit" className="btn btn-accent" style={{ width: '100%' }}>
            <Icon name="add" size={18} />
            <span>Add Appliance to List</span>
          </button>
        </form>

        {/* Registered Appliances Preview */}
        <div
          className="card col-span-7"
          style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
            <div>
              <h2 className="text-title-md">Your registered appliances</h2>
              <p className="text-body-sm text-muted">
                Estimated monthly impact updates as you add devices.
              </p>
            </div>
            <span className="badge badge-subtle tabular-nums" style={{ padding: '5px 12px' }}>
              {appliances.length} {appliances.length === 1 ? 'device' : 'devices'}
            </span>
          </div>

          {appliances.length === 0 ? (
            <div
              style={{
                padding: '40px 16px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--color-surface-subtle)',
                border: '1px dashed var(--color-outline)',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Icon name="devices" size={32} className="text-muted" />
              <p className="text-title-md">No appliances added yet</p>
              <p className="text-body-sm text-muted" style={{ maxWidth: '340px' }}>
                Use a quick-add preset above or skip this step and add devices later from your
                dashboard.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {appliances.map((device) => {
                const monthlyKwh = ((device.watts * device.qty * device.hours) / 1000) * 30;
                const monthlyCost = monthlyKwh * numericRate;
                return (
                  <div
                    key={device.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '14px',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: 'var(--color-surface-subtle)',
                      border: '1px solid var(--color-outline-variant)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                      <span
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: 'var(--radius-md)',
                          backgroundColor: 'var(--color-surface-card)',
                          border: '1px solid var(--color-outline)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--color-primary)',
                          flexShrink: 0,
                        }}
                      >
                        <Icon name={getCategoryIconName(device.category)} size={20} />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <p className="font-headline text-label-lg">{device.name}</p>
                        <p className="text-body-sm text-muted tabular-nums">
                          {device.category} · {device.room} · {device.watts}W × {device.qty} ·{' '}
                          {device.hours}h/day
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                      <div style={{ textAlign: 'right' }}>
                        <p className="font-headline text-label-md tabular-nums">
                          RM {monthlyCost.toFixed(2)}/mo
                        </p>
                        <p className="text-body-sm text-muted tabular-nums">
                          {monthlyKwh.toFixed(1)} kWh
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveAppliance(device.id)}
                        aria-label={`Remove ${device.name}`}
                        className="icon-btn icon-btn-ghost"
                        style={{ color: 'var(--color-on-surface-muted)' }}
                      >
                        <Icon name="delete" size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          paddingTop: '16px',
          borderTop: '1px solid var(--color-outline)',
        }}
      >
        <button type="button" onClick={onBack} className="btn btn-secondary">
          <Icon name="arrow_back" size={18} />
          <span>Back</span>
        </button>

        <button type="button" onClick={onComplete} className="btn btn-primary btn-lg">
          <span>Go to My Dashboard</span>
          <Icon name="arrow_forward" size={18} />
        </button>
      </div>
    </section>
  );
}
