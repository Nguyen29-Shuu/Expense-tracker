import type { Currency } from "../models/Setting";

const CURRENCY_LOCALES:Record<"VND"|"USD"|"EUR",string>={
    VND:"vi-vn",
    USD:"en-US",
    EUR:"de-DE"
}

function formatCurrency(amount:number, currency:Currency):string{
    const formatter = new Intl.NumberFormat(CURRENCY_LOCALES[currency], {
            style: "currency",
            currency: currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        });
    return formatter.format(amount)
    
}

export default formatCurrency