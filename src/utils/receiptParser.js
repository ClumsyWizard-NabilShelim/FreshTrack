import { createReceiptDraftLine } from '../data/contracts';
import { findCachedReference } from '../data/expiryReference';

export const SAMPLE_RECEIPTS = [
  {
    id: 'receipt-grocer-1',
    label: 'Weekly Essentials',
    rawText: [
      '2x Chicken Breast 500g  25.80',
      '1x Fresh Milk 1L        7.80',
      '1x Baby Spinach 120g    6.90',
      '1x White Bread 400g     4.50',
      '1x Jasmine Rice 2kg    15.00',
      '1x Eggs 10s             8.20',
      '1x Bananas 1 bunch      5.20',
    ].join('\n'),
  },
  {
    id: 'receipt-market-2',
    label: 'Produce & Dairy Run',
    rawText: [
      '3 Yellow Onion          4.00',
      '2 Garlic Bulb           3.20',
      '1 Greek Yogurt 400g     9.80',
      '1 Frozen Dumplings     16.00',
    ].join('\n'),
  },
];

const NOISE_PATTERNS = [
  /^(subtotal|sub-total|total|grand total|total items|balance|tax|sst|gst|vat|rounding|cash|change|card|visa|mastercard|debit|credit|receipt|tax invoice|invoice|cashier|date|time|tel|phone|thank you|welcome|please come|policy|store|sdn bhd|enterprise|jalan|lorong|no\.|lot)/i,
  /^[-=*#_~]{3,}$/,
  /^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}/,
  /^\d{1,2}:\d{2}/,
];

export function trimReceiptNoise(rawText = '') {
  return rawText
    .split(/\r?\n/)
    .map((line) => line.replace(/[|•·]/g, ' ').replace(/\s+/g, ' ').trim())
    .filter((line) => line.length >= 3)
    .filter((line) => !NOISE_PATTERNS.some((rx) => rx.test(line)))
    .filter((line) => !/^\d{6,}$/.test(line.replace(/\s/g, '')))
    .join('\n');
}

function inferCategoryAndLocation(name) {
  const ref = findCachedReference(name);
  if (ref) {
    const location =
      ref.category === 'Pantry'
        ? 'Pantry'
        : ref.category === 'Frozen'
          ? 'Freezer'
          : 'Fridge';
    return { category: ref.category, location, confidence: 0.9 };
  }

  const lower = name.toLowerCase();
  if (/(chicken|beef|pork|lamb|fish|salmon|tuna|prawn|shrimp|meat|fillet|wing|drumstick)/.test(lower)) {
    return { category: 'Meat & Poultry', location: 'Fridge', confidence: 0.8 };
  }
  if (/(milk|yogurt|cheese|butter|egg|cream|margarine|tofu)/.test(lower)) {
    return { category: 'Dairy', location: 'Fridge', confidence: 0.8 };
  }
  if (/(spinach|lettuce|tomato|onion|garlic|banana|apple|orange|berry|carrot|potato|broccoli|cabbage|chilli|ginger|lime|lemon|veg|herb|cucumber|mushroom)/.test(lower)) {
    return { category: 'Produce', location: 'Fridge', confidence: 0.78 };
  }
  if (/(bread|loaf|bun|roti|croissant|muffin|bagel|cake|pastry)/.test(lower)) {
    return { category: 'Bakery', location: 'Pantry', confidence: 0.78 };
  }
  if (/(frozen|dumpling|ice cream|pea|nugget|fries|edamame)/.test(lower)) {
    return { category: 'Frozen', location: 'Freezer', confidence: 0.82 };
  }
  return { category: 'Pantry', location: 'Pantry', confidence: 0.6 };
}

function titleCase(str) {
  return str.toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function parseReceiptText(rawText = '') {
  const cleaned = trimReceiptNoise(rawText);
  const lines = cleaned.split(/\r?\n/).filter(Boolean);
  const drafts = [];

  for (const line of lines) {
    const withoutPrice = line
      .replace(/(?:\b(?:RM|MYR|USD|\$|£|€)\s*)?\d+[.,]\d{2}\s*[A-Z]?$/i, '')
      .trim();

    if (!withoutPrice || withoutPrice.length < 2) continue;
    if (/^[\d\s.,-]+$/.test(withoutPrice)) continue;

    let quantity = 1;
    let rawName = withoutPrice;

    const leadingQty = withoutPrice.match(/^(\d+(?:\.\d+)?)\s*(?:x|X|\*)?\s+(.+)$/);
    if (leadingQty) {
      const parsedQty = Number(leadingQty[1]);
      if (parsedQty > 0 && parsedQty <= 50) {
        quantity = parsedQty;
        rawName = leadingQty[2].trim();
      }
    } else {
      const trailingQty = withoutPrice.match(/^(.+?)\s+(?:x|X|\*)\s*(\d+(?:\.\d+)?)$/);
      if (trailingQty) {
        const parsedQty = Number(trailingQty[2]);
        if (parsedQty > 0 && parsedQty <= 50) {
          quantity = parsedQty;
          rawName = trailingQty[1].trim();
        }
      }
    }

    const unitMatch = rawName.match(/\b(\d+(?:\.\d+)?)\s*(kg|g|mg|l|ml|oz|lb|s|pcs|pc|pack|bunch)\b/i);
    const unit = unitMatch ? unitMatch[2].toLowerCase() : 'unit';

    const cleanName = titleCase(
      rawName.replace(/^[-*•\s]+|[-*•\s]+$/g, '').replace(/\s+/g, ' ')
    );

    if (!cleanName || cleanName.length < 2) continue;

    const { category, location, confidence } = inferCategoryAndLocation(cleanName);

    drafts.push(
      createReceiptDraftLine(line, {
        name: cleanName,
        quantity,
        unit,
        category,
        location,
        confidence,
        selected: true,
      })
    );
  }

  return drafts;
}