export const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
export const isValidContact = (v: string) => /^09\d{2}-\d{3}-\d{4}$/.test(v)
export const isValidLRN = (v: string) => /^\d{12}$/.test(v)