interface DashboardPageProps{
    totalIncome:number;
    totalExpense:number;
    balance:number;
    currency:Currency
}
import Dashboard from "../components/Dashboard";
import type { Currency } from "../models/Setting";

function DashboardPage(props:DashboardPageProps){
    return(
        <div>
            <h1>Trang Dash Page</h1>   
            <Dashboard totalExpense={props.totalExpense} totalIncome={props.totalIncome} balance={props.balance}
                currency={props.currency}
            />
        </div>
        
    )
}
export default DashboardPage