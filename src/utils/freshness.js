import { findCachedReference } from '../data/expiryReference';

const CATEGORY_DEFAULTS = {
  'Meat & Poultry': { Fridge: 3, Freezer: 90, Pantry: 1 },
  Produce: { Fridge: 6, Freezer: 60, Pantry: 5 },
  Dairy: { Fridge: 7, Freezer: 30, Pantry: 2 },
  Bakery: { Fridge: 6, Freezer: 60, Pantry: 4 },
  Pantry: { Fridge: 180, Freezer: 365, Pantry: 180 },
  Leftovers: { Fridge: 3, Freezer: 60, Pantry: 1 },
  Frozen: { Fridge: 3, Freezer: 120, Pantry: 1 },
};

function toDateOnly(isoStr) {
  const d = new Date(`${isoStr}T00:00:00`);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

export function getFreshnessInfo(item) {
  const refMatch = findCachedReference(item.name);
  const location = item.location || 'Fridge';

  // Priority order for shelf-life days: manual override -> cached product match -> category default
  let baseDays;
  let basis;

  if (Number.isFinite(item.referenceShelfLifeDays) && item.referenceShelfLifeDays > 0) {
    baseDays = item.referenceShelfLifeDays;
    basis = 'Manual shelf-life override';
  } else if (refMatch) {
    const locKey = `${location.toLowerCase()}Days`;
    baseDays = refMatch[locKey] ?? CATEGORY_DEFAULTS[item.category]?.[location] ?? 7;
    basis = `${refMatch.source} (${refMatch.match})`;
  } else {
    baseDays = CATEGORY_DEFAULTS[item.category]?.[location] ?? 7;
    basis = `Category rule (${item.category} in ${location})`;
  }

  const isOpened = Boolean(item.openedDate);
  const openedFactor = refMatch?.openedFactor ?? 0.65;
  const effectiveDays = isOpened ? Math.max(2, Math.round(baseDays * openedFactor)) : baseDays;

  const anchorDate = toDateOnly(isOpened ? item.openedDate : item.addedDate);
  const estDateObj = new Date(anchorDate);
  estDateObj.setDate(estDateObj.getDate() + effectiveDays);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const daysLeft = Math.ceil((estDateObj - today) / (1000 * 60 * 60 * 24));

  let status = 'Fresh';
  if (daysLeft < 0) status = 'Past estimate';
  else if (daysLeft <= 2) status = 'Use soon';

  if (isOpened) {
    basis += ' · opened adjustment applied';
  }

  return {
    estDate: estDateObj.toISOString().slice(0, 10),
    daysLeft,
    status,
    basis,
  };
}

export function sortByUrgency(items) {
  return [...items].sort((a, b) => getFreshnessInfo(a).daysLeft - getFreshnessInfo(b).daysLeft);
}