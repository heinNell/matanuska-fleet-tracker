export interface CreateLocatorTokenParams {
    unitId?: number; // optional: bind to a unit
    accessIntervalMin?: number;// minutes token is valid (e.g., 720 = 12h)
    flags?: number; // Wialon locator flags (view permissions)
    host?: string; // datacenter host to return
    }
    
    
    export interface CreateLocatorTokenResponse { token: string; host: string; expiresAt?: number; }
    
    
    export async function generateLocatorToken(params: CreateLocatorTokenParams): Promise<CreateLocatorTokenResponse> {
    // This endpoint must live in your backend; do NOT call Wialon directly from the browser with secrets.
    const res = await fetch('/api/wialon/create-locator-token', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(params)
    });
    if (!res.ok) throw new Error(`Failed to generate token: ${res.status}`);
    return res.json();
    }