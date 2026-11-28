export declare const minimumDays: number
export declare const maximumDays: number
export type RetentionPlan = { refusal: string } | { off: true } | { days: number; apply: boolean }
export declare function retentionPlan(input: { days?: string; mode: string; target: string; appEnv?: string; vercelEnv?: string; confirm?: string }): RetentionPlan & Partial<{ refusal: string; off: true; days: number; apply: boolean }>
export declare function retentionCutoff(now: Date, days: number): Date
export declare const staleLeadsSql: string
export declare function countByStatus(rows: Array<{ status: string }>): Record<string, number>
