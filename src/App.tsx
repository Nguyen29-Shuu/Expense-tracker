
import './App.css'
import type { Transaction } from './models/Transaction'
import { useEffect, useState } from 'react';
import {Routes,Route} from 'react-router-dom';
//
import DashboardPage from './views/DashboardPage';
import TransactionsPage from './views/TransactionsPage';
import Navigation from './components/Navigation';
import AnalyticsPage from './views/AnalyticsPage';

// Ngân sách
import type { Budget } from './models/Budget';
import BudgetPage from './views/BudgetsPage';

import {type Setting,DEFAULT_SETTINGS} from './models/Setting'
import SettingsPage from './views/SettingsPage'

import { createBackupData,serializeBackupData,downloadBackup, readBackupFile } from './utils/backupData';
import type { DataBackup } from './models/DataBackup';
import { validateBackupData } from './utils/validateBackupData';

import ImportConfirmationModal from './components/ImportConfirmationModal';


import { saveRecoveryBackup,loadRecoveryBackup } from './utils/recoveryBackup';

import { restoreBackupSafely } from './utils/restoreBackup';

import { loadStorageLock,saveStorageLock,clearStorageLock} from './utils/storageLock';

interface BudgetLoadResult{
  budgets: Budget[];
  canSave: boolean;
  needsBackup:boolean;
}



