import type { Transaction } from './Transaction';
import type { Budget } from './Budget';
import type { Setting } from './Setting';

export interface DataBackup {
    version: number;
    exportedAt: string;
    transactions: Transaction[];
    budgets: Budget[];
    settings: Setting;
}

export const BACKUP_VERSION = 1;