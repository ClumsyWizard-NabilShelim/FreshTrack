import { useState } from 'react';
import { UtensilsCrossed, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';
import { RECIPES } from '../data/recipes';
import { matchRecipesToInventory } from '../utils/recipeMatcher';

export default function MealSuggestions({ inventory, focusIngredient = '' }) {
  const [selectedRecipeId, setSelectedRecipeId] = useState(null);
  const matched = matchRecipesToInventory(RECIPES, inventory);

  const visibleRecipes = focusIngredient
    ? [...matched].sort((a, b) => {
        const needle = focusIngredient.toLowerCase();
        const aHit = a.available.some((x) => x.itemName.toLowerCase().includes(needle)) ? 1 : 0;
        const bHit = b.available.some((x) => x.itemName.toLowerCase().includes(needle)) ? 1 : 0;
        return bHit - aHit;
      })
    : matched;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <UtensilsCrossed className="w-6 h-6 text-emerald-600" />
          Meal Suggestions
        </h2>
        <p className="text-sm text-pantry-muted">
          Predefined recipes matched against active inventory · Recipes using urgent items rank first
          {focusIngredient ? ` · Highlighting matches for "${focusIngredient}"` : ''}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleRecipes.map((recipe) => {
          const isOpen = selectedRecipeId === recipe.id;
          const pct = Math.round(recipe.matchRatio * 100);
          const usesPriority = recipe.priorityMatches.length > 0;

          return (
            <div
              key={recipe.id}
              className={`p-5 rounded-2xl bg-pantry-card border space-y-4 ${
                usesPriority ? 'border-amber-300 ring-1 ring-amber-200/60' : 'border-pantry-border'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-slate-900">{recipe.title}</h3>
                  <p className="text-xs text-pantry-muted mt-0.5">
                    ~{recipe.timeMins} mins · {pct}% ingredient match
                  </p>
                </div>
                {usesPriority && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 shrink-0">
                    <Sparkles className="w-3.5 h-3.5" />
                    Uses Priority Item
                  </span>
                )}
              </div>

              {usesPriority && (
                <p className="text-xs text-amber-800 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200">
                  Prioritizes: <strong>{recipe.priorityMatches.join(', ')}</strong>
                </p>
              )}

              <div className="space-y-2 text-xs">
                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-pantry-muted font-medium mr-1">Available:</span>
                  {recipe.available.length === 0 ? (
                    <span className="text-slate-400">None matched</span>
                  ) : (
                    recipe.available.map((a) => (
                      <span
                        key={a.ingredient}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pantry-sage-soft text-emerald-800 border border-emerald-200"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {a.itemName}
                      </span>
                    ))
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 items-center">
                  <span className="text-pantry-muted font-medium mr-1">Missing:</span>
                  {recipe.missing.length === 0 ? (
                    <span className="text-pantry-sage-dark font-medium">All ingredients ready</span>
                  ) : (
                    recipe.missing.map((m) => (
                      <span
                        key={m}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700"
                      >
                        <AlertCircle className="w-3 h-3 text-slate-400" />
                        {m}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setSelectedRecipeId(isOpen ? null : recipe.id)}
                  className="text-xs font-medium text-pantry-sage-dark hover:text-emerald-800"
                >
                  {isOpen ? 'Hide prep note' : 'View quick prep'}
                </button>
              </div>

              {isOpen && (
                <p className="text-xs text-pantry-muted bg-pantry-oat/60 p-3 rounded-lg border border-pantry-border">
                  {recipe.steps}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}