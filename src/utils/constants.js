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
    CONFIRMED: 6,
    PENDING: 7,
    SERVED: 8,
    BILL_PRINTED: 9,
    OUT_FOR_DELIVERY: 10
};

export const ORDER_STATUS_MAP = {
    'pending': ORDER_STATUS.PENDING,
    'confirmed': ORDER_STATUS.CONFIRMED,
    'preparing': ORDER_STATUS.PREPARING,
    'ready': ORDER_STATUS.READY,
    'completed': ORDER_STATUS.COMPLETED,
    'delivered': ORDER_STATUS.DELIVERED,
    'cancelled': ORDER_STATUS.CANCELLED,
    'served': ORDER_STATUS.SERVED,
    'bill-printed': ORDER_STATUS.BILL_PRINTED,
    'out-for-delivery': ORDER_STATUS.OUT_FOR_DELIVERY
};

export const ORDER_STATUS_LOG_LABELS = {
    [ORDER_STATUS.PENDING]: 'OrderPlaced',
    [ORDER_STATUS.CONFIRMED]: 'Confirmed',
    [ORDER_STATUS.PREPARING]: 'Preparing',
    [ORDER_STATUS.READY]: 'Ready',
    [ORDER_STATUS.COMPLETED]: 'Completed',
    [ORDER_STATUS.DELIVERED]: 'Completed',
    [ORDER_STATUS.CANCELLED]: 'Cancelled',
    [ORDER_STATUS.OUT_FOR_DELIVERY]: 'Out for Delivery'
};

export const ORDER_TYPE = {
    DINE_IN: 1,
    TAKEAWAY: 2,
    DELIVERY: 3
};

export const ORDER_TYPE_MAP = {
    'dine-in': ORDER_TYPE.DINE_IN,
    'dine_in': ORDER_TYPE.DINE_IN,
    'takeaway': ORDER_TYPE.TAKEAWAY,
    'delivery': ORDER_TYPE.DELIVERY,
    'online': ORDER_TYPE.DELIVERY
};

export const ORDER_TYPE_LABELS = {
    [ORDER_TYPE.DINE_IN]: 'Dine-In',
    [ORDER_TYPE.TAKEAWAY]: 'Takeaway',
    [ORDER_TYPE.DELIVERY]: 'Online'
};

export const ORDER_STATUS_DISPLAY_LABELS = {
    [ORDER_STATUS.COMPLETED]: 'Completed',
    [ORDER_STATUS.DELIVERED]: 'Delivered',
    [ORDER_STATUS.PREPARING]: 'Preparing',
    [ORDER_STATUS.READY]: 'Ready',
    [ORDER_STATUS.CANCELLED]: 'Cancelled',
    [ORDER_STATUS.CONFIRMED]: 'Confirmed',
    [ORDER_STATUS.PENDING]: 'Pending',
    [ORDER_STATUS.SERVED]: 'Served',
    [ORDER_STATUS.BILL_PRINTED]: 'Bill Printed',
    [ORDER_STATUS.OUT_FOR_DELIVERY]: 'Out for Delivery'
};

export const PAYMENT_STATUS = {
    PENDING: 1,
    PAID: 2,
    FAILED: 3,
    REFUNDED: 4
};

export const PAYMENT_STATUS_MAP = {
    'pending': PAYMENT_STATUS.PENDING,
    'paid': PAYMENT_STATUS.PAID,
    'failed': PAYMENT_STATUS.FAILED,
    'refunded': PAYMENT_STATUS.REFUNDED
};

export const PAYMENT_METHOD = {
    CASH: 1,
    CARD: 2,
    UPI: 3,
    WALLET: 4
};

export const PAYMENT_METHOD_LABELS = {
    [PAYMENT_METHOD.CASH]: 'Cash',
    [PAYMENT_METHOD.CARD]: 'Credit/Debit Card',
    [PAYMENT_METHOD.UPI]: 'UPI Payment',
    [PAYMENT_METHOD.WALLET]: 'Digital Wallet'
};

export const PAYMENT_METHOD_MAP = {
    'cash': PAYMENT_METHOD.CASH,
    'card': PAYMENT_METHOD.CARD,
    'upi': PAYMENT_METHOD.UPI,
    'wallet': PAYMENT_METHOD.WALLET
};

export const KOT_STATUS = {
    NEW: 1,
    PREPARING: 2,
    READY: 3,
    SERVED: 4,
    HANDED_OVER: 5
};

export const KOT_STATUS_MAP = {
    'new': KOT_STATUS.NEW,
    'preparing': KOT_STATUS.PREPARING,
    'ready': KOT_STATUS.READY,
    'served': KOT_STATUS.SERVED,
    'handed-over': KOT_STATUS.HANDED_OVER
};

