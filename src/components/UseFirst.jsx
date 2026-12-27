import { Clock, Check, UtensilsCrossed, Info } from 'lucide-react';
import { getFreshnessInfo, sortByUrgency } from '../utils/freshness';

const STATUS_STYLE = {
  'Past estimate': {
    badge: 'bg-pantry-clay-soft text-pantry-clay border-[#E9C9BC]',
    card: 'border-red-200 bg-red-50/40',
  },
  'Use soon': {
    badge: 'bg-pantry-honey-soft text-amber-900 border-[#EAD9B0]',
    card: 'border-amber-200 bg-amber-50/40',
  },
  Fresh: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    card: 'border-pantry-border bg-pantry-card',
  },
};

export default function UseFirst({ inventory, onLogActivity, onFindMeals }) {
  const ranked = sortByUrgency(inventory).map((item) => ({
    item,
    freshness: getFreshnessInfo(item),
  }));

  const urgentCount = ranked.filter((x) => x.freshness.status !== 'Fresh').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Clock className="w-6 h-6 text-amber-600" />
            Use First
          </h2>
          <p className="text-sm text-pantry-muted">
            {urgentCount} items need priority attention · Sorted by shortest estimated window
          </p>
        </div>
        <button
          type="button"
          onClick={onFindMeals}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-pantry-sage text-white text-sm font-medium hover:bg-pantry-sage-dark"
        >
          <UtensilsCrossed className="w-4 h-4" />
          Match Recipes
        </button>
      </div>

      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
        <p>
          Freshness windows are rule-based estimates, not safety guarantees. Always inspect
          smell, texture, and packaging before consuming—especially for items marked{' '}
          <strong>Past estimate</strong>.
        </p>
      </div>

      <div className="space-y-3">
        {ranked.map(({ item, freshness }) => {
          const style = STATUS_STYLE[freshness.status] || STATUS_STYLE.Fresh;
          const dayLabel =
            freshness.daysLeft < 0
              ? `${Math.abs(freshness.daysLeft)}d past estimate`
              : freshness.daysLeft === 0
                ? 'Estimated today'
                : `${freshness.daysLeft}d left`;

          return (
            <div
              key={item.id}
              className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 ${style.card}`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-slate-900">{item.name}</h3>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${style.badge}`}
                  >
                    {freshness.status}
                  </span>
                  <span className="text-xs text-pantry-muted font-medium">{dayLabel}</span>
                </div>
                <p className="text-xs text-pantry-muted">
                  {item.quantity} {item.unit} · {item.category} · {item.location} · Est.{' '}
                  {freshness.estDate}
                </p>
                <p className="text-xs text-pantry-muted">Basis: {freshness.basis}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onFindMeals(item.name)}
                  className="px-3 py-1.5 rounded-lg border border-pantry-border bg-pantry-card text-xs font-medium text-slate-700 hover:bg-pantry-oat/60"
                >
                  Find Meal
                </button>
                <button
                  type="button"
                  onClick={() => onLogActivity(item.id, 'used')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-pantry-sage text-white text-xs font-medium hover:bg-pantry-sage-dark"
                >
                  <Check className="w-3.5 h-3.5" />
                  Mark Used
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}