import { getFreshnessInfo } from './freshness';

export function matchRecipesToInventory(recipes, inventory) {
  const enrichedInventory = inventory.map((item) => ({
    item,
    freshness: getFreshnessInfo(item),
  }));

  return recipes
    .map((recipe) => {
      const available = [];
      const missing = [];
      const priorityMatches = [];

      for (const req of recipe.ingredients) {
        const needle = req.toLowerCase();
        const hit = enrichedInventory.find(({ item }) =>
          item.name.toLowerCase().includes(needle)
        );

        if (hit) {
          available.push({ ingredient: req, itemName: hit.item.name, status: hit.freshness.status });
          if (hit.freshness.status === 'Use soon' || hit.freshness.status === 'Past estimate') {
            priorityMatches.push(hit.item.name);
          }
        } else {
          missing.push(req);
        }
      }

      const matchRatio = recipe.ingredients.length
        ? available.length / recipe.ingredients.length
        : 0;

      return {
        ...recipe,
        available,
        missing,
        priorityMatches,
        matchRatio,
      };
    })
    .sort((a, b) => {
      if (b.priorityMatches.length !== a.priorityMatches.length) {
        return b.priorityMatches.length - a.priorityMatches.length;
      }
      return b.matchRatio - a.matchRatio;
    });
}