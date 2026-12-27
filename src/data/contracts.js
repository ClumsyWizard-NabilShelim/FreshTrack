export const CATEGORIES = [
  'Produce',
  'Meat & Poultry',
  'Dairy',
  'Bakery',
  'Pantry',
  'Leftovers',
  'Frozen',
];

export const LOCATIONS = ['Fridge', 'Freezer', 'Pantry'];

export const DISCARD_REASONS = [
  'spoiled',
  'expired',
  'overbought',
  'forgotten leftovers',
  'other',
];

export function createInventoryItem(input) {
  return {
    id: input.id ?? `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim(),
    quantity: Number(input.quantity) || 1,
    unit: input.unit || 'unit',
    category: input.category || 'Pantry',
    location: input.location || 'Pantry',
    addedDate: input.addedDate || new Date().toISOString().slice(0, 10),
    openedDate: input.openedDate || '',
    estimatedCost: Number(input.estimatedCost) || 0,
    source: input.source || 'manual', // 'seed' | 'manual' | 'receipt'
    referenceShelfLifeDays: input.referenceShelfLifeDays ?? null,
    expiryBasis: input.expiryBasis || 'Rule estimate',
    notes: input.notes || '',
  };
}

export function createReceiptDraftLine(rawText, overrides = {}) {
  return {
    id: overrides.id ?? `draft-${Math.random().toString(36).slice(2, 8)}`,
    rawText,
    name: overrides.name ?? rawText,
    quantity: overrides.quantity ?? 1,
    unit: overrides.unit ?? 'unit',
    category: overrides.category ?? 'Pantry',
    location: overrides.location ?? 'Pantry',
    confidence: overrides.confidence ?? 0.8,
    selected: overrides.selected ?? true,
  };
}