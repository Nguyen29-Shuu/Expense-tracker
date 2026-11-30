export type Currency = "VND" | "USD" | "EUR";

export type Theme = "light" | "dark";
export interface Setting {
    currency: Currency,
    theme:Theme
}

export const DEFAULT_SETTINGS: Setting = {
    currency: "VND",
    theme: "light"
};