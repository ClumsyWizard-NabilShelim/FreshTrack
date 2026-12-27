import {
  LayoutDashboard,
  Refrigerator,
  Clock,
  UtensilsCrossed,
  BarChart3,
  Settings,
  Leaf,
  AlertTriangle,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Home', fullLabel: 'Dashboard', icon: LayoutDashboard },
  { id: 'inventory', label: 'Inventory', fullLabel: 'My Inventory', icon: Refrigerator },
  { id: 'use-first', label: 'Use First', fullLabel: 'Use First', icon: Clock },
  { id: 'meals', label: 'Meals', fullLabel: 'Meal Suggestions', icon: UtensilsCrossed },
  { id: 'reports', label: 'Reports', fullLabel: 'Waste Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', fullLabel: 'Settings', icon: Settings },
];

export default function Sidebar({ activeTab, onSelectTab, urgentCount = 0 }) {
  return (
    <>
      {/* Mobile Top Brand Header */}
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-pantry-card/95 backdrop-blur border-b border-pantry-border">
        <div className="flex items-center gap-2.5">
          <img
            src="/icon.png"
            alt="FreshTrack logo"
            className="w-10 h-10 rounded-lg object-contain"
          />
          <span className="font-serif font-semibold text-lg text-pantry-ink">FreshTrack</span>
        </div>
        <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-pantry-honey-soft text-amber-900 border border-[#EAD9B0]">
          Estimates only
        </span>
      </header>

      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex flex-col w-64 min-h-screen bg-pantry-card border-r border-pantry-border shrink-0">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-pantry-border/70">
          <img
            src="/icon.png"
            alt="FreshTrack logo"
            className="w-10 h-10 rounded-lg object-contain"
          />
          <div>
            <h1 className="font-serif font-semibold text-xl text-pantry-ink leading-tight">
              FreshTrack
            </h1>
            <p className="text-xs text-pantry-muted">Household Pantry</p>
          </div>
        </div>

        <nav className="flex flex-col gap-1 p-3 mt-1">
          {NAV_ITEMS.map(({ id, fullLabel, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-pantry-sage-soft text-pantry-sage-dark'
                    : 'text-pantry-muted hover:bg-pantry-oat/70 hover:text-pantry-ink'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  {fullLabel}
                </span>
                {id === 'use-first' && urgentCount > 0 && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-pantry-honey-soft text-amber-900">
                    {urgentCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto p-4 m-3 rounded-2xl bg-pantry-oat/80 border border-pantry-border text-xs text-pantry-ink/80">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-pantry-honey" />
            <p className="leading-relaxed">
              <strong className="text-pantry-ink">Kitchen note:</strong> Freshness dates are
              estimates, not safety guarantees. Always inspect food first.
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile Fixed Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 grid grid-cols-6 bg-pantry-card/95 backdrop-blur border-t border-pantry-border pb-[env(safe-area-inset-bottom)]">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`relative flex flex-col items-center justify-center py-2.5 gap-1 text-[10px] font-medium transition-colors ${
                isActive ? 'text-pantry-sage-dark' : 'text-pantry-muted'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {id === 'use-first' && urgentCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 flex items-center justify-center text-[9px] font-bold rounded-full bg-pantry-clay text-white">
                    {urgentCount}
                  </span>
                )}
              </div>
              <span className="truncate max-w-full px-0.5">{label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}