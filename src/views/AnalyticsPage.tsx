import '../styles/AnalyticsPage.css';

import type { Transaction } from '../models/Transaction';
import type { Currency } from '../models/Setting';

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    Cell,
    PieChart,
    Pie,
    Legend,
    CartesianGrid
} from 'recharts';

import formatCurrency from '../utils/formatCurrency';

interface AnalyticsPageProps {
    transactions: Transaction[];
    currency: Currency;
}

const COLORS = [
    "#3b82f6",
    "#16a34a",
    "#f59e0b",
    "#8b5cf6",
    "#ef4444",
    "#06b6d4",
    "#ec4899",
    "#6366f1",
    "#84cc16",
    "#f97316"
];

function AnalyticsPage(props: AnalyticsPageProps) {

    const { transactions, currency } = props;

    // Tooltip styles
    const tooltipContentStyle = {
        backgroundColor: "var(--card-bg)",
        border: "1px solid var(--border)",
        borderRadius: "10px",
        boxShadow: "var(--shadow)"
    };

    const tooltipLabelStyle = {
        color: "var(--text-h)"
    };

    const tooltipItemStyle = {
        color: "var(--text)"
    };

    const axisStyle = {
        fill: "var(--text)",
        fontSize: 12
    };

    // Calculate total income
    const totalIncome = transactions
        .filter(transaction => transaction.type === "income")
        .reduce((sum, transaction) => sum + transaction.amount, 0);

    // Calculate total expense
    const totalExpense = transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((sum, transaction) => sum + transaction.amount, 0);

    // Calculate expenses by category
    const categoryTotals = transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((acc, transaction) => {

            acc[transaction.category] =
                (acc[transaction.category] ?? 0)
                + transaction.amount;

            return acc;

        }, {} as Record<string, number>);

    // Prepare category chart data
    const categoryChartData = Object.entries(categoryTotals)
        .map(([category, amount]) => ({
            name: category,
            amount
        }))
        .sort((a, b) => b.amount - a.amount);

    // Prepare income and expense chart
    const chartData = [
        {
            name: "Thu nhập",
            amount: totalIncome
        },
        {
            name: "Chi tiêu",
            amount: totalExpense
        }
    ];

    // Format axis values
    const formatAxisValue = (value: number): string => {
        return new Intl.NumberFormat("vi-VN", {
            notation: "compact",
            maximumFractionDigits: 1
        }).format(value);
    };

    const hasExpenseData = totalExpense > 0;

    return (
        <div className="analytics-page">

            {/* Page Header */}
            <div className="analytics-header">
                <h1>Phân tích tài chính</h1>

                <p>
                    Theo dõi và phân tích tình hình
                    tài chính cá nhân của bạn.
                </p>
            </div>

            <div className="analytics-grid">

                {/* Income vs Expense */}
                <section className="analytics-card">

                    <div className="chart-header">
                        <h2>Tổng quan thu chi</h2>

                        <p>
                            So sánh tổng thu nhập
                            và chi tiêu của bạn.
                        </p>
                    </div>

                    <ResponsiveContainer
                        width="100%"
                        height={300}
                    >
                        <BarChart
                            data={chartData}
                            margin={{
                                top: 10,
                                right: 15,
                                left: 0,
                                bottom: 5
                            }}
                        >
                            <CartesianGrid
                                stroke="var(--border)"
                                strokeDasharray="4 4"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="name"
                                tick={axisStyle}
                                axisLine={false}
                                tickLine={false}
                            />

                            <YAxis
                                tickFormatter={formatAxisValue}
                                tick={axisStyle}
                                axisLine={false}
                                tickLine={false}
                            />

                            <Bar
                                dataKey="amount"
                                name="Số tiền"
                                radius={[6, 6, 0, 0]}
                                maxBarSize={75}
                            >
                                {chartData.map(item => (
                                    <Cell
                                        key={item.name}
                                        fill={
                                            item.name === "Thu nhập"
                                                ? "var(--success-color)"
                                                : "var(--danger-color)"
                                        }
                                    />
                                ))}
                            </Bar>

                            <Tooltip
                                contentStyle={tooltipContentStyle}
                                labelStyle={tooltipLabelStyle}
                                itemStyle={tooltipItemStyle}
                                cursor={{
                                    fill: "var(--hover-bg)"
                                }}
                                formatter={value =>
                                    formatCurrency(
                                        Number(value),
                                        currency
                                    )
                                }
                            />

                        </BarChart>
                    </ResponsiveContainer>

                </section>

                {/* Expense Percentage */}
                <section className="analytics-card">

                    <div className="chart-header">
                        <h2>Tỷ lệ chi tiêu</h2>

                        <p>
                            Cơ cấu chi tiêu
                            theo từng danh mục.
                        </p>
                    </div>

                    {hasExpenseData ? (

                        <ResponsiveContainer
                            width="100%"
                            height={300}
                        >
                            <PieChart>

                                <Pie
                                    data={categoryChartData}
                                    dataKey="amount"
                                    nameKey="name"
                                    cx="50%"
                                    cy="45%"
                                    innerRadius="42%"
                                    outerRadius="68%"
                                    paddingAngle={3}
                                    stroke="var(--card-bg)"
                                    strokeWidth={2}
                                    label={({ percent }) =>
                                        `${((percent ?? 0) * 100).toFixed(1)}%`
                                    }
                                >
                                    {categoryChartData.map(
                                        (item, index) => (
                                            <Cell
                                                key={item.name}
                                                fill={
                                                    COLORS[
                                                        index % COLORS.length
                                                    ]
                                                }
                                            />
                                        )
                                    )}
                                </Pie>

                                <Tooltip
                                    contentStyle={tooltipContentStyle}
                                    labelStyle={tooltipLabelStyle}
                                    itemStyle={tooltipItemStyle}
                                    formatter={value =>
                                        formatCurrency(
                                            Number(value),
                                            currency
                                        )
                                    }
                                />

                                <Legend
                                    iconType="circle"
                                    iconSize={9}
                                    formatter={value => (
                                        <span
                                            style={{
                                                color: "var(--text)"
                                            }}
                                        >
                                            {value}
                                        </span>
                                    )}
                                />

                            </PieChart>
                        </ResponsiveContainer>

                    ) : (

                        <div className="chart-empty">
                            <h3>Chưa có dữ liệu</h3>
                            <p>
                                Thêm giao dịch chi tiêu
                                để xem biểu đồ phân tích.
                            </p>
                        </div>

                    )}

                </section>

                {/* Expense by category */}
                <section className="analytics-card analytics-card-full">

                    <div className="chart-header">
                        <h2>Chi tiêu theo danh mục</h2>

                        <p>
                            So sánh số tiền đã chi
                            cho từng danh mục.
                        </p>
                    </div>

                    {hasExpenseData ? (

                        <ResponsiveContainer
                            width="100%"
                            height={
                                Math.max(
                                    260,
                                    categoryChartData.length * 45 + 40
                                )
                            }
                        >
                            <BarChart
                                data={categoryChartData}
                                layout="vertical"
                                margin={{
                                    top: 10,
                                    right: 25,
                                    left: 15,
                                    bottom: 10
                                }}
                            >
                                <CartesianGrid
                                    stroke="var(--border)"
                                    strokeDasharray="4 4"
                                    horizontal={false}
                                />

                                <XAxis
                                    type="number"
                                    tickFormatter={formatAxisValue}
                                    tick={axisStyle}
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <YAxis
                                    type="category"
                                    dataKey="name"
                                    tick={axisStyle}
                                    width={100}
                                    axisLine={false}
                                    tickLine={false}
                                />

                                <Bar
                                    dataKey="amount"
                                    name="Số tiền"
                                    radius={[0, 6, 6, 0]}
                                    maxBarSize={28}
                                >
                                    {categoryChartData.map(
                                        (item, index) => (
                                            <Cell
                                                key={item.name}
                                                fill={
                                                    COLORS[
                                                        index % COLORS.length
                                                    ]
                                                }
                                            />
                                        )
                                    )}
                                </Bar>

                                <Tooltip
                                    contentStyle={tooltipContentStyle}
                                    labelStyle={tooltipLabelStyle}
                                    itemStyle={tooltipItemStyle}
                                    cursor={{
                                        fill: "var(--hover-bg)"
                                    }}
                                    formatter={value =>
                                        formatCurrency(
                                            Number(value),
                                            currency
                                        )
                                    }
                                />

                            </BarChart>
                        </ResponsiveContainer>

                    ) : (

                        <div className="chart-empty">
                            <h3>Chưa có dữ liệu chi tiêu</h3>
                            <p>
                                Các danh mục sẽ hiển thị
                                sau khi bạn thêm giao dịch.
                            </p>
                        </div>

                    )}

                </section>

            </div>

        </div>
    );
}

export default AnalyticsPage;