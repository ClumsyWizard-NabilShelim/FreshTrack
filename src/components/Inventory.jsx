import { useEffect, useState } from 'react';
import {
  Search,
  Plus,
  ReceiptText,
  Camera,
  Loader2,
  AlertTriangle,
  Pencil,
  Trash2,
  Check,
  MinusCircle,
  XCircle,
  X,
  Eraser,
} from 'lucide-react';
import {
  CATEGORIES,
  LOCATIONS,
  DISCARD_REASONS,
  createInventoryItem,
  createReceiptDraftLine,
} from '../data/contracts';
import { getFreshnessInfo } from '../utils/freshness';
import {
  SAMPLE_RECEIPTS,
  parseReceiptText,
  trimReceiptNoise,
} from '../utils/receiptParser';
import { scanReceiptImage } from '../utils/receiptOcr';

const STATUS_BADGE = {
  'Past estimate': 'bg-pantry-clay-soft text-pantry-clay border-[#E9C9BC]',
  'Use soon': 'bg-pantry-honey-soft text-amber-900 border-[#EAD9B0]',
  Fresh: 'bg-pantry-sage-soft text-pantry-sage-dark border-[#C9D8CB]',
};

const EMPTY_FORM = {
  name: '',
  quantity: 1,
  unit: 'unit',
  category: 'Produce',
  location: 'Fridge',
  addedDate: new Date().toISOString().slice(0, 10),
  openedDate: '',
  estimatedCost: 0,
  notes: '',
};