export const RESERVATION_STATUS = {
    PENDING: 1,
    CONFIRMED: 2,
    SEATED: 3,
    COMPLETED: 4,
    CANCELLED: 5,
    NO_SHOW: 6
};

export const PROMOTION_STATUS = {
    PAUSED: 0,
    ACTIVE: 1,
    EXPIRED: 2,
    CANCELLED: 3,
    SCHEDULED: 4
};

export const PROMOTION_STATUS_MAP = {
    'paused': PROMOTION_STATUS.PAUSED,
    'inactive': PROMOTION_STATUS.PAUSED,
    'active': PROMOTION_STATUS.ACTIVE,
    'expired': PROMOTION_STATUS.EXPIRED,
    'cancelled': PROMOTION_STATUS.CANCELLED,
    'scheduled': PROMOTION_STATUS.SCHEDULED
};

export const USER_ROLE = {
    CUSTOMER: 1,
    STAFF: 2,
    ADMIN: 3,
    SUPER_ADMIN: 4
};

export const MENU_ITEM_STATUS = {
    AVAILABLE: 1,
    UNAVAILABLE: 0
};

export const MENU_ITEM_STATUS_MAP = {
    'available': MENU_ITEM_STATUS.AVAILABLE,
    'unavailable': MENU_ITEM_STATUS.UNAVAILABLE
};

export const NOTIFICATION_TYPE = {
    ORDER: 1,
    SYSTEM: 2,
    ALERT: 3,
    CUSTOMER: 4
};

// Table-related constants
export const TABLE_SECTION = {
    STANDARD: 7,
    VIP: 1,
    OUTDOOR: 2,
    BAR: 3,
    PRIVATE: 4,
    PATIO: 5,
    ROOFTOP: 6
};

export const TABLE_TYPE = {
    STANDARD: 1,
    SPECIAL: 2,
    BOOTH: 3,
    HIGH_TOP: 4,
    COMMUNAL: 5
};

export const TABLE_SECTION_MAP = {
    'A/C SECTION': 1,
    'NON A/C SECTION': 2,
    'BAR SECTION': 3,
    'OUTDOOR': 4,
    'PRIVATE DINING': 5,
    'VIP': 6,
    'MAIN HALL': 7
};

export const TABLE_TYPE_MAP = {
    'STANDARD': 1,
    'VIP': 2,
    'BOOTH': 3,
    'LONG': 4
};

export const TABLE_STATUS = {
    'EMPTY': 1,
    'BOOKED': 2,
    'READY': 3,
    'BILL_PRINTED': 4,
    'RUNNING': 5,
    'SERVED': 6
};

export const TABLE_STATUS_MAP = {
    'EMPTY': TABLE_STATUS.EMPTY,
    'BOOKED': TABLE_STATUS.BOOKED,
    'READY': TABLE_STATUS.READY,
    'BILL_PRINTED': TABLE_STATUS.BILL_PRINTED,
    'RUNNING': TABLE_STATUS.RUNNING,
    'SERVED': TABLE_STATUS.SERVED
};

export const TRANSACTION_TYPE = {
    PAYMENT: 1,
    REFUND: 2,
    VOID: 3
};

export const TRANSACTION_STATUS = {
    COMPLETED: 1,
    PENDING: 2,
    FAILED: 3
};

export const REPORT_NAMES = {
    'daily-sales-summary': 'Daily Sales Summary',
    'order-summary': 'Order Summary',
    'monthly-revenue': 'Monthly Revenue',
    'sales-by-category': 'Sales by Category',
    'payment-methods': 'Payment Methods',
    'top-customers': 'Top Customer Report',
    'customer-list': 'Customer List',
    'order-types': 'Order Types',
    'kitchen-performance': 'Kitchen Performance',
    'delivery-times': 'Delivery Times',
    'profit-&-loss': 'Profit & Loss',
    'tax-summary': 'Tax Summary',
    'expense-report': 'Expense Report',
    'cash-flow': 'Cash Flow'
};

export default {
    ORDER_STATUS,
    ORDER_STATUS_MAP,
    ORDER_STATUS_LOG_LABELS,
    ORDER_STATUS_DISPLAY_LABELS,
    ORDER_TYPE,
    ORDER_TYPE_MAP,
    ORDER_TYPE_LABELS,
    PAYMENT_STATUS,
    PAYMENT_STATUS_MAP,
    PAYMENT_METHOD,
    PAYMENT_METHOD_LABELS,
    PROMOTION_STATUS,
    PROMOTION_STATUS_MAP,
    KOT_STATUS,
    KOT_STATUS_MAP,
    RESERVATION_STATUS,
    USER_ROLE,
    NOTIFICATION_TYPE,
    TABLE_STATUS,
    TABLE_STATUS_MAP,
    TABLE_SECTION_MAP,
    TABLE_TYPE_MAP,
    TRANSACTION_TYPE,
    TRANSACTION_STATUS,
    REPORT_NAMES
};
