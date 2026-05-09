// Plan management — Free vs Plus (4.99 CHF/mois via natif iOS StoreKit)
// La validation/achat réel se branche dans purchasePlus() / restorePurchases()
// avec react-native-iap (production build only — sandbox iOS Test Flight)

import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
// Metro picks `iap.ios.ts` only on iOS native build (real react-native-iap).
// On web / Android / Expo Go, it falls back to `iap.ts` (stub returning null).
import { IapModule as RNIap } from './iap';

export type Plan = 'free' | 'plus';

const KEY = 'user_plan';
const EXPIRY_KEY = 'user_plan_expiry';

// Apple App Store Connect product id (à créer dans App Store Connect)
export const IOS_PRODUCT_ID = 'com.asthiahorizon.atypicspectrum.monthly';
export const PRICE_LABEL = '4,99 CHF / mois';

// FREE limits
export const FREE_LIMITS = {
  routines: 3,
  journalEntries: 10,
  eventsPerDay: 2,
  experiences: 4,
} as const;

let currentPlan: Plan = 'free';
const listeners = new Set<() => void>();

export async function loadPlan(): Promise<Plan> {
  const p = await AsyncStorage.getItem(KEY);
  const expiry = await AsyncStorage.getItem(EXPIRY_KEY);
  // Auto-downgrade if subscription expired
  if (p === 'plus' && expiry && Date.now() > parseInt(expiry, 10)) {
    currentPlan = 'free';
    await AsyncStorage.setItem(KEY, 'free');
  } else if (p === 'plus') {
    currentPlan = 'plus';
  } else {
    currentPlan = 'free';
  }
  return currentPlan;
}

export async function setPlan(p: Plan, expiryMs?: number) {
  currentPlan = p;
  await AsyncStorage.setItem(KEY, p);
  if (p === 'plus' && expiryMs) {
    await AsyncStorage.setItem(EXPIRY_KEY, String(expiryMs));
  } else {
    await AsyncStorage.removeItem(EXPIRY_KEY);
  }
  listeners.forEach((cb) => cb());
}

export function getPlan(): Plan { return currentPlan; }

export function usePlan() {
  const [, setN] = useState(0);
  useEffect(() => {
    const cb = () => setN((n) => n + 1);
    listeners.add(cb);
    return () => { listeners.delete(cb); };
  }, []);
  return { plan: currentPlan, isPlus: currentPlan === 'plus' };
}

// --- StoreKit / IAP integration stubs ---
// In production build, install react-native-iap and replace these stubs.
// import * as RNIap from 'react-native-iap';

export async function purchasePlus(): Promise<{ ok: boolean; reason?: string }> {
  // PRODUCTION (iOS native build with react-native-iap linked):
  if (RNIap) {
    try {
      await RNIap.initConnection();
      const purchase: any = await RNIap.requestSubscription({ sku: IOS_PRODUCT_ID });
      if (purchase) {
        // Pour MVP : on fait confiance au client. À renforcer avec validation server-side du receipt.
        const expiry = Date.now() + 31 * 24 * 60 * 60 * 1000; // ~1 mois
        await setPlan('plus', expiry);
        try { await RNIap.finishTransaction({ purchase }); } catch (_e) { /* noop */ }
        return { ok: true };
      }
      return { ok: false, reason: 'cancelled' };
    } catch (e: any) {
      const msg = String(e?.message || e || '');
      if (/cancel/i.test(msg)) return { ok: false, reason: 'cancelled' };
      return { ok: false, reason: msg || 'error' };
    }
  }

  // DEV / Expo Go / web : simulate immediate success (1 mois) pour tester le flow
  const expiry = Date.now() + 31 * 24 * 60 * 60 * 1000;
  await setPlan('plus', expiry);
  return { ok: true };
}

export async function restorePurchases(): Promise<{ ok: boolean; reason?: string }> {
  // PRODUCTION (iOS native build):
  if (RNIap) {
    try {
      await RNIap.initConnection();
      const purchases: any[] = await RNIap.getAvailablePurchases();
      const active = purchases?.find((p) => p.productId === IOS_PRODUCT_ID);
      if (active) {
        const expiry = Date.now() + 31 * 24 * 60 * 60 * 1000;
        await setPlan('plus', expiry);
        return { ok: true };
      }
      return { ok: false, reason: 'no-active-subscription' };
    } catch (e: any) {
      return { ok: false, reason: e?.message || 'error' };
    }
  }
  // DEV / Expo Go : pas de restauration possible
  return { ok: false, reason: 'no-active-subscription' };
}

export async function cancelLocally() {
  // For dev only — real cancellation goes through iOS Settings > Apple ID
  await setPlan('free');
}