export default function Inventory({
  inventory,
  onAddItem,
  onBulkAddItems,
  onUpdateItem,
  onDeleteItem,
  onLogActivity,
}) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [discardTargetId, setDiscardTargetId] = useState(null);
  const [discardReason, setDiscardReason] = useState(DISCARD_REASONS[0]);

  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptText, setReceiptText] = useState('');
  const [draftLines, setDraftLines] = useState([]);
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');
  const [ocrStatus, setOcrStatus] = useState('idle');
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrMessage, setOcrMessage] = useState('');

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  const filtered = inventory.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
    const matchesLocation = locationFilter === 'All' || item.location === locationFilter;
    return matchesSearch && matchesCategory && matchesLocation;
  });

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, addedDate: new Date().toISOString().slice(0, 10) });
    setShowFormModal(true);
  };

  const openEditModal = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      category: item.category,
      location: item.location,
      addedDate: item.addedDate,
      openedDate: item.openedDate || '',
      estimatedCost: item.estimatedCost ?? 0,
      notes: item.notes || '',
    });
    setShowFormModal(true);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    if (editingId) {
      onUpdateItem(editingId, {
        ...form,
        quantity: Number(form.quantity) || 1,
        estimatedCost: Number(form.estimatedCost) || 0,
      });
    } else {
      onAddItem(createInventoryItem({ ...form, source: 'manual' }));
    }
    setShowFormModal(false);
  };

  const openReceiptModal = () => {
    setDraftLines([]);
    setReceiptText('');
    setOcrStatus('idle');
    setOcrProgress(0);
    setOcrMessage('');
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImagePreviewUrl('');
    setShowReceiptModal(true);
  };

  const handleReceiptImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    const preview = URL.createObjectURL(file);
    setImagePreviewUrl(preview);
    setOcrStatus('scanning');
    setOcrProgress(0);
    setOcrMessage('');

    try {
      const result = await scanReceiptImage(file, (pct) => setOcrProgress(pct));
      const trimmed = trimReceiptNoise(result.rawText);
      setReceiptText(trimmed || result.rawText);
      setOcrStatus('done');

      if (!result.needsFallback && result.drafts.length > 0) {
        setDraftLines(result.drafts);
        setOcrMessage(
          `OCR staged ${result.drafts.length} items (${Math.round(
            result.confidence
          )}% confidence). Review before adding.`
        );
      } else {
        setDraftLines([]);
        setOcrMessage(
          'OCR text is ready below—trim or edit lines, click Parse Receipt Lines, or add rows manually.'
        );
      }
    } catch {
      setOcrStatus('error');
      setOcrMessage(
        'Could not read the image. Paste lines, load a sample, or click Add Manual Row.'
      );
    }
  };

  const handleTrimNoise = () => {
    setReceiptText((prev) => trimReceiptNoise(prev));
    setOcrMessage('Removed common receipt headers/totals. Click Parse Receipt Lines.');
  };

  const handleParseReceipt = () => {
    const parsed = parseReceiptText(receiptText);
    setDraftLines(parsed);
    setOcrMessage(
      parsed.length > 0
        ? `Parsed ${parsed.length} draft rows. Edit or uncheck any before adding.`
        : 'No valid grocery lines found. Add a manual row below.'
    );
  };

  const handleAddManualDraftRow = () => {
    setDraftLines((prev) => [
      ...prev,
      createReceiptDraftLine('', {
        name: '',
        quantity: 1,
        unit: 'unit',
        category: 'Produce',
        location: 'Fridge',
        confidence: 1,
        selected: true,
      }),
    ]);
  };

  const updateDraftLine = (id, field, value) => {
    setDraftLines((prev) =>
      prev.map((line) => (line.id === id ? { ...line, [field]: value } : line))
    );
  };

  const removeDraftLine = (id) => {
    setDraftLines((prev) => prev.filter((line) => line.id !== id));
  };

  const handleCommitDrafts = () => {
    const today = new Date().toISOString().slice(0, 10);
    const itemsToAdd = draftLines
      .filter((d) => d.selected && d.name.trim())
      .map((d) =>
        createInventoryItem({
          name: d.name,
          quantity: Number(d.quantity) || 1,
          unit: d.unit || 'unit',
          category: d.category,
          location: d.location,
          addedDate: today,
          source: 'receipt',
        })
      );

    if (itemsToAdd.length > 0) {
      onBulkAddItems(itemsToAdd);
    }
    setDraftLines([]);
    setShowReceiptModal(false);
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-semibold text-pantry-ink">
            My Inventory
          </h2>
          <p className="text-xs sm:text-sm text-pantry-muted">
            {filtered.length} of {inventory.length} items shown
          </p>
        </div>
        <div className="grid grid-cols-2 sm:flex items-center gap-2">
          <button
            type="button"
            onClick={openReceiptModal}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-2 rounded-xl border border-pantry-border bg-pantry-card text-sm font-medium text-pantry-ink hover:bg-pantry-oat/70"
          >
            <ReceiptText className="w-4 h-4 shrink-0" />
            <span>Scan Receipt</span>
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 sm:py-2 rounded-xl bg-pantry-sage text-white text-sm font-medium hover:bg-pantry-sage-dark"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Add Food</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 p-3 sm:p-4 rounded-2xl bg-pantry-card border border-pantry-border">
        <div className="relative col-span-2 sm:flex-1 sm:min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-pantry-muted" />
          <input
            type="text"
            placeholder="Search food name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-pantry-border bg-pantry-bg focus:outline-none focus:ring-2 focus:ring-pantry-sage/40"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-2.5 py-2 text-sm rounded-xl border border-pantry-border bg-pantry-bg text-pantry-ink"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="px-2.5 py-2 text-sm rounded-xl border border-pantry-border bg-pantry-bg text-pantry-ink"
        >
          <option value="All">All Locations</option>
          {LOCATIONS.map((loc) => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>
      </div>

      {/* MOBILE CARD LIST */}
      <div className="md:hidden space-y-3">
        {filtered.length === 0 ? (
          <div className="p-6 text-center text-sm text-pantry-muted bg-pantry-card rounded-2xl border border-pantry-border">
            No matching items found.
          </div>
        ) : (
          filtered.map((item) => {
            const freshness = getFreshnessInfo(item);
            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-pantry-card border border-pantry-border space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-serif font-semibold text-pantry-ink truncate">
                      {item.name}
                    </h3>
                    <p className="text-xs text-pantry-muted mt-0.5">
                      {item.quantity} {item.unit} · {item.category} · {item.location}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                      STATUS_BADGE[freshness.status]
                    }`}
                  >
                    {freshness.status}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-pantry-muted">
                  <span>Est. {freshness.estDate}</span>
                  <span>Added: {item.addedDate}</span>
                  {item.openedDate && <span>Opened: {item.openedDate}</span>}
                </div>

                {item.notes && (
                  <p className="text-xs text-pantry-muted/80 italic">{item.notes}</p>
                )}

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-pantry-border/60">
                  <button
                    type="button"
                    onClick={() => onLogActivity(item.id, 'used')}
                    className="inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-pantry-sage-soft text-pantry-sage-dark text-xs font-medium"
                  >
                    <Check className="w-3.5 h-3.5" /> Used
                  </button>
                  <button
                    type="button"
                    onClick={() => onLogActivity(item.id, 'partial')}
                    className="inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-pantry-oat text-pantry-ink text-xs font-medium"
                  >
                    <MinusCircle className="w-3.5 h-3.5" /> Partial
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDiscardTargetId(discardTargetId === item.id ? null : item.id)
                    }
                    className="inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-pantry-clay-soft text-pantry-clay text-xs font-medium"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Discard
                  </button>
                </div>

                {discardTargetId === item.id && (
                  <div className="flex items-center gap-2 pt-1">
                    <select
                      value={discardReason}
                      onChange={(e) => setDiscardReason(e.target.value)}
                      className="flex-1 text-xs px-2.5 py-2 rounded-xl border border-pantry-border bg-pantry-bg"
                    >
                      {DISCARD_REASONS.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        onLogActivity(item.id, 'discarded', discardReason);
                        setDiscardTargetId(null);
                      }}
                      className="text-xs px-3 py-2 rounded-xl bg-pantry-clay text-white font-medium"
                    >
                      Confirm
                    </button>
                  </div>
                )}

                <div className="flex justify-end gap-4 text-xs text-pantry-muted">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="inline-flex items-center gap-1 hover:text-pantry-ink"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteItem(item.id)}
                    className="inline-flex items-center gap-1 hover:text-pantry-clay"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* DESKTOP TABLE */}
      <div className="hidden md:block overflow-x-auto rounded-2xl bg-pantry-card border border-pantry-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-pantry-oat/60 border-b border-pantry-border text-xs uppercase tracking-wide text-pantry-muted">
            <tr>
              <th className="px-4 py-3">Item</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Category / Location</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">Freshness</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-pantry-border/60">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-pantry-muted">
                  No matching items found.
                </td>
              </tr>
            ) : (
              filtered.map((item) => {
                const freshness = getFreshnessInfo(item);
                return (
                  <tr key={item.id} className="hover:bg-pantry-oat/30">
                    <td className="px-4 py-3">
                      <p className="font-medium text-pantry-ink">{item.name}</p>
                      {item.notes && (
                        <p className="text-xs text-pantry-muted">{item.notes}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-pantry-ink">
                      {item.quantity} {item.unit}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-pantry-ink">{item.category}</p>
                      <p className="text-xs text-pantry-muted">{item.location}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-pantry-muted whitespace-nowrap">
                      <p>Added: {item.addedDate}</p>
                      {item.openedDate && <p>Opened: {item.openedDate}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block text-xs px-2.5 py-0.5 rounded-full border ${
                          STATUS_BADGE[freshness.status]
                        }`}
                      >
                        {freshness.status}
                      </span>
                      <p className="text-xs text-pantry-muted mt-1">
                        Est. {freshness.estDate}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        <button
                          type="button"
                          title="Mark fully used"
                          onClick={() => onLogActivity(item.id, 'used')}
                          className="p-1.5 rounded-lg text-pantry-sage-dark hover:bg-pantry-sage-soft"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="Mark partially used"
                          onClick={() => onLogActivity(item.id, 'partial')}
                          className="p-1.5 rounded-lg text-pantry-ink hover:bg-pantry-oat"
                        >
                          <MinusCircle className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="Discard"
                          onClick={() => setDiscardTargetId(item.id)}
                          className="p-1.5 rounded-lg text-pantry-clay hover:bg-pantry-clay-soft"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="Edit"
                          onClick={() => openEditModal(item)}
                          className="p-1.5 rounded-lg text-pantry-muted hover:bg-pantry-oat"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="Delete"
                          onClick={() => onDeleteItem(item.id)}
                          className="p-1.5 rounded-lg text-pantry-muted hover:bg-pantry-clay-soft hover:text-pantry-clay"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {discardTargetId === item.id && (
                        <div className="mt-2 flex items-center justify-end gap-1.5">
                          <select
                            value={discardReason}
                            onChange={(e) => setDiscardReason(e.target.value)}
                            className="text-xs px-2 py-1 rounded-lg border border-pantry-border bg-pantry-bg"
                          >
                            {DISCARD_REASONS.map((r) => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              onLogActivity(item.id, 'discarded', discardReason);
                              setDiscardTargetId(null);
                            }}
                            className="text-xs px-2 py-1 rounded-lg bg-pantry-clay text-white"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setDiscardTargetId(null)}
                            className="text-xs px-2 py-1 rounded-lg border border-pantry-border"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Food Modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 bg-pantry-ink/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <form
            onSubmit={handleFormSubmit}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-pantry-card shadow-xl border border-pantry-border p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-serif font-semibold text-pantry-ink">
                {editingId ? 'Edit Food Item' : 'Add Food Item'}
              </h3>
              <button type="button" onClick={() => setShowFormModal(false)}>
                <X className="w-5 h-5 text-pantry-muted" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <label className="sm:col-span-2 block">
                <span className="text-pantry-muted text-xs font-medium">Food Name *</span>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-pantry-border bg-pantry-bg"
                  placeholder="e.g., Fresh Milk"
                />
              </label>

              <div className="grid grid-cols-2 gap-2 sm:col-span-2">
                <label className="block">
                  <span className="text-pantry-muted text-xs font-medium">Quantity</span>
                  <input
                    type="number"
                    min="0.1"
                    step="any"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-pantry-border bg-pantry-bg"
                  />
                </label>

                <label className="block">
                  <span className="text-pantry-muted text-xs font-medium">Unit</span>
                  <input
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-pantry-border bg-pantry-bg"
                    placeholder="g, kg, L"
                  />
                </label>
              </div>

              <label className="block">
                <span className="text-pantry-muted text-xs font-medium">Category</span>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-pantry-border bg-pantry-bg"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-pantry-muted text-xs font-medium">Storage Location</span>
                <select
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-pantry-border bg-pantry-bg"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-pantry-muted text-xs font-medium">Date Added</span>
                <input
                  type="date"
                  value={form.addedDate}
                  onChange={(e) => setForm({ ...form, addedDate: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-pantry-border bg-pantry-bg"
                />
              </label>

              <label className="block">
                <span className="text-pantry-muted text-xs font-medium">Opened (Optional)</span>
                <input
                  type="date"
                  value={form.openedDate}
                  onChange={(e) => setForm({ ...form, openedDate: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-pantry-border bg-pantry-bg"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="text-pantry-muted text-xs font-medium">Est. Cost (RM)</span>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={form.estimatedCost}
                  onChange={(e) => setForm({ ...form, estimatedCost: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-pantry-border bg-pantry-bg"
                />
              </label>

              <label className="sm:col-span-2 block">
                <span className="text-pantry-muted text-xs font-medium">Notes</span>
                <input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-pantry-border bg-pantry-bg"
                  placeholder="Optional details"
                />
              </label>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl border border-pantry-border text-sm font-medium text-pantry-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl bg-pantry-sage text-white text-sm font-medium hover:bg-pantry-sage-dark"
              >
                {editingId ? 'Save Changes' : 'Add to Inventory'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Receipt Camera / Tesseract OCR + Fallback Modal */}
      {showReceiptModal && (
        <div className="fixed inset-0 z-50 bg-pantry-ink/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl bg-pantry-card shadow-xl border border-pantry-border p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-serif font-semibold text-pantry-ink">
                  Scan Receipt
                </h3>
                <p className="text-xs text-pantry-muted">
                  Snap or upload any receipt, clean lines if needed, or add rows manually.
                </p>
              </div>
              <button type="button" onClick={() => setShowReceiptModal(false)}>
                <X className="w-5 h-5 text-pantry-muted" />
              </button>
            </div>

            <label className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 border-dashed border-pantry-border bg-pantry-oat/40 hover:bg-pantry-oat/70 cursor-pointer transition-colors">
              <Camera className="w-6 h-6 text-pantry-sage" />
              <span className="text-sm font-medium text-pantry-ink">
                Take Photo or Upload Receipt Image
              </span>
              <span className="text-xs text-pantry-muted">
                Local Tesseract OCR in browser (no API key)
              </span>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleReceiptImage}
                className="sr-only"
              />
            </label>

            {imagePreviewUrl && (
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-pantry-oat/50 border border-pantry-border">
                <img
                  src={imagePreviewUrl}
                  alt="Receipt preview"
                  className="w-16 h-16 object-cover rounded-lg border border-pantry-border"
                />
                <div className="flex-1 text-xs space-y-1">
                  {ocrStatus === 'scanning' ? (
                    <>
                      <p className="font-medium text-pantry-ink flex items-center gap-1.5">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-pantry-sage" />
                        Reading receipt... {ocrProgress}%
                      </p>
                      <div className="w-full h-2 rounded-full bg-pantry-border overflow-hidden">
                        <div
                          className="h-full bg-pantry-sage transition-all"
                          style={{ width: `${ocrProgress}%` }}
                        />
                      </div>
                    </>
                  ) : (
                    <p className="text-pantry-muted">
                      Photo loaded. Review text below or add rows manually.
                    </p>
                  )}
                </div>
              </div>
            )}

            {ocrMessage && (
              <div
                className={`p-3 rounded-xl text-xs flex items-start gap-2 border ${
                  ocrStatus === 'error' || draftLines.length === 0
                    ? 'bg-pantry-honey-soft text-amber-900 border-[#EAD9B0]'
                    : 'bg-pantry-sage-soft text-pantry-sage-dark border-[#C9D8CB]'
                }`}
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{ocrMessage}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-pantry-muted uppercase tracking-wide">
                Samples:
              </span>
              {SAMPLE_RECEIPTS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => {
                    setReceiptText(sample.rawText);
                    setOcrMessage('Loaded sample receipt. Click Parse Receipt Lines.');
                  }}
                  className="text-xs px-3 py-1 rounded-full border border-pantry-border hover:bg-pantry-oat text-pantry-ink"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <textarea
                rows={4}
                value={receiptText}
                onChange={(e) => setReceiptText(e.target.value)}
                className="w-full p-3 text-xs font-mono rounded-xl border border-pantry-border bg-pantry-bg focus:outline-none focus:ring-2 focus:ring-pantry-sage/40"
                placeholder="OCR text appears here — or paste lines manually..."
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleParseReceipt}
                  className="px-4 py-2 rounded-xl bg-pantry-ink text-white text-xs font-medium hover:opacity-90"
                >
                  Parse Receipt Lines
                </button>
                <button
                  type="button"
                  onClick={handleTrimNoise}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-pantry-border bg-pantry-bg text-xs font-medium text-pantry-ink hover:bg-pantry-oat"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  Trim Noise
                </button>
                <button
                  type="button"
                  onClick={handleAddManualDraftRow}
                  className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-pantry-border bg-pantry-bg text-xs font-medium text-pantry-ink hover:bg-pantry-oat"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Manual Row
                </button>
              </div>
            </div>

            {draftLines.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-pantry-border">
                <p className="text-xs font-semibold uppercase tracking-wide text-pantry-muted">
                  Review Draft Items ({draftLines.filter((d) => d.selected && d.name.trim()).length} ready)
                </p>

                <div className="space-y-2.5">
                  {draftLines.map((line) => (
                    <div
                      key={line.id}
                      className="p-3 rounded-xl bg-pantry-oat/50 border border-pantry-border space-y-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={line.selected}
                          onChange={(e) =>
                            updateDraftLine(line.id, 'selected', e.target.checked)
                          }
                        />
                        <input
                          value={line.name}
                          placeholder="Item name"
                          onChange={(e) => updateDraftLine(line.id, 'name', e.target.value)}
                          className="flex-1 px-2.5 py-1.5 rounded-lg border border-pantry-border bg-pantry-card font-medium"
                        />
                        <button
                          type="button"
                          onClick={() => removeDraftLine(line.id)}
                          className="p-1 text-pantry-muted hover:text-pantry-clay"
                          title="Remove row"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pl-6">
                        <input
                          type="number"
                          min="0.1"
                          step="any"
                          value={line.quantity}
                          onChange={(e) =>
                            updateDraftLine(line.id, 'quantity', e.target.value)
                          }
                          className="px-2 py-1.5 rounded-lg border border-pantry-border bg-pantry-card"
                        />
                        <select
                          value={line.category}
                          onChange={(e) =>
                            updateDraftLine(line.id, 'category', e.target.value)
                          }
                          className="px-2 py-1.5 rounded-lg border border-pantry-border bg-pantry-card"
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                        <select
                          value={line.location}
                          onChange={(e) =>
                            updateDraftLine(line.id, 'location', e.target.value)
                          }
                          className="px-2 py-1.5 rounded-lg border border-pantry-border bg-pantry-card"
                        >
                          {LOCATIONS.map((loc) => (
                            <option key={loc} value={loc}>{loc}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setDraftLines([])}
                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl border border-pantry-border text-sm"
                  >
                    Clear Drafts
                  </button>
                  <button
                    type="button"
                    onClick={handleCommitDrafts}
                    className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl bg-pantry-sage text-white text-sm font-medium hover:bg-pantry-sage-dark"
                  >
                    Add Selected to Inventory
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}