export enum OrderStatus {
  'Order Unregistered', // 0
  'Order registered, but not paid off', // 1
  'The amount was deposited successfully', // 2
  'Transaction was rejected', // 3
  'Transaction was refunded.', // 4
  "Authorization through the issuer's ACS initiated", // 5
  'Authorization declined', // 6
  'Unknown Status', // 7
  'Internal Faillure', // 8
  'Pendding', // 9
  'Canceled', // 10
  'Insufficient Amount', // 11
  'Require Authentication Action', // 12
  'Order Authorized, but not captured yet', // 13
  'Transaction was automatically refunded.', // 14
}

export enum PayOutStatus {
  'PENDING',
  'FAILED',
  'SUCCESS',
}

export enum CardSetupStatus {
  'SUCCESS' = 2,
  'AUTHENTICATION_REQUIRED ' = 12,
  'FAILED' = 6,
}
