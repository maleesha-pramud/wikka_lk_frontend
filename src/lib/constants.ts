export const APP_STATUS = {
  ACTIVE: 1,
  INACTIVE: 2,
  PENDING: 3,
  BLOCKED: 4,
  VERIFIED: 5,
  CANCELED: 6,
  COMPLETED: 7,
} as const;

export const APP_STATUS_LABELS = {
  [APP_STATUS.ACTIVE]: 'Active',
  [APP_STATUS.INACTIVE]: 'Inactive',
  [APP_STATUS.PENDING]: 'Pending',
  [APP_STATUS.BLOCKED]: 'Blocked',
  [APP_STATUS.VERIFIED]: 'Verified',
  [APP_STATUS.CANCELED]: 'Canceled',
  [APP_STATUS.COMPLETED]: 'Completed',
} as const;
