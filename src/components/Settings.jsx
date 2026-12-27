import { Settings as SettingsIcon, RotateCcw, Check } from 'lucide-react';

const FUTURE_FEATURES = [
  'Cloud sync & multi-device accounts',
  'Automated receipt OCR camera scanning',
  'AI image freshness analysis',
  'Real push notifications',
  'Smart fridge sensors',
  'Subscription billing & payments',
];

export default function Settings({ settings, onUpdateSettings, onResetDemo }) {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <SettingsIcon className="w-6 h-6 text-slate-700" />
          Settings
        </h2>
        <p className="text-sm text-pantry-muted">
          Visual mock-up for household preferences and demo controls
        </p>
      </div>

      {/* Household Preferences */}
      <div className="p-5 rounded-2xl bg-pantry-card border border-pantry-border space-y-4">
        <h3 className="font-semibold text-slate-900">Household Profile</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <label className="block">
            <span className="text-xs font-medium text-pantry-muted">Household Name</span>
            <input
              value={settings.householdName}
              onChange={(e) => onUpdateSettings({ householdName: e.target.value })}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-pantry-border"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-pantry-muted">Household Size</span>
            <input
              type="number"
              min="1"
              max="12"
              value={settings.householdSize}
              onChange={(e) =>
                onUpdateSettings({ householdSize: Number(e.target.value) || 1 })
              }
              className="mt-1 w-full px-3 py-2 rounded-lg border border-pantry-border"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-pantry-muted">Units</span>
            <select
              value={settings.units}
              onChange={(e) => onUpdateSettings({ units: e.target.value })}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-pantry-border bg-pantry-card"
            >
              <option value="metric">Metric (g / kg / L)</option>
              <option value="imperial">Imperial (oz / lb)</option>
            </select>
          </label>
          <label className="flex items-center gap-2 pt-5">
            <input
              type="checkbox"
              checked={settings.notificationsEnabled}
              onChange={(e) =>
                onUpdateSettings({ notificationsEnabled: e.target.checked })
              }
            />
            <span className="text-sm text-slate-700">
              Enable priority alerts (mock-up toggle)
            </span>
          </label>
        </div>
      </div>

      {/* Subscription Mock-up */}
      <div className="p-5 rounded-2xl bg-pantry-card border border-pantry-border space-y-4">
        <div>
          <h3 className="font-semibold text-slate-900">Plan Comparison (Mock-up Only)</h3>
          <p className="text-xs text-pantry-muted">
            No billing or authentication is active in this university showcase prototype.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl border border-emerald-300 bg-pantry-sage-soft/40 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-slate-900">Free</h4>
              <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-medium">
                Active Demo
              </span>
            </div>
            <p className="text-xl font-bold text-slate-900">RM 0</p>
            <ul className="text-xs text-pantry-muted space-y-1">
              <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600" /> Local inventory & Use First sorting</li>
              <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600" /> Predefined recipe matching</li>
              <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-emerald-600" /> Local waste reports</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl border border-pantry-border bg-pantry-oat/60 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-slate-900">FreshTrack Plus</h4>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-medium">
                Mock-up
              </span>
            </div>
            <p className="text-xl font-bold text-slate-900">RM 12 / mo</p>
            <ul className="text-xs text-pantry-muted space-y-1">
              <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-pantry-muted" /> Shared multi-device household sync</li>
              <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-pantry-muted" /> Full receipt OCR & auto-categorization</li>
              <li className="flex items-center gap-1.5"><Check className="w-3.5 h-3.5 text-pantry-muted" /> Smart expiry push notifications</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Out-of-Scope Roadmap & Reset */}
      <div className="p-5 rounded-2xl bg-pantry-card border border-pantry-border space-y-4">
        <div>
          <h3 className="font-semibold text-slate-900">Future Features (Out of Scope)</h3>
          <div className="flex flex-wrap gap-2 mt-2">
            {FUTURE_FEATURES.map((feat) => (
              <span
                key={feat}
                className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-pantry-muted"
              >
                {feat}
              </span>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-pantry-border/60 flex items-center justify-between flex-wrap gap-3">
          <p className="text-xs text-pantry-muted">
            Reset local browser storage back to the 18 preloaded sample items.
          </p>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 text-rose-700 text-sm font-medium hover:bg-rose-50"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
}