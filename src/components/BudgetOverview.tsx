import type { Budget } from "../models/Budget"
import type { Currency } from "../models/Setting";
import '../styles/BudgetOverview.css'
import formatCurrency from "../utils/formatCurrency";

interface BudgetOverviewProps {

    filteredBudgets: BudgetSummary[];
    currency:Currency
}

export interface BudgetSummary extends Budget {
    spent: number;
    percentage: number;
    progressColor: string;
    status: string;
}

function BudgetOverview(props: BudgetOverviewProps) {

    const totalBudget = props.filteredBudgets.reduce((total, budget) => total + budget.limit, 0);
    const totalSpent = props.filteredBudgets.reduce((total, budget) => total + budget.spent, 0);
    const remaining = totalBudget - totalSpent;
    const overBudget = props.filteredBudgets.filter((budget) => budget.spent > budget.limit).length; 
    const color = remaining < 0 ? 'var(--danger-color)' : 'var(--success-color)';
  

    return(
        <div>
            <h2>Budget Overview</h2>
            <div className="budget-overview">
                <div className="budget-overview-item">
                    <h4>Total Budget</h4>
                    <p>{formatCurrency(totalBudget,props.currency)} </p>
                </div>
                <div className="budget-overview-item">
                    <h4>Total Spent</h4>
                    <p>{formatCurrency(totalSpent,props.currency)} </p>
                </div>
                <div className="budget-overview-item">
                    <h4>Remaining</h4>
                    <p style={{ color: color }}>
                        {formatCurrency(remaining,props.currency)} 
                    </p>
                </div>
                <div className="budget-overview-item">
                    <h4>Over Budget</h4>
                    <p>{overBudget} </p>
                </div>
            </div>
        </div>
    )
}
export default BudgetOverview