function App() {
  const [storageLocked, setStorageLocked] =
      useState<boolean>(() => loadStorageLock());
  
  
  const [transactions, setTransactions] = useState<Transaction[]>(()=>{
    //Đọc dữ liệu từ local storage
    const saveTransactions=localStorage.getItem("Transactions");

    if(saveTransactions!==null){
      try{
        const parsedTransactions=JSON.parse(saveTransactions);
        if(Array.isArray(parsedTransactions)){
          const isValid=parsedTransactions.every((transaction)=>{
            return transaction!==null &&
              typeof transaction==='object'&&
               transaction.amount>0 &&
                typeof transaction.amount==='number' &&
                 Number.isFinite(transaction.amount) &&
                  typeof transaction.id==='string'&&
                   typeof transaction.title==='string'&&
                   (transaction.type==='income'||transaction.type==='expense')&&
                    typeof transaction.category==='string'&&
                     typeof transaction.date==='string';
          })
          if(isValid){
            return parsedTransactions
          }
          
        }
      }
      catch(error)
      {
        console.error("Không thể đọc dữ liệu LocalStorage:", error);
      }

    }
    return[
    {id: "1",
    title: "Ăn sáng",
    amount: 30000,
    type: "expense",
    category: "Food",
    date: "2026-10-20"},

    {id: "2",
    title: "Đổ xăng",
    amount: 50000,
    type: "expense",
    category: "Nhiên liệu",
    date: "2026-10-20"},

    {id: "3",
    title: "Tiền lương",
    amount: 8000000,
    type: "income",
    category: "Salary",
    date: "2026-10-19"}
    
  ];
  
});

  const [editingTransaction, setEditingTransaction] =
  
  useState<Transaction | null>(null);
  // const [canSaveBudgets, setCanSaveBudgets] = useState<BudgetLoadResult>({budgets:[],canSave:true});
  function loadBudgets(): BudgetLoadResult{
    try{
      const validBuget=localStorage.getItem("Budgets");
      if(validBuget===null){
        return{
          budgets:[],
          canSave:true,
          needsBackup:false
        }
      }
      const parsedBudgets=JSON.parse(validBuget);
      if(Array.isArray(parsedBudgets)){
        const validBugets=parsedBudgets.filter((budgets)=>{
          return budgets!==null &&
            typeof budgets==='object'&&
              typeof budgets.id==='string'&&
              typeof budgets.category==='string'&&
                typeof budgets.limit==='number'&&
                Number.isSafeInteger(budgets.limit)&&
                  budgets.limit > 0&&
                    typeof budgets.month==='string';
        }
      )
        const invalidCount = parsedBudgets.length - validBugets.length;
        if (invalidCount > 0) {
          console.warn(`Đã bỏ qua ${invalidCount} ngân sách không hợp lệ trong LocalStorage.`);

        return {
            budgets: validBugets,
            canSave: false,
            needsBackup:true
        };
        }
        else{
          return{
            budgets:validBugets,
            canSave:true,
            needsBackup:false
          }
        }
      }
    }
    catch(error)
    {
      console.error("Không thể đọc dữ liệu LocalStorage:", error);
    }
    return{
      budgets:[],
      canSave:false,
      needsBackup:false
    }

  }
  const [budgetData, setBudgetData]=
    useState<BudgetLoadResult>(()=>loadBudgets())

  const budgets = budgetData.budgets;
  function setBudgets(
    newBudgets: React.SetStateAction<Budget[]>
    ) {
        if (storageLocked) {
            alert("Hệ thống đang khóa ghi dữ liệu!");
            return;
        }
        setBudgetData((prev)=>({
          ...prev,
          budgets:typeof newBudgets==="function"
          ? newBudgets(prev.budgets)
          : newBudgets
        }));
    }

  function backupBudgets(savedBudgets: string): boolean {
      // Kiểm tra bản backup hiện tại
      try{
        const budget_backup=localStorage.getItem("Budgets_Backup")
        if (savedBudgets===budget_backup)
        // Nếu đã có bản giống nhau → true
        {
          return true
        }
        // Nếu chưa có → thử lưu bản backup mới
        if(budget_backup===null){
          try{
            localStorage.setItem("Budgets_Backup", savedBudgets)
          }
          catch(error){
            console.error("Backup thất bại:", error)
            return false
          }
          // Nếu lưu thành công → true
          return true
        }
      }
      catch(error){
        console.log(error)
      }
      
      // Nếu lưu thất bại → false
      return false
  }

    useEffect(() => {
      if (storageLocked) {
          return;
      }
      if (!budgetData.canSave || budgetData.needsBackup) {
          return;
      }

      try {
          localStorage.setItem(
              "Budgets",
              JSON.stringify(budgetData.budgets)
          );
      } catch (error) {
          console.error("Không thể lưu ngân sách:", error);
      }
  }, [
      budgetData.budgets,
      budgetData.canSave,
      budgetData.needsBackup,storageLocked
  ]);

  useEffect(()=>{
    if (storageLocked || !budgetData.needsBackup) {
        return;
    }
    try{
      const budgetsRoot=localStorage.getItem("Budgets");
      if (budgetsRoot === null) {
          return;
      }
      const backupSuccess = backupBudgets(budgetsRoot);
      if(backupSuccess)
      {
        setBudgetData((prev)=>({
          ...prev,
          canSave:true,
          needsBackup:false
        }));
      }
    }
    catch(error)
    {
      console.log(error)
    }
  },[budgetData.needsBackup,storageLocked])


  function handleAddBudget(category:string, limit:number, month:string):boolean{
    
    if (storageLocked) {
        alert("Hệ thống đang khóa ghi dữ liệu!");
        return false;
    }
    if(!budgetData.canSave || budgetData.needsBackup){
      alert("Dữ liệu ngân sách chưa an toàn để lưu!")
      return false;
    }

    const newBudget: Budget = {
      id: crypto.randomUUID(),
      category,
      limit,
      month
    }
    if (limit <= 0|| !Number.isFinite(limit)||  !Number.isSafeInteger(limit)) {
      alert("Hạn mức ngân sách không hợp lệ!");
      return false;
    }
    const isDuplicate = budgets.some((budget) =>
        budget.category === newBudget.category && budget.month === newBudget.month
      );

    if (isDuplicate) {
        alert("Ngân sách cho danh mục và tháng này đã tồn tại!");
        return false;
      }
    setBudgets((previousBudgets) => [...previousBudgets, newBudget])
    return true;
  }

    // Quản lý ngân sách đang chỉnh sửa
  const [editingBudget, setEditingBudget] =
    useState<Budget | null>(null);

  function handleEditBudget(id:string){
    const selectedBudget = budgets.find((budget) => 
      budget.id === id);

    if (selectedBudget) {
      setEditingBudget(selectedBudget);
    }


  }

  function handleUpdateBudget(id:string, category:string, limit:number, month:string){
    if (storageLocked) {
        alert("Hệ thống đang khóa ghi dữ liệu!");
        return;
    }
    if(!budgetData.canSave || budgetData.needsBackup){
      alert("Dữ liệu ngăn sách chưa an toàn để cập nhật!");
      return;
    }
    const isDuplicate = budgets.some((budget) =>
      budget.id !== id && budget.category === category && budget.month === month
    );

    if (isDuplicate) {
      alert("Ngân sách cho danh mục và tháng này đã tồn tại!");
      return;
    }
        if (limit <= 0|| !Number.isFinite(limit)||  !Number.isSafeInteger(limit)) {
      alert("Hạn mức ngân sách không hợp lệ!");
      return ;
    }
    setBudgets((prevBudgets)=>
      prevBudgets.map((budget)=>
        budget.id===id?{
          ...budget,
          category:category,
          limit:limit,
          month:month
        }:budget)
      );

    setEditingBudget(null)
  }

  function handleCancelEditBudget() {
    setEditingBudget(null)
  }

  function handleDeleteBudget(id:string){
    if (storageLocked) {
        alert("Hệ thống đang khóa ghi dữ liệu!");
        return;
    }
    if(!budgetData.canSave || budgetData.needsBackup){
      alert("Dữ liệu chưa an toàn để xóa!")
      return
    }
    const confirmed = window.confirm("Bạn có chắc muốn xóa?");
    if (!confirmed) {
      return;
    }
    setBudgets((prevBudgets)=>
    prevBudgets.filter((budget)=>budget.id!==id))
  }

  function handleAddTransaction(
    title: string,
    amount: number,
    type: 'income' | 'expense',
    category:string
  ) {
    if (storageLocked) {
        alert("Hệ thống đang khóa ghi dữ liệu!");
        return;
    }
    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      title,
      amount,
      type,
      category,
      date: new Date().toISOString().slice(0, 10),
    }
    console.log("Giao dịch mới đã được thêm:", newTransaction);
    setTransactions((previousTransactions) => [...previousTransactions, newTransaction])
  }

  const handleDeleteTransaction= (id:string)=>{
    if (storageLocked) {
        alert("Hệ thống đang khóa ghi dữ liệu!");
        return;
    }
    // Gọi setTransactions
    setTransactions((prevTransaction)=>
    // Sử dụng previousTransactions.filter()
    prevTransaction.filter((transaction)=>transaction.id!==id))
  }

  function handleEditTransaction(id: string) {
    // Tìm giao dịch có ID tương ứng
    const selectedTransaction = transactions.find(
      (transaction) => transaction.id === id
    );

    // Kiểm tra giao dịch vừa tìm được
    if(selectedTransaction){
      setEditingTransaction(selectedTransaction);
    }
  }
  
  function handleUpdateTransaction(id:string, title:string, amount:number, type:'income'|'expense',category:string){
    if (storageLocked) {
        alert("Hệ thống đang khóa ghi dữ liệu!");
        return;
    }
    setTransactions((pervTransaction)=>
      pervTransaction.map((transaction)=>
        transaction.id===id?{
          ...transaction,
          title:title,
          amount:amount,
          type:type,
          category:category
        }:transaction)
      );
    setEditingTransaction(null)
  }

  function handleCancelEdit() {
    // Sử dụng setEditingTransaction tại đây
    setEditingTransaction(null)
  }

  // Tổng thu nhập
  const totalIncome= transactions.filter((transaction)=> 
    transaction.type ==='income' )
        .reduce((sum,transaction)=>sum+transaction.amount,0)
  
  // Tổng chi tiêu
  const totalExpense=transactions.filter((transaction)=>
    transaction.type==='expense')
      .reduce((sum,transaction)=>transaction.amount+sum,0)

  // Số dư
  const balance=totalIncome-totalExpense
  if(balance>0){
    console.log("Số dư của bạn:", balance)
  }
  else{
    console.log("Tài khoản của bạn bị âm:", balance)
  }



  //Setting
  const [setting, setsetting]=useState<Setting>(()=>LoadSetting());

  function handleUpdateSettings(newSetting:Setting){
    if (storageLocked) {
        alert("Hệ thống đang khóa ghi dữ liệu!");
        return;
    }
    setsetting(newSetting)
  }

  function LoadSetting():Setting{
      try{
          const getSetting=localStorage.getItem("Settings")
          if(getSetting===null)
          {
              return DEFAULT_SETTINGS
          }
          const parsedSetting:unknown=JSON.parse(getSetting)
          if (
              typeof parsedSetting !== "object" ||
              parsedSetting === null ||
              Array.isArray(parsedSetting)||
              !("currency" in parsedSetting)||
              !("theme" in parsedSetting)
          ) {
              return DEFAULT_SETTINGS;
          }
          if( (parsedSetting.currency!=="VND"&&
              parsedSetting.currency!=="USD"&&
              parsedSetting.currency!=="EUR"  )||(parsedSetting.theme!== "light" &&
              parsedSetting.theme!=="dark"))
          {
              return DEFAULT_SETTINGS
          }
          return{
              currency:parsedSetting.currency,
              theme:parsedSetting.theme
          };
      }   
      catch(error)
      {
          console.log(error)
      }
      return DEFAULT_SETTINGS
   }
   useEffect(()=>{
    if(storageLocked){
      return
    }
    try{
      localStorage.setItem(
        "Settings",JSON.stringify(setting)
      )
    }
    catch(error)
    {
      console.log(error)
    }
   },[setting,storageLocked]);

   // Backup dữ liệu
    function handleBackupData(){
      const backupData=createBackupData(transactions,budgets,setting)
      const serializedData=serializeBackupData(backupData)
      downloadBackup(serializedData)
    }

    const [pendingBackup, setPendingBackup] =
    useState<DataBackup | null>(null);

    const [importError, setImportError] =
        useState<string | null>(null);
    
    async function handleImportBackup(
        file: File
    ): Promise<void> {

        // 1. Reset lỗi và pendingBackup cũ
      setImportError(null);
      setPendingBackup(null);
        try {

            // 2. Đọc dữ liệu từ file
            const backupData = await readBackupFile(file);
            // 3. Kiểm tra dữ liệu bằng validateBackupData()
            // 4. Nếu không hợp lệ:
            if (!validateBackupData(backupData)) {
                setImportError("Dữ liệu backup không hợp lệ.");
                //    Kết thúc hàm
                return;
            }  
            // 5. Nếu hợp lệ:
            else{
              //    Cập nhật pendingBackup
              setPendingBackup(backupData)
            }
            

        } catch (error) {
            // 6. Xử lý lỗi đọc file hoặc JSON
            console.error("Lỗi khi đọc file backup:", error);
            setImportError("Lỗi khi đọc file backup.");
        }
    }
  
  function handleCancelImport(): void {
    // Đặt pendingBackup về null
    setPendingBackup(null);
    // Đặt importError về null
    setImportError(null);
  }

  function handleConfirmImport(): void {
    if (storageLocked) {
      setImportError(
          "Hệ thống đang khóa ghi dữ liệu để bảo vệ dữ liệu hiện tại."
      );
      return;
    }
    if (!pendingBackup) {
        return;
    }

    if (!budgetData.canSave || budgetData.needsBackup) {
      setImportError("Dữ liệu ngân sách chưa an toàn để nhập!");
      return;
    }
    const currentBackup = createBackupData(
    transactions,
    budgets,
    setting
    );
    if (!validateBackupData(currentBackup)) {
      setImportError("Dữ liệu hiện tại không hợp lệ. Không thể lưu dữ liệu backup.");
      return;
    }
    const backupSuccess = saveRecoveryBackup(currentBackup);
    if(backupSuccess===false){
        setImportError("Không thể lưu dữ liệu backup vào LocalStorage. Vui lòng thử lại.");
        return;
    }

    const lockSuccess=saveStorageLock();
    if(!lockSuccess){
      setImportError("Không thể thiết lập khóa bảo vệ dữ liệu");
      return;
    }
    const restoreResult = restoreBackupSafely(pendingBackup);
    if (restoreResult.status === "failed") {
        const unlockSuccess = unlockStorage();

        setPendingBackup(null);

        if (!unlockSuccess) {
            setImportError("Không thể mở khóa hệ thống.");
            return;
        }

        setImportError(
            "Nhập dữ liệu thất bại. Dữ liệu cũ vẫn được bảo toàn."
        );
        return;
    }
    if (restoreResult.status === "rollback-failed") {
        setStorageLocked(true);
        setPendingBackup(null);

        setImportError(
            "Khôi phục dữ liệu thất bại. " +
            "Hệ thống đã khóa chức năng lưu để bảo vệ dữ liệu. " +
            "Bản Recovery Backup vẫn được giữ lại."
        );

        return;
    }
    if(restoreResult.status==="success"){
      setTransactions(pendingBackup.transactions)
      setBudgets(pendingBackup.budgets)
      setsetting(pendingBackup.settings)
      setEditingBudget(null)
      setEditingTransaction(null)

      const unlockSuccess = unlockStorage();
      if (!unlockSuccess) {
          setPendingBackup(null);
          setImportError(
              "Dữ liệu đã được nhập nhưng không thể mở khóa hệ thống."
          );
          return;
      }
    }
    console.log("Dữ liệu backup:", pendingBackup);
    alert("Khôi phục dữ liệu thành công!");
    setPendingBackup(null);
    setImportError(null);

  }

  function unlockStorage(): boolean {
      const clearSuccess = clearStorageLock();

      if (clearSuccess) {
          setStorageLocked(false);
          return true;
      } else {
          setStorageLocked(true);
          return false;
      }
  }

  function handleRecoverData():void{
    if(!storageLocked){
      return
    }
    const recoveryBackup=loadRecoveryBackup()
    if (!recoveryBackup) {
        setImportError("Không tìm thấy bản sao lưu phục hồi hợp lệ.");
        return;
    }
    const lockSuccess=saveStorageLock();
    if(!lockSuccess){
      setImportError("Không thể thiết lập khóa bảo vệ dữ liệu");
      return;
    }

    const restoreResult=restoreBackupSafely(recoveryBackup)
    if (restoreResult.status !== "success") {
        setStorageLocked(true);
        setImportError(
            "Phục hồi dữ liệu thất bại. Hệ thống vẫn đang bị khóa."
        );
        return;
    }

    setTransactions(recoveryBackup.transactions);

    setBudgetData({
        budgets: recoveryBackup.budgets,
        canSave: true,
        needsBackup: false
    });

    setsetting(recoveryBackup.settings);

    setEditingBudget(null);
    setEditingTransaction(null);
    setPendingBackup(null);

    const unlockSuccess = unlockStorage();

    if (!unlockSuccess) {
        setImportError(
            "Dữ liệu đã được phục hồi nhưng không thể mở khóa hệ thống."
        );
        return;
    }

    setImportError(null);
    alert("Phục hồi dữ liệu thành công!");
  }



  
  

  //Usereffect
  useEffect(() => {
      if (storageLocked) {
          return;
      }

      try {
          localStorage.setItem(
              "Transactions",
              JSON.stringify(transactions)
          );
      } catch (error) {
          console.error("Không thể lưu giao dịch:", error);
      }
  }, [transactions, storageLocked]);

  //
  useEffect(()=>{
    document.documentElement.setAttribute("data-theme",setting.theme)
  },[setting.theme])



  return (
    <div className='app-container'>
      <header>
        Expense Tracker
      </header>

      {/* THANH ĐIỀU HƯỚNG */}
      <Navigation/>

      {storageLocked && (
          <div className="storage-lock-warning">
              <h3>Hệ thống đang khóa dữ liệu</h3>

              <p>
                  Dữ liệu có thể chưa được phục hồi hoàn toàn.
                  Vui lòng phục hồi bản sao lưu để tiếp tục sử dụng.
              </p>

              <button onClick={handleRecoverData}>
                  Phục hồi dữ liệu
              </button>
          </div>
      )}
      {/* THÊM ROUTES  */}
      <Routes>
        <Route path="/" 
          element={<DashboardPage 
            totalExpense={totalExpense}
            totalIncome={totalIncome}
            balance={balance}
            currency={setting.currency}
          />}
        />
        <Route path="/transactions" element={
          <TransactionsPage 
            transactions={transactions}
            onDelete={handleDeleteTransaction}
            onEdit={handleEditTransaction}
            editingTransaction={editingTransaction}
            onCancelEdit={handleCancelEdit}
            onAddTransaction={handleAddTransaction}
            onUpdateTransaction={handleUpdateTransaction}
            currency={setting.currency}
            />}
          />
        <Route path="/analytics" 
          element={<AnalyticsPage 
            transactions={transactions}
            currency={setting.currency}
          />}/>
        {/* //Page Ngân sách */}
        <Route path="/budgets"
          element={<BudgetPage 
            budgets={budgets}
            onSetBudgets={setBudgets}
            transactions={transactions}
            onAddBudget={handleAddBudget}
            editingBudget={editingBudget}
            onEditBudget={handleEditBudget}
            onUpdateBudget={handleUpdateBudget}
            onCancelEditBudget={handleCancelEditBudget}
            onDeleteBudget={handleDeleteBudget}
            currency={setting.currency}
          />}
        />
        <Route path='/settings'
         element={<SettingsPage 
            settings={setting}
            onUpdateSettings={handleUpdateSettings}
            onExportBackup={handleBackupData}
            onImportBackup={handleImportBackup}
          />}
        />

      </Routes>
      {
          pendingBackup && (
            <ImportConfirmationModal
              backupData={pendingBackup}
              onConfirm={handleConfirmImport}
              onCancel={handleCancelImport}
            />
          )
        }
        {
          importError && (
            <div className="import-error">
              <p>{importError}</p>
              <button onClick={handleCancelImport}>Đóng</button>
            </div>
          )
        }
    </div>


    )
}

export default App
