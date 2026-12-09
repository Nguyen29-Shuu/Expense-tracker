
import type { Setting, Currency, Theme } from '../models/Setting';
import formatCurrency from '../utils/formatCurrency';
import '../styles/SettingsPage.css';

interface SettingsPageProps {
    settings: Setting;
    onUpdateSettings: (newSetting: Setting) => void;
    onExportBackup: () => void;
    onImportBackup: (file: File) => void;
}

    function SettingsPage(props: SettingsPageProps) {
        function handleFileChange(
        event: React.ChangeEvent<HTMLInputElement>
    ): void {
        // 1. Lấy file người dùng chọn
        const file = event.target.files?.[0];

        // 2. Kiểm tra file có tồn tại không
        if (!file) return;

        // 3. Gọi props.onImportBackup(file)
        props.onImportBackup(file);

        // 4. Reset giá trị input
        event.target.value = '';
    }
    return (
        <div className="settings-page">

            <div className="settings-header">
                <h1>Settings</h1>
                <p>Manage your application preferences.</p>
            </div>

            {/* Currency Settings */}
            <section className="settings-card">
                <div className="settings-card-header">
                    <span className="settings-icon">💰</span>
                    <div>
                        <h2>Currency Settings</h2>
                        <p>Choose your preferred currency format.</p>
                    </div>
                </div>

                <div className="settings-form-group">
                    <label htmlFor="Currency">Default currency</label>

                    <select
                        id="Currency"
                        value={props.settings.currency}
                        onChange={(e) => props.onUpdateSettings({
                            ...props.settings,
                            currency: e.target.value as Currency
                        })}
                    >
                        <option value="VND">VND - Vietnamese Dong</option>
                        <option value="USD">USD - US Dollar</option>
                        <option value="EUR">EUR - Euro</option>
                    </select>
                </div>

                <div className="settings-preview">
                    <span>Currency preview</span>
                    <strong>
                        {formatCurrency(1500000, props.settings.currency)}
                    </strong>
                    <small>
                        Display format only, not exchange rate conversion.
                    </small>
                </div>
            </section>

            {/* Appearance Settings */}
            <section className="settings-card">
                <div className="settings-card-header">
                    <span className="settings-icon">🎨</span>
                    <div>
                        <h2>Appearance</h2>
                        <p>Customize your application theme.</p>
                    </div>
                </div>

                <div className="settings-theme-grid">
                    {(["light", "dark"] as Theme[]).map((theme) => (
                        <button
                            key={theme}
                            type="button"
                            aria-pressed={props.settings.theme === theme}
                            className={`settings-theme-option ${
                                props.settings.theme === theme ? "active" : ""
                            }`}
                            onClick={() => props.onUpdateSettings({
                                ...props.settings,
                                theme: theme
                            })}
                        >
                            <div className={`theme-preview theme-preview-${theme}`}>
                                <div className="theme-preview-sidebar">
                                    <span></span>
                                    <span></span>
                                    <span></span>
                                </div>

                                <div className="theme-preview-content">
                                    <div className="theme-preview-heading"></div>

                                    <div className="theme-preview-grid">
                                        <span></span>
                                        <span></span>
                                    </div>

                                    <div className="theme-preview-panel"></div>
                                </div>
                            </div>

                            <div className="theme-option-label">
                                <span>
                                    {theme === "light" ? "☀️ Light Mode" : "🌙 Dark Mode"}
                                </span>

                                <span className="theme-indicator">
                                    {props.settings.theme === theme ? "✓" : ""}
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            </section>

            {/* Backup Data */}
            <section className="settings-card">
                <div className="settings-card-header">
                    <span className="settings-icon">💾</span>
                    <div>
                        <h2>Backup Data</h2>
                        <p>Export your data for backup purposes.</p>
                    </div>
                </div>

                <div className="settings-card-body">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={props.onExportBackup}
                    >
                        Export Backup
                    </button>
                </div>
            </section>

            <div className="settings-import">
                <div className="settings-import-info">
                    <h3>Import Backup</h3>
                    <p>Restore your data from a JSON backup file.</p>
                </div>

                <input
                    className="settings-file-input"
                    type="file"
                    accept=".json,application/json"
                    onChange={handleFileChange}
                />
            </div>

            <div className="settings-footer">
                Changes are saved automatically on this device.
            </div>
        </div>
    );
}

export default SettingsPage;
