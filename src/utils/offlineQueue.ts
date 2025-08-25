export interface PendingUpload {
    function withDb<T>(fn:(db:IDBDatabase)=>Promise<T>):Promise<T>{
    return new Promise((resolve, reject)=>{
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = ()=>{
    const db = req.result; if(!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
    };
    req.onerror = ()=> reject(req.error);
    req.onsuccess = ()=> fn(req.result).then(resolve, reject);
    });
    }
    
    
    export async function queueUpload(p: PendingUpload){
    return withDb(db=> new Promise<void>((resolve, reject)=>{
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(p);
    tx.oncomplete = ()=> resolve();
    tx.onerror = ()=> reject(tx.error);
    }));
    }
    
    
    export async function listPending(): Promise<PendingUpload[]>{
    return withDb(db=> new Promise((resolve, reject)=>{
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = ()=> resolve(req.result as PendingUpload[]);
    req.onerror = ()=> reject(req.error);
    }));
    }
    
    
    export async function clearOne(id:string){
    return withDb(db=> new Promise<void>((resolve, reject)=>{
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = ()=> resolve();
    tx.onerror = ()=> reject(tx.error);
    }));
    }
    
    
    export async function syncPending(processor:(p:PendingUpload)=>Promise<void>): Promise<{ok:number, fail:number}>{
    const items = await listPending();
    let ok=0, fail=0;
    for(const p of items){
    try { await processor(p); await clearOne(p.id); ok++; } catch { fail++; }
    }
    return { ok, fail };
    }