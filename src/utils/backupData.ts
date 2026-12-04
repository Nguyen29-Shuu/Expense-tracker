import type { Transaction } from '../models/Transaction';
import type { Budget } from '../models/Budget';
import type { Setting } from '../models/Setting';
import { BACKUP_VERSION, type DataBackup } from '../models/DataBackup';

function createBackupData(transactions: Transaction[], budgets: Budget[], settings: Setting): DataBackup {

    return {
        version: BACKUP_VERSION,
        exportedAt: new Date().toISOString(),
        transactions,
        budgets,
        settings
    };
}

function serializeBackupData(backupData: DataBackup): string {
    return JSON.stringify(backupData, null, 2);
}

function downloadBackup(content:string):void {
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expense-tracker-backup-${new Date().toISOString().replaceAll(':', '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => {
        URL.revokeObjectURL(url);
        }, 1000);
}

async function readBackupFile(file: File): Promise<unknown> {
    const content = await file.text();
    const backupData: unknown = JSON.parse(content);
    return backupData;

}


export { createBackupData, serializeBackupData, downloadBackup, readBackupFile };

