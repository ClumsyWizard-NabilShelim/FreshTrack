import { ArrowRight, CheckCircle2, Clock, AlertCircle, Package, Sparkles } from 'lucide-react';
import { getFreshnessInfo, sortByUrgency } from '../utils/freshness';
import { matchRecipesToInventory } from '../utils/recipeMatcher';

const STATUS_BADGE = {
  'Past estimate': 'bg-pantry-clay-soft text-pantry-clay border-[#E9C9BC]',
  'Use soon': 'bg-pantry-honey-soft text-amber-900 border-[#EAD9B0]',
  Fresh: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

export default function Dashboard({
  inventory,
  activityLog,
  settings,
  onNavigate,
  onQuickUse,
}) {
  const enriched = sortByUrgency(inventory).map((item) => ({
    item,
    freshness: getFreshnessInfo(item),
  }));

  const totalItems = inventory.length;
  const useSoonCount = enriched.filter((x) => x.freshness.status === 'Use soon').length;
  const pastEstimateCount = enriched.filter((x) => x.freshness.status === 'Past estimate').length;

  const usedEntries = activityLog.filter(
    (entry) => entry.action === 'used' || entry.action === 'partial'
  );
  const discardedEntries = activityLog.filter((entry) => entry.action === 'discarded');

  const foodMarkedUsedCount = usedEntries.length;
  const estimatedSavedValue = usedEntries
    .filter((entry) => entry.wasPriority)
    .reduce((sum, entry) => sum + (Number(entry.estimatedValue) || 0), 0);
  const recordedWasteValue = discardedEntries.reduce(
    (sum, entry) => sum + (Number(entry.estimatedValue) || 0),
    0
  );

  const urgentPreview = enriched
    .filter((x) => x.freshness.status !== 'Fresh')
    .slice(0, 4);

  const topRecipe = (recipes) => recipes[0] || null;
  const bestRecipe = topRecipe(
    matchRecipesToInventory(
      [
        {
          id: 'r-fried-rice',
          title: 'Garlic Egg & Leftover Rice Skillet',
          ingredients: ['rice', 'egg', 'garlic', 'onion', 'soy sauce'],
        },
        {
          id: 'r-chicken-spinach',
          title: 'Pan-Seared Chicken & Spinach Bowl',
          ingredients: ['chicken', 'spinach', 'garlic', 'butter'],
        },
        {
          id: 'r-tomato-melt',
          title: 'Cheesy Tomato Toast Melt',
          ingredients: ['bread', 'cheese', 'tomato', 'butter'],
        },
      ],
      inventory
    )
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
          <p className="text-sm text-pantry-muted">
            {settings.householdName} · {settings.householdSize}{' '}
            {settings.householdSize === 1 ? 'person' : 'people'} · Live local state
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('inventory')}
          className="px-4 py-2 rounded-lg bg-pantry-sage text-white text-sm font-medium hover:bg-pantry-sage-dark transition-colors"
        >
          + Add or Import Food
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KpiCard
          label="Total Inventory"
          value={totalItems}
          sub="Active tracked groceries"
          icon={Package}
          tone="slate"
        />
        <KpiCard
          label="Needs Attention"
          value={useSoonCount}
          sub="Estimated Use soon"
          icon={Clock}
          tone="amber"
        />
        <KpiCard
          label="Past Estimate"
          value={pastEstimateCount}
          sub="Inspect before eating"
          icon={AlertCircle}
          tone="red"
        />
        <KpiCard
          label="Marked Used"
          value={foodMarkedUsedCount}
          sub={`Est. saved: RM ${estimatedSavedValue.toFixed(2)}`}
          icon={CheckCircle2}
          tone="emerald"
        />
      </div>

      {/* Waste Prevention Summary Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-5 rounded-2xl bg-pantry-card border border-pantry-border space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900">Priority Queue Preview</h3>
              <p className="text-xs text-pantry-muted">
                Sorted automatically from most urgent to freshest
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('use-first')}
              className="inline-flex items-center gap-1 text-sm font-medium text-pantry-sage-dark hover:text-emerald-800"
            >
              Open Use First <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {urgentPreview.length === 0 ? (
            <p className="text-sm text-pantry-muted py-4">
              No items are currently flagged as Use soon or Past estimate.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {urgentPreview.map(({ item, freshness }) => (
                <div
                  key={item.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-900">{item.name}</span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full border ${
                          STATUS_BADGE[freshness.status]
                        }`}
                      >
                        {freshness.status}
                      </span>
                    </div>
                    <p className="text-xs text-pantry-muted mt-0.5">
                      {item.quantity} {item.unit} · {item.location} · Est. {freshness.estDate}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onQuickUse(item.id, 'used')}
                    className="px-3 py-1.5 rounded-lg border border-pantry-border text-xs font-medium text-slate-700 hover:bg-pantry-oat/60"
                  >
                    Mark Used
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-pantry-card border border-pantry-border flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-pantry-sage-dark font-semibold">
              <Sparkles className="w-4 h-4" />
              <h3>Waste-Prevention Summary</h3>
            </div>
            <div className="text-sm space-y-2 text-pantry-muted">
              <div className="flex justify-between">
                <span>Estimated prevention (priority used)</span>
                <span className="font-semibold text-pantry-sage-dark">
                  RM {estimatedSavedValue.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Recorded waste (discarded)</span>
                <span className="font-semibold text-rose-700">
                  RM {recordedWasteValue.toFixed(2)}
                </span>
              </div>
            </div>
            {bestRecipe && (
              <div className="p-3 rounded-lg bg-pantry-oat/60 border border-pantry-border text-xs space-y-1">
                <p className="font-semibold text-slate-800">Top meal match</p>
                <p className="text-pantry-muted">{bestRecipe.title}</p>
                <p className="text-pantry-muted">
                  {bestRecipe.available.length}/{bestRecipe.ingredients.length} ingredients ready
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="w-full py-2 rounded-lg border border-pantry-border text-sm font-medium text-slate-700 hover:bg-pantry-oat/60"
          >
            View Waste Reports
          </button>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value, sub, icon: Icon, tone }) {
  const tones = {
    slate: 'bg-pantry-oat/60 text-slate-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-red-50 text-red-700',
    emerald: 'bg-pantry-sage-soft text-pantry-sage-dark',
  };

  return (
    <div className="p-5 rounded-2xl bg-pantry-card border border-pantry-border flex items-start justify-between">
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-pantry-muted">{label}</p>
        <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
        <p className="text-xs text-pantry-muted mt-1">{sub}</p>
      </div>
      <div className={`p-2.5 rounded-lg ${tones[tone]}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}