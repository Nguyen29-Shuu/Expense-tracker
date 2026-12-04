import { BACKUP_VERSION, type DataBackup } from '../models/DataBackup';
import type { Transaction } from '../models/Transaction';
import type { Budget } from '../models/Budget';
import type { Setting } from '../models/Setting';

function isObject(data: unknown): data is Record<string, unknown> {
  return typeof data === 'object' && data !== null &&
    !Array.isArray(data);
}

function validateBackupMetadata(data: unknown): boolean {
    // Bạn tự triển khai
    if(!isObject(data)) {
        return false;
    }
    if(data.version !== BACKUP_VERSION ) {
        return false;
    }
    if( typeof data.exportedAt !== 'string') {
        return false;
    }
    if(Number.isNaN(Date.parse(data.exportedAt))) {
        return false;
    }
    return true;
}

function isValidTransaction(
    data: unknown
): data is Transaction {
    // Bạn tự triển khai
    if(!isObject(data)) {
        return false;
    }
    if( typeof data.id !== 'string' || data.id.trim() === '') {
        return false;
    }
    if( typeof data.amount !== 'number'||!Number.isFinite(data.amount)|| data.amount <= 0) {
        return false;
    }
    if( typeof data.category !== 'string'|| data.category.trim() === '') {
        return false;
    }
    if( typeof data.title !== 'string' || data.title.trim() === '') {
        return false;
    }
    if( data.type!=='income' && data.type!=='expense') {
        return false;
    }
    if (typeof data.date !== 'string') {
    return false;
    }

    if (Number.isNaN(Date.parse(data.date))) {
        return false;
    }
    return true;
}

function validateTransactions(
    data: unknown
): data is Transaction[] {
    // Bạn tự triển khai
    if(!Array.isArray(data)) {
        return false;
    }
    return data.every(isValidTransaction);
}

function isValidBudget(
    data: unknown
): data is Budget {
    if(!isObject(data)) {
        return false;
    }
    if( typeof data.id !== 'string' || data.id.trim() === '') {
        return false;
    }
    if( typeof data.category !== 'string'|| data.category.trim() === '') {
        return false;
    }
    if( typeof data.limit !== 'number'||!Number.isSafeInteger(data.limit)|| data.limit <= 0) {
        return false;
    }
    if( typeof data.month !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(data.month)) {
        return false;
    }
    return true;
}

function validateBudgets(
    data: unknown
): data is Budget[] {
    if(!Array.isArray(data)) {
        return false;
    }
    return data.every(isValidBudget);
}

function isValidSetting(data: unknown): data is Setting {
    if(!isObject(data)) {
        return false;
    }
    if( typeof data.currency !== 'string' || !['VND', 'USD', 'EUR'].includes(data.currency)) {
        return false;
    }
    if( data.theme !== 'light' && data.theme !== 'dark') {
        return false;
    }
    return true;
}

function hasDuplicateIds(
    data: { id: string }[]
): boolean {
    const ids = data.map(item => item.id);
    return new Set(ids).size !== ids.length;
}

function hasDuplicateBudgets(budgets: Budget[]): boolean {
    const uniqueBudgets = new Set(budgets.map(budget => `${budget.category}-${budget.month}`));
    return uniqueBudgets.size !== budgets.length;
}

function validateBackupData(
    data: unknown
): data is DataBackup {
    if(!isObject(data)) {
        return false;
    }
    return validateBackupMetadata(data) &&
        validateTransactions(data.transactions) &&
        validateBudgets(data.budgets) &&
        isValidSetting(data.settings) &&
        !hasDuplicateIds(data.transactions) &&
        !hasDuplicateBudgets(data.budgets) &&
        !hasDuplicateIds(data.budgets);
}

export { isObject, validateBackupMetadata, isValidTransaction, validateTransactions, isValidBudget, validateBudgets, isValidSetting, hasDuplicateIds, hasDuplicateBudgets, validateBackupData };
