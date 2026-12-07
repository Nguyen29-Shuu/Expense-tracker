const RECOVERY_BACKUP_KEY = "RecoveryBackup";
import type { DataBackup } from '../models/DataBackup';
import { serializeBackupData } from './backupData';
import { validateBackupData } from './validateBackupData';

function saveRecoveryBackup(
    backupData: DataBackup
): boolean {

    try {
        // 1. Chuyển backupData thành JSON
        const serializedData = serializeBackupData(backupData);

        // 2. Lưu vào LocalStorage
        // Sử dụng RECOVERY_BACKUP_KEY
        localStorage.setItem(RECOVERY_BACKUP_KEY, serializedData);

        // 3. Trả về true nếu lưu thành công
        return true;

    } catch (error) {

        // 4. In thông báo lỗi
        console.error("Lỗi khi lưu dữ liệu backup vào LocalStorage:", error);

        // 5. Trả về false
        return false;
    }
}
function loadRecoveryBackup(): DataBackup | null {
    try {
        // 1. Lấy dữ liệu từ LocalStorage
        const serializedData = localStorage.getItem(RECOVERY_BACKUP_KEY);
        // 2. Kiểm tra dữ liệu có tồn tại không
        if (!serializedData) {
            return null;
        }

        // 3. Chuyển JSON thành dữ liệu JavaScript
        const backupData: unknown = JSON.parse(serializedData);

        // 4. Kiểm tra bằng validateBackupData()
        if (!validateBackupData(backupData)) {
            console.error("Dữ liệu backup không hợp lệ.");
            return null;
        }

        // 5. Trả về dữ liệu hợp lệ
        return backupData;;

    } catch (error) {
        // 6. In thông báo lỗi
        console.error("Lỗi khi đọc dữ liệu backup từ LocalStorage:", error);

        // 7. Trả về null
        return null;
    }
}

export { saveRecoveryBackup, loadRecoveryBackup, RECOVERY_BACKUP_KEY };