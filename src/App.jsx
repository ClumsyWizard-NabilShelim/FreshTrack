import { useEffect, useMemo, useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import UseFirst from './components/UseFirst';
import MealSuggestions from './components/MealSuggestions';
import WasteReports from './components/WasteReports';
import Settings from './components/Settings';
import {
  INITIAL_INVENTORY,
  INITIAL_ACTIVITY_LOG,
  DEFAULT_SETTINGS,
} from './data/seedInventory';
import { getFreshnessInfo } from './utils/freshness';
import { loadState, saveState, clearStoredState } from './utils/storage';

const INITIAL_STATE = {
  inventory: INITIAL_INVENTORY,
  activityLog: INITIAL_ACTIVITY_LOG,
  settings: DEFAULT_SETTINGS,
};

export default function App() {
  const [appState, setAppState] = useState(() => loadState(INITIAL_STATE));
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mealFocusIngredient, setMealFocusIngredient] = useState('');

  const { inventory, activityLog, settings } = appState;

  // Save to localStorage whenever state changes
  useEffect(() => {
    saveState(appState);
  }, [appState]);

  // Live urgent item count for the Sidebar badge
  const urgentCount = useMemo(
    () =>
      inventory.filter((item) => {
        const status = getFreshnessInfo(item).status;
        return status === 'Use soon' || status === 'Past estimate';
      }).length,
    [inventory]
  );

  // Inventory CRUD handlers
  const handleAddItem = (newItem) => {
    setAppState((prev) => ({
      ...prev,
      inventory: [newItem, ...prev.inventory],
    }));
  };

  const handleBulkAddItems = (items) => {
    setAppState((prev) => ({
      ...prev,
      inventory: [...items, ...prev.inventory],
    }));
  };

  const handleUpdateItem = (id, updates) => {
    setAppState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((item) =>
        item.id === id ? { ...item, ...updates } : item
      ),
    }));
  };

  const handleDeleteItem = (id) => {
    setAppState((prev) => ({
      ...prev,
      inventory: prev.inventory.filter((item) => item.id !== id),
    }));
  };

  // Food activity handler: used | partial | discarded
  const handleLogActivity = (itemId, action, reason = null) => {
    setAppState((prev) => {
      const target = prev.inventory.find((item) => item.id === itemId);
      if (!target) return prev;

      const freshness = getFreshnessInfo(target);
      const wasPriority =
        freshness.status === 'Use soon' || freshness.status === 'Past estimate';
      const isPartial = action === 'partial';

      const qtyAffected = isPartial
        ? Number((target.quantity / 2).toFixed(2))
        : target.quantity;
      const valueAffected = isPartial
        ? Number(((Number(target.estimatedCost) || 0) / 2).toFixed(2))
        : Number(target.estimatedCost) || 0;

      const newLogEntry = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        itemId: target.id,
        itemName: target.name,
        category: target.category,
        action,
        reason: action === 'discarded' ? reason || 'other' : null,
        quantityAffected: qtyAffected,
        estimatedValue: valueAffected,
        wasPriority,
        date: new Date().toISOString().slice(0, 10),
      };

      const nextInventory = isPartial
        ? prev.inventory.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  quantity: Math.max(0.1, Number((item.quantity / 2).toFixed(2))),
                  estimatedCost: Math.max(
                    0,
                    Number(((Number(item.estimatedCost) || 0) / 2).toFixed(2))
                  ),
                }
              : item
          )
        : prev.inventory.filter((item) => item.id !== itemId);

      return {
        ...prev,
        inventory: nextInventory,
        activityLog: [newLogEntry, ...prev.activityLog],
      };
    });
  };

  const handleUpdateSettings = (updates) => {
    setAppState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  };

  const handleResetDemo = () => {
    clearStoredState();
    setAppState(INITIAL_STATE);
    setMealFocusIngredient('');
    setActiveTab('dashboard');
  };

  const handleFindMeals = (ingredientName = '') => {
    setMealFocusIngredient(typeof ingredientName === 'string' ? ingredientName : '');
    setActiveTab('meals');
  };

  return (
    <div className="min-h-screen bg-pantry-bg text-pantry-ink flex flex-col md:flex-row">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab !== 'meals') setMealFocusIngredient('');
          setActiveTab(tab);
        }}
        urgentCount={urgentCount}
      />

      <main className="flex-1 p-4 pb-24 md:p-8 md:pb-8 max-w-6xl w-full mx-auto">
        {activeTab === 'dashboard' && (
          <Dashboard
            inventory={inventory}
            activityLog={activityLog}
            settings={settings}
            onNavigate={setActiveTab}
            onQuickUse={handleLogActivity}
          />
        )}

        {activeTab === 'inventory' && (
          <Inventory
            inventory={inventory}
            onAddItem={handleAddItem}
            onBulkAddItems={handleBulkAddItems}
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
            onLogActivity={handleLogActivity}
          />
        )}

        {activeTab === 'use-first' && (
          <UseFirst
            inventory={inventory}
            onLogActivity={handleLogActivity}
            onFindMeals={handleFindMeals}
          />
        )}

        {activeTab === 'meals' && (
          <MealSuggestions
            inventory={inventory}
            focusIngredient={mealFocusIngredient}
          />
        )}

        {activeTab === 'reports' && (
          <WasteReports activityLog={activityLog} />
        )}

        {activeTab === 'settings' && (
          <Settings
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetDemo={handleResetDemo}
          />
        )}
      </main>
    </div>
  );
}