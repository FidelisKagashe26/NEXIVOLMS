export type Channel = 'SMS' | 'EMAIL'
export type ClientType = 'PERSON' | 'BUSINESS'
export type Gender = 'M' | 'F' | 'O'
export type DayCount = 'ACTUAL_365' | '30_360'
export type InterestMethod = 'FLAT' | 'REDUCING'
export type PeriodUnit = 'WEEK' | 'MONTH'
export type AmountType = 'FIXED' | 'PCT_PRINCIPAL'
export type OutboxStatus = 'QUEUED' | 'SENT' | 'FAILED'
export type Provider = 'CREDITINFO' | 'DNB'
export type PromiseToPayStatus = 'OPEN' | 'KEPT' | 'BROKEN' | 'CANCELLED'
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH'
export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'INCOME' | 'EXPENSE'

/** Groups (matches backend RoleEnum) */
export type GroupRole = 'member' | 'chair' | 'secretary' | 'treasurer'

/** AttendanceStatusEnum — adjust if your backend differs */
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'EXCUSED'
