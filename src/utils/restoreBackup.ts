import type { DataBackup } from '../models/DataBackup';

type RestoreResult =
    | { status: "success" }
    | { status: "failed" }
    | { status: "rollback-failed" };

interface StorageSnapshot{
    transactions: string|null;
    budgets: string|null;
    settings: string|null;
}

function createStorageSnapshot(): StorageSnapshot {
    // Đọc giá trị gốc của Transactions
    const transactions = localStorage.getItem("Transactions");

    // Đọc giá trị gốc của Budgets
    const budgets = localStorage.getItem("Budgets");

    // Đọc giá trị gốc của Settings
    const settings = localStorage.getItem("Settings");
    // Trả về object StorageSnapshot

    return {
        transactions: transactions,
        budgets: budgets,
        settings: settings
    };
}

function restoreStorageItem(
    key: string,
    value: string | null
): void {
    // Bạn tự triển khai
    if(value === null) {
        localStorage.removeItem(key);
    } else {
        localStorage.setItem(key, value);
    }
}

function restoreStorageSnapshot(
    snapshot: StorageSnapshot
): void {
    let rollbackFailed = false;
    // 1. Khôi phục Transactions
    try{
        restoreStorageItem("Transactions", snapshot.transactions);
    }
    catch(error){
        rollbackFailed = true;
        console.error("Không thể khôi phục Transactions:", error);
    }
    // 2. Khôi phục Budgets
    try{
        restoreStorageItem("Budgets", snapshot.budgets);
    }
    catch(error){
        rollbackFailed = true;
        console.error("Không thể khôi phục Budgets:", error);
    }
    try{
        // 3. Khôi phục Settings
        restoreStorageItem("Settings", snapshot.settings);
    }
    catch(error){
        rollbackFailed = true;
        console.error("Không thể khôi phục Settings:", error);
    }
    if (rollbackFailed) {
        throw new Error("Không thể khôi phục toàn bộ dữ liệu LocalStorage.");
    }
}


function restoreBackupSafely(
    backupData: DataBackup
): RestoreResult {

    let snapshot: StorageSnapshot | null = null;

    try {
        // 1. Tạo Storage Snapshot
        snapshot = createStorageSnapshot();
        // 2. Lưu Transactions mới
        restoreStorageItem("Transactions", JSON.stringify(backupData.transactions));
        // 3. Lưu Budgets mới
        restoreStorageItem("Budgets", JSON.stringify(backupData.budgets));
        // 4. Lưu Settings mới
        restoreStorageItem("Settings", JSON.stringify(backupData.settings));
        // 5. Trả về true
        return { status: "success" };

    } catch (error) {
        // 6. In thông báo lỗi Import
        console.error("Lỗi khi nhập dữ liệu backup:", error);

        // 7. Kiểm tra snapshot có tồn tại không
        if(snapshot) {
            // 8. Nếu có, thử thực hiện Rollback
            //    Sử dụng try/catch riêng để bắt lỗi Rollback
            try{
                restoreStorageSnapshot(snapshot)
                return { status: "failed" };
            }
            catch(error){
                console.log(error)
                return { status: "rollback-failed" };
            }
        }
        
        // 9. Trả về false
        return { status: "failed" };
    }
}

export { createStorageSnapshot, restoreStorageItem, restoreStorageSnapshot, restoreBackupSafely };