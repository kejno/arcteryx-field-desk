import { useMemo, useState } from 'react';
import type { GearItem } from '../../../domain/equipment/equipment.types';

export interface KitBagEntry {
  sku: string;
  quantity: number;
}

export interface ResolvedKitItem {
  item: GearItem;
  quantity: number;
}

export function useKitBag(catalog: GearItem[]) {
  const [entries, setEntries] = useState<KitBagEntry[]>([]);
  const [justAddedSku, setJustAddedSku] = useState<string | null>(null);

  const resolvedItems = useMemo<ResolvedKitItem[]>(() => {
    const catalogMap = new Map(catalog.map((item) => [item.sku, item]));
    return entries
      .map((entry) => {
        const item = catalogMap.get(entry.sku);
        return item ? { item, quantity: entry.quantity } : null;
      })
      .filter((x): x is ResolvedKitItem => Boolean(x));
  }, [catalog, entries]);

  const totalCount = useMemo(
    () => entries.reduce((sum, item) => sum + item.quantity, 0),
    [entries]
  );

  const totalWeightGrams = useMemo(
    () =>
      resolvedItems.reduce((sum, { item, quantity }) => sum + item.weightGrams * quantity, 0),
    [resolvedItems]
  );

  const totalUsd = useMemo(
    () => resolvedItems.reduce((sum, { item, quantity }) => sum + item.priceUsd * quantity, 0),
    [resolvedItems]
  );

  const addItem = (sku: string) => {
    setEntries((prev) => {
      const existing = prev.find((e) => e.sku === sku);
      if (existing) {
        return prev.map((e) => (e.sku === sku ? { ...e, quantity: e.quantity + 1 } : e));
      }
      return [...prev, { sku, quantity: 1 }];
    });
    setJustAddedSku(sku);
    setTimeout(() => {
      setJustAddedSku((current) => (current === sku ? null : current));
    }, 1200);
  };

  const updateQuantity = (sku: string, delta: number) => {
    setEntries((prev) =>
      prev
        .map((e) => (e.sku === sku ? { ...e, quantity: e.quantity + delta } : e))
        .filter((e) => e.quantity > 0)
    );
  };

  const removeItem = (sku: string) => {
    setEntries((prev) => prev.filter((e) => e.sku !== sku));
  };

  const clearKit = () => setEntries([]);

  return {
    resolvedItems,
    totalCount,
    totalWeightGrams,
    totalUsd,
    justAddedSku,
    addItem,
    updateQuantity,
    removeItem,
    clearKit,
  };
}
