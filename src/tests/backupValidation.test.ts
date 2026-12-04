import { BACKUP_VERSION, type DataBackup } from '../models/DataBackup';
import { validateBackupData } from '../utils/validateBackupData';

console.log("START BACKUP VALIDATION TEST");
const validBackup: DataBackup = {
    // Tạo dữ liệu mẫu hợp lệ
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    transactions: [{
    id: "tx-001",
    title: "Ăn sáng",
    amount: 30000,
    type: "expense",
    category: "food",
    date: "2026-12-04"
}],
    budgets: [{
    id: "budget-001",
    category: "food",
    limit: 500000,
    month: "2026-12"
    }],
    settings: {
        currency: 'VND',
        theme: 'light'
    }
};

const invalidBackup: DataBackup = {
    // Tạo dữ liệu mẫu không hợp lệ
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    transactions: [{
        id: '123',
        amount: -100,
        category: '',
        title: '',
        type: 'income',
        date: 'invalid-date'
        },
        {
        id: '456',
        amount: 200,
        category: 'housing',
        title: '',
        type: 'income',
        date: 'invalid-date'
        },{
        id: '123',
        amount: 50,
        category: 'food',
        title: 'Ăn sáng',
        type: 'income',
        date: 'invalid-date'
        }
    ],
    budgets: [{
        id: '1',
        category: 'food',
        limit: 500,
        month: '2023-08'
    },{
        id: '2',
        category: 'housing',
        limit: 1000,
        month: '2023-18'
    },{
        id: '3',
        category: 'transportation',
        limit: 300,
        month: '2023-08'
    },{
        id: '4',
        category: 'food',
        limit: 400,
        month: '2023-08'
    }],
    settings: {
        currency: 'USD',
        theme: 'light'
    }
};

const emptyTransactions: DataBackup = {
    ...validBackup,
    transactions: []
};

const emptyBudgets: DataBackup = {
    ...validBackup,
    budgets: []
}

const invalidVersion = {
    ...validBackup,
    version: 999
};

function testValidation(
    name: string,
    data: unknown,
    expected: boolean
): void {
    // Viết logic kiểm thử
    const result = validateBackupData(data);
    if (result !== expected) {
        console.error(`Test failed: ${name}`);
    } else {
        console.log(`Test passed: ${name}`);
    }
}

testValidation('Valid backup data', validBackup, true);
testValidation('Invalid backup data', invalidBackup, false);
testValidation('Empty transactions', emptyTransactions, true);
testValidation('Empty budgets', emptyBudgets, true);
testValidation('Invalid version', invalidVersion, false);
// ========================================
// ADVANCED VALIDATION TESTING
// ========================================

// 1. Transaction có số tiền âm
testValidation("Negative transaction amount", {
    ...validBackup,
    transactions: [
        {
            ...validBackup.transactions[0],
            amount: -100
        }
    ]
}, false);

// 2. Transaction có số tiền bằng 0
testValidation("Zero transaction amount", {
    ...validBackup,
    transactions: [
        {
            ...validBackup.transactions[0],
            amount: 0
        }
    ]
}, false);

// 3. Transaction có type không hợp lệ
testValidation("Invalid transaction type", {
    ...validBackup,
    transactions: [
        {
            ...validBackup.transactions[0],
            type: "unknown"
        }
    ]
}, false);

// 4. Hai Transactions trùng ID
testValidation("Duplicate transaction IDs", {
    ...validBackup,
    transactions: [
        validBackup.transactions[0],
        {
            ...validBackup.transactions[0],
            title: "Mua sách"
        }
    ]
}, false);

// 5. Budget có limit là số thập phân
testValidation("Decimal budget limit", {
    ...validBackup,
    budgets: [
        {
            ...validBackup.budgets[0],
            limit: 100.5
        }
    ]
}, false);

// 6. Budget có tháng không hợp lệ
testValidation("Invalid budget month", {
    ...validBackup,
    budgets: [
        {
            ...validBackup.budgets[0],
            month: "2026-13"
        }
    ]
}, false);

// 7. Hai Budgets trùng ID
testValidation("Duplicate budget IDs", {
    ...validBackup,
    budgets: [
        validBackup.budgets[0],
        {
            ...validBackup.budgets[0],
            category: "transportation"
        }
    ]
}, false);

// 8. Hai Budgets trùng Category + Month
testValidation("Duplicate budget category and month", {
    ...validBackup,
    budgets: [
        validBackup.budgets[0],
        {
            ...validBackup.budgets[0],
            id: "budget-002"
        }
    ]
}, false);

// 9. Currency không hợp lệ
testValidation("Invalid currency", {
    ...validBackup,
    settings: {
        ...validBackup.settings,
        currency: "JPY"
    }
}, false);

// 10. Theme không hợp lệ
testValidation("Invalid theme", {
    ...validBackup,
    settings: {
        ...validBackup.settings,
        theme: "auto"
    }
}, false);

// ========================================
// EDGE CASE TESTING
// ========================================

// 11. Dữ liệu null
testValidation("Null backup", null, false);

// 12. Object rỗng
testValidation("Empty object", {}, false);

// 13. Dữ liệu dạng Array
testValidation("Array backup", [], false);

// 14. Thiếu Settings
testValidation("Missing settings", {
    ...validBackup,
    settings: undefined
}, false);

// 15. Version sai kiểu dữ liệu
testValidation("Invalid version type", {
    ...validBackup,
    version: "1"
}, false);

// 16. Thời gian Export rỗng
testValidation("Empty exportedAt", {
    ...validBackup,
    exportedAt: ""
}, false);

// 17. Số tiền vô hạn
testValidation("Infinite transaction amount", {
    ...validBackup,
    transactions: [
        {
            ...validBackup.transactions[0],
            amount: Infinity
        }
    ]
}, false);

// 18. Budget vượt giới hạn số nguyên an toàn
testValidation("Unsafe budget limit", {
    ...validBackup,
    budgets: [
        {
            ...validBackup.budgets[0],
            limit: Number.MAX_SAFE_INTEGER + 1
        }
    ]
}, false);

export { testValidation, validBackup, invalidBackup };