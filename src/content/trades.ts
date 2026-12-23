/* The part of an example page that is about the trade, and the fields the trades are grouped by. */
import type { Locale } from '@/lib/model';
import { TRADES_EN } from './trades-en';
import { TRADES_PL } from './trades-pl';

export type Trade = { words: string[]; pairs: [weak: string, better: string][]; faq: [string, string][] };

export const FIELDS = ['office', 'service', 'trades', 'care', 'digital'] as const;
export type Field = (typeof FIELDS)[number];
export const FIELD_NAMES: Record<Locale, Record<Field, string>> = {
  en: { office: 'Office and management', service: 'Sales and service', trades: 'Trades and logistics', care: 'Care and education', digital: 'IT and design' },
  pl: { office: 'Biuro i zarządzanie', service: 'Sprzedaż i obsługa', trades: 'Technika i logistyka', care: 'Opieka i edukacja', digital: 'IT i projektowanie' },
};
export const FIELD_TRADES: Record<Field, string[]> = {
  office: ['office-worker', 'accountant', 'project-manager', 'hr-specialist', 'receptionist'],
  service: ['sales-assistant', 'customer-service', 'waiter', 'cook', 'hairdresser', 'cleaner'],
  trades: ['driver', 'warehouse-worker', 'electrician', 'car-mechanic', 'construction-worker', 'production-worker', 'security-guard'],
  care: ['nurse', 'teacher', 'student'],
  digital: ['software-developer', 'graphic-designer', 'marketing-specialist'],
};
export const fieldOf = (id: string) => FIELDS.find((f) => FIELD_TRADES[f].includes(id))!;
export const TRADES: Record<Locale, Record<string, Trade>> = { en: TRADES_EN, pl: TRADES_PL };
