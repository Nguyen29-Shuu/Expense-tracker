const STORAGE_LOCK_KEY="StorageLock";

function loadStorageLock():boolean{
    try{
        const key=localStorage.getItem(STORAGE_LOCK_KEY)
        return key !== null;
    }
    catch(error){
        console.log(error);
        return true
    }

}

function saveStorageLock(): boolean {
    // Bạn tự triển khai
    try{
       localStorage.setItem(STORAGE_LOCK_KEY,"true")
       return true
    }
    catch(error){
        console.log(error)
        return false
    }
}

function clearStorageLock(): boolean {
    // Bạn tự triển khai
    try{
        localStorage.removeItem(STORAGE_LOCK_KEY)
        return true
    }
    catch(error){
        console.log(error)
        return false
    }
}

export {
    loadStorageLock,
    saveStorageLock,
    clearStorageLock
};