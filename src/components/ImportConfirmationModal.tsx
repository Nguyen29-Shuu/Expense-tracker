import type { DataBackup } from '../models/DataBackup';
import "../styles/ImportConfirmationModal.css"

interface ImportConfirmationModalProps {
    // Bạn tự khai báo
    backupData: DataBackup;
    onConfirm: () => void;
    onCancel: () => void;
}

function ImportConfirmationModal(
    props: ImportConfirmationModalProps
) {
    // Xây dựng giao diện ở bước sau
    return (
        <div className="import-modal-overlay">
            <div className="import-modal">
                <div className="import-modal-header">
                    <h3>Xác nhận nhập dữ liệu backup</h3>
                    <p>Bạn có chắc chắn muốn nhập dữ liệu backup không?</p>
                </div>

                <div className="import-modal-info">
                    <h3>Thông tin file backup</h3>
                    <p>Phiên bản:{props.backupData.version}</p>
                    <p>
                        Ngày tạo: {
                            new Date(props.backupData.exportedAt)
                                .toLocaleString("vi-VN")
                        }
                    </p>
                    <p>Số lượng giao dịch:{props.backupData.transactions.length}</p>
                    <p>Số lượng ngân sách:{props.backupData.budgets.length}</p>
                    <p>Đơn vị tiền tệ:{props.backupData.settings.currency}</p>
                    <p>Theme:{props.backupData.settings.theme}</p>
                </div>
                <div className="import-warning">
                    <strong>⚠️ Cảnh báo!</strong>
                    <p>
                        Việc nhập dữ liệu backup sẽ ghi đè toàn bộ
                        giao dịch, ngân sách và cài đặt hiện tại
                        của bạn.
                    </p>
                </div>
                <div className="import-modal-actions">
                    <button onClick={props.onConfirm} className="import-confirm-btn">
                        Xác nhận
                    </button>
                    <button onClick={props.onCancel} className="import-cancel-btn">
                        Hủy
                    </button>
                </div>
            </div>

        </div>
    )
}

export default ImportConfirmationModal;