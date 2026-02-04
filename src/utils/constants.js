/**
 * Centralized Lookup IDs for categorical data
 * Matches the seeding logic in migrate_master_data.js
 */

export const ORDER_STATUS = {
    COMPLETED: 1,
    DELIVERED: 2,
    PREPARING: 3,
    READY: 4,
    CANCELLED: 5,
    CONFIRMED: 6
};

export const ORDER_TYPE = {
    DINE_IN: 1,
    TAKEAWAY: 2,
    DELIVERY: 3
};

export const PAYMENT_STATUS = {
    PENDING: 1,
    PAID: 2,
    FAILED: 3,
    REFUNDED: 4
};

export const PAYMENT_METHOD = {
    CASH: 1,
    CARD: 2,
    UPI: 3,
    WALLET: 4
};

export const KOT_STATUS = {
    NEW: 1,
    PREPARING: 2,
    READY: 3,
    SERVED: 4,
    HANDED_OVER: 5
};

export const RESERVATION_STATUS = {
    PENDING: 1,
    CONFIRMED: 2,
    SEATED: 3,
    COMPLETED: 4,
    CANCELLED: 5,
    NO_SHOW: 6
};

export const USER_ROLE = {
    CUSTOMER: 1,
    STAFF: 2,
    ADMIN: 3,
    SUPER_ADMIN: 4
};

export const NOTIFICATION_TYPE = {
    ORDER: 1,
    SYSTEM: 2,
    ALERT: 3
};

export default {
    ORDER_STATUS,
    ORDER_TYPE,
    PAYMENT_STATUS,
    PAYMENT_METHOD,
    KOT_STATUS,
    RESERVATION_STATUS,
    USER_ROLE,
    NOTIFICATION_TYPE
};
