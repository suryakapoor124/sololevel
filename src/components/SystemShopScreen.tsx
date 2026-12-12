import React, { useState } from 'react';
import { Coins, Pencil, Plus, Shield, ShoppingBag, Trash2, Utensils } from 'lucide-react';
import type { ShopItem, SystemState } from '../game/types';
import { systemAudio } from '../utils/audioEngine';
import { SystemFrame } from './SystemFrame';

interface SystemShopScreenProps {
  state: SystemState;
  onPurchase: (itemId: string) => { error?: string };
  onUpsertItem: (payload: { id?: string; name: string; description: string; cost: number }) => { error?: string };
  onDeleteItem: (itemId: string) => void;
  onActivateRecoveryRation: () => { error?: string };
  onReadAloud?: () => void;
}

export const SystemShopScreen: React.FC<SystemShopScreenProps> = ({
  state,
  onPurchase,
  onUpsertItem,
  onDeleteItem,
  onActivateRecoveryRation,
  onReadAloud,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('300');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const openCreateForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setCost('300');
    setShowForm(true);
    setFeedback(null);
  };

  const openEditForm = (item: ShopItem) => {
    setEditingId(item.id);
    setName(item.name);
    setDescription(item.description);
    setCost(String(item.cost));
    setShowForm(true);
    setFeedback(null);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onUpsertItem({
      id: editingId ?? undefined,
      name,
      description,
      cost: Number(cost),
    });
    if (res.error) {
      systemAudio.playWarningPulse();
      setFeedback({ type: 'err', text: res.error });
      return;
    }
    systemAudio.playChime(1.2);
    setShowForm(false);
    setEditingId(null);
    setFeedback({ type: 'ok', text: editingId ? 'Shop item updated.' : 'Custom reward added to System Shop.' });
  };

  const handleBuy = (item: ShopItem) => {
    const res = onPurchase(item.id);
    if (res.error) {
      systemAudio.playWarningPulse();
      setFeedback({ type: 'err', text: res.error });
      return;
    }
    systemAudio.playLevelUp();
    setFeedback({ type: 'ok', text: `Purchased: ${item.name}` });
  };

  return (
    <SystemFrame
      header="[ SYSTEM SHOP ]"
      subtitle="Exchange earned Gold for real-life guilt-free rewards & survival consumables"
      onReadAloud={onReadAloud}
      readAloudLabel="Read System Shop aloud"
      headerRight={
        <div className="flex items-center gap-2 border border-amber-400/50 bg-amber-500/10 px-3.5 py-2">
          <Coins className="h-4 w-4 text-amber-300" />
          <span className="font-mono-num text-base font-bold text-amber-200">
            {state.player.gold.toLocaleString()} G
          </span>
        </div>
      }
    >
      {/* Inventory Strip */}
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className="system-subpanel flex items-center justify-between p-3.5">
          <div className="flex items-center gap-2.5">
            <Shield className="h-4 w-4 text-[var(--sys-primary-bright)]" />
            <div>
              <div className="font-display text-xs font-bold tracking-[0.14em] uppercase text-[var(--sys-text)]">
                [ IMMUNITY POTION ]
              </div>
              <div className="text-[11px] text-[var(--sys-text-muted)]">Auto-protects streak if a day is missed</div>
            </div>
          </div>
          <span className="font-mono-num text-lg font-bold text-[var(--sys-primary-bright)]">
            x{state.player.inventory.immunityPotions}
          </span>
        </div>

        <div className="system-subpanel flex items-center justify-between gap-2 p-3.5">
          <div className="flex items-center gap-2.5">
            <Utensils className="h-4 w-4 text-[var(--sys-primary-bright)]" />
            <div>
              <div className="font-display text-xs font-bold tracking-[0.14em] uppercase text-[var(--sys-text)]">
                [ RECOVERY RATION ]
              </div>
              <div className="text-[11px] text-[var(--sys-text-muted)]">
                {state.daily.recoveryRationActive ? 'Active today (No Poison Damage)' : 'Blocks Calorie Shield poison'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono-num text-lg font-bold text-[var(--sys-primary-bright)]">
              x{state.player.inventory.recoveryRations}
            </span>
            {state.player.inventory.recoveryRations > 0 && !state.daily.recoveryRationActive && (
              <button
                type="button"
                onClick={() => {
                  const res = onActivateRecoveryRation();
                  if (res.error) {
                    setFeedback({ type: 'err', text: res.error });
                  } else {
                    systemAudio.playChime(1.25);
                    setFeedback({ type: 'ok', text: '[ RECOVERY RATION ] activated for today.' });
                  }
                }}
                className="min-h-[38px] border border-[var(--sys-primary)] bg-[var(--sys-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--sys-primary-bright)]"
              >
                Use
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`mb-4 border px-3.5 py-2.5 text-xs font-medium ${
            feedback.type === 'err'
              ? 'border-[#ff334b]/70 bg-[#ff334b]/10 text-[#ff9aa6]'
              : 'border-[var(--sys-primary)] bg-[var(--sys-primary-faint)] text-[var(--sys-primary-bright)]'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Header + Add Reward Button */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="font-display text-xs font-bold tracking-[0.18em] uppercase text-[var(--sys-text-muted)]">
          Available System Rewards
        </h3>
        <button
          type="button"
          onClick={openCreateForm}
          className="font-display inline-flex min-h-[44px] items-center gap-1.5 border border-[var(--sys-primary)] bg-[var(--sys-primary-faint)] px-3.5 py-2 text-xs font-bold tracking-[0.14em] uppercase text-[var(--sys-primary-bright)] transition hover:bg-[var(--sys-primary-soft)]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Custom Reward</span>
        </button>
      </div>

      {/* Create / Edit Reward Form */}
      {showForm && (
        <form onSubmit={handleSaveItem} className="system-subpanel mb-4 space-y-3 border-[var(--sys-primary)] p-4">
          <div className="font-display text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)]">
            {editingId ? 'Edit Shop Reward' : 'New Custom Reward'}
          </div>
          <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
            <input
              type="text"
              aria-label="Reward name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Reward name (e.g. New Sneakers)"
              className="min-h-[44px] border border-[var(--sys-border-inner)] bg-black/85 px-3 py-2 text-sm text-[var(--sys-text)] focus:border-[var(--sys-primary)] focus:outline-none"
            />
            <input
              type="number"
              aria-label="Gold price"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              min={10}
              placeholder="Gold cost"
              className="font-mono-num min-h-[44px] border border-[var(--sys-border-inner)] bg-black/85 px-3 py-2 text-sm text-[var(--sys-text)] focus:border-[var(--sys-primary)] focus:outline-none"
            />
          </div>
          <input
            type="text"
            aria-label="Reward description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description of your real-world reward"
            className="min-h-[44px] w-full border border-[var(--sys-border-inner)] bg-black/85 px-3 py-2 text-sm text-[var(--sys-text)] focus:border-[var(--sys-primary)] focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="font-display min-h-[44px] border border-[var(--sys-primary-bright)] bg-[var(--sys-primary-soft)] px-4 py-2 text-xs font-bold tracking-[0.16em] uppercase text-[var(--sys-primary-bright)]"
            >
              {editingId ? 'Save Changes' : 'Create Reward'}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-[44px] border border-[var(--sys-border-inner)] bg-black/60 px-4 py-2 text-xs text-[var(--sys-text-muted)]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Shop Catalog */}
      <div className="space-y-3">
        {state.shopItems.map((item) => {
          const affordable = state.player.gold >= item.cost;
          return (
            <div
              key={item.id}
              className="system-subpanel flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="font-display text-sm font-bold tracking-[0.1em] text-[var(--sys-text)]">
                  {item.name}
                </div>
                <p className="mt-0.5 text-xs text-[var(--sys-text-muted)]">{item.description}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  aria-label={`Edit ${item.name}`}
                  onClick={() => openEditForm(item)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--sys-border-inner)] bg-black/60 text-[var(--sys-text-muted)] hover:border-[var(--sys-primary)] hover:text-[var(--sys-text)]"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${item.name}`}
                  onClick={() => {
                    systemAudio.playChime(0.85);
                    onDeleteItem(item.id);
                    setFeedback({ type: 'ok', text: `Deleted "${item.name}".` });
                  }}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[var(--sys-border-inner)] bg-black/60 text-[var(--sys-text-muted)] hover:border-[#ff334b] hover:text-[#ff8a98]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleBuy(item)}
                  className={`font-mono-num inline-flex min-h-[44px] items-center gap-2 border px-4 py-2 text-xs font-bold tracking-wider transition ${
                    affordable
                      ? 'border-amber-400/80 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                      : 'border-[var(--sys-border-inner)] bg-black/50 text-[var(--sys-text-muted)] opacity-65'
                  }`}
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>{item.cost.toLocaleString()} G</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Purchase History */}
      {state.purchases.length > 0 && (
        <div className="mt-5 border-t border-[var(--sys-border-inner)] pt-4">
          <h3 className="font-display mb-2 text-xs font-bold tracking-[0.18em] uppercase text-[var(--sys-text-muted)]">
            Recent Redemptions
          </h3>
          <ul className="space-y-1.5 text-xs">
            {state.purchases.slice(0, 6).map((p) => (
              <li key={p.id} className="flex items-center justify-between text-[var(--sys-text-muted)]">
                <span className="text-[var(--sys-text)]">{p.itemName}</span>
                <span className="font-mono-num">
                  -{p.cost.toLocaleString()} G · {p.timestamp}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </SystemFrame>
  );
};
