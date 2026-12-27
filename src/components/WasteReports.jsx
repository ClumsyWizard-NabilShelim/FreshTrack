import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { BarChart3, ShieldCheck, Trash2 } from 'lucide-react';

const PIE_COLORS = ['#B85C38', '#C48B28', '#4D6B53', '#8C7A6B', '#A3988C'];

export default function WasteReports({ activityLog }) {
  const usedEntries = activityLog.filter(
    (entry) => entry.action === 'used' || entry.action === 'partial'
  );
  const discardedEntries = activityLog.filter((entry) => entry.action === 'discarded');

  const estimatedPreventionValue = usedEntries
    .filter((entry) => entry.wasPriority)
    .reduce((sum, entry) => sum + (Number(entry.estimatedValue) || 0), 0);

  const recordedWasteValue = discardedEntries.reduce(
    (sum, entry) => sum + (Number(entry.estimatedValue) || 0),
    0
  );

  // Used vs. Discarded count chart
  const summaryData = [
    { name: 'Used / Partial', count: usedEntries.length },
    { name: 'Discarded', count: discardedEntries.length },
  ];

  // Discard reasons pie chart
  const reasonMap = discardedEntries.reduce((acc, entry) => {
    const key = entry.reason || 'other';
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const reasonData = Object.entries(reasonMap).map(([name, value]) => ({ name, value }));

  // Simple monthly trend (baseline + live current month derived from activityLog)
  const now = new Date();
  const currentMonthKey = now.toISOString().slice(0, 7);
  const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthKey = prevMonth.toISOString().slice(0, 7);

  const monthLabel = (ym) =>
    new Date(`${ym}-01T00:00:00`).toLocaleString('en-US', { month: 'short' });

  const sumByMonth = (ym) => {
    const inMonth = activityLog.filter((entry) => (entry.date || '').startsWith(ym));
    return {
      month: monthLabel(ym),
      used: inMonth.filter((e) => e.action === 'used' || e.action === 'partial').length,
      discarded: inMonth.filter((e) => e.action === 'discarded').length,
    };
  };

  const monthlyData = [
    { month: 'Baseline (-2m)', used: 14, discarded: 4 },
    sumByMonth(prevMonthKey),
    sumByMonth(currentMonthKey),
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-emerald-600" />
          Waste Reports
        </h2>
        <p className="text-sm text-pantry-muted">
          Updates live from your logged Used / Partial / Discarded actions
        </p>
      </div>

      {/* Distinguish Recorded Waste vs Estimated Prevention */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-pantry-sage-soft/70 border border-emerald-200 flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
              Estimated Prevention (Non-guaranteed)
            </p>
            <p className="text-3xl font-bold text-emerald-900 mt-1">
              RM {estimatedPreventionValue.toFixed(2)}
            </p>
            <p className="text-xs text-pantry-sage-dark mt-1">
              Value of priority items marked used before spoiling
            </p>
          </div>
          <ShieldCheck className="w-6 h-6 text-pantry-sage-dark" />
        </div>

        <div className="p-5 rounded-2xl bg-rose-50/70 border border-rose-200 flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-rose-800">
              Recorded Waste (Actual Logged)
            </p>
            <p className="text-3xl font-bold text-rose-900 mt-1">
              RM {recordedWasteValue.toFixed(2)}
            </p>
            <p className="text-xs text-rose-700 mt-1">
              {discardedEntries.length} discarded {discardedEntries.length === 1 ? 'item' : 'items'} logged
            </p>
          </div>
          <Trash2 className="w-6 h-6 text-rose-700" />
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl bg-pantry-card border border-pantry-border">
          <h3 className="font-semibold text-slate-900 mb-3">Used vs. Discarded</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summaryData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5DDD0" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis allowDecimals={false} fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-pantry-card border border-pantry-border">
          <h3 className="font-semibold text-slate-900 mb-3">Discard Reasons</h3>
          {reasonData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-sm text-slate-400">
              No discarded items logged yet.
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={reasonData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {reasonData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="p-5 rounded-2xl bg-pantry-card border border-pantry-border">
        <div className="mb-3">
          <h3 className="font-semibold text-slate-900">Monthly Trend</h3>
          <p className="text-xs text-pantry-muted">
            Includes one labeled historical baseline month alongside live local logs
          </p>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="used" name="Used / Partial" fill="#4D6B53" radius={[4, 4, 0, 0]} />
              <Bar dataKey="discarded" name="Discarded" fill="#B85C38" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}