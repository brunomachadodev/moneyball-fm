// File byte limits are shared across workers and the main-thread save guard.
// Row limits belong to their respective CSV and project contracts.
export const csvBytes = 16 * 1024 * 1024
export const receiptBytes = 64 * 1024
export const projectBytes = 64 * 1024 * 1024
