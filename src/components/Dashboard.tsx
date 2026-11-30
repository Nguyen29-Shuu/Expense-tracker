interface DashboardProps{
    totalIncome:number;
    totalExpense:number;
    balance:number;
    currency:Currency
}
import type { Currency } from "../models/Setting";
import "../styles/Dashboard.css"
import formatCurrency from "../utils/formatCurrency"

function Dashboard(props:DashboardProps){
    return(
        <div className="dashboard-grid">
            <div className="dashboard-card income-card">
                <p className="card-title">Total Income</p>
                <p className="card-amount">{formatCurrency(props.totalIncome,props.currency)} </p>
            </div>
            <div className="dashboard-card expense-card">
                <p className="card-title">Total Expense</p>
                <p className="card-amount"> {formatCurrency(props.totalExpense,props.currency)} </p>
            </div>
            <div className="dashboard-card balance-card">
                <p className="card-title">Balance</p>
                <p className="card-amount">{formatCurrency(props.balance,props.currency)} </p>
            </div>
        </div>

    )
}

export default Dashboard