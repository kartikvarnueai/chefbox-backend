import sequelize from '../config/database.js';
import { DataTypes, Op } from 'sequelize';

// Import core models (Public)
import UserModel from './public/user.js';
import OrderModel from './public/order.js';
import TransactionModel from './public/transaction.js';
import AuditLogModel from './public/auditLog.js';

// Import core models (Master)
import BranchModel from './master/branch.js';
import EmployeeModel from './master/employee.js';
import MenuItemModel from './public/menuItem.js';
import PromotionModel from './master/promotion.js';

// Import ChefBox schema models - Phase 1: Core Menu & Orders
import CategoryModel from './master/category.js';
import MenuItemVariantModel from './public/menuItemVariant.js';
import MenuItemAddonModel from './public/menuItemAddon.js';
import OrderItemModel from './public/orderItem.js';
import TableModel from './master/table.js';
import KOTModel from './public/kot.js';

// Import ChefBox schema models - Phase 2: Extended Features
import DriverModel from './public/driver.js';
import NotificationModel from './public/notification.js';

// Import ChefBox schema models - Phase 3: User Data
import UserAddressModel from './public/userAddress.js';
import UserFavoriteModel from './public/userFavorite.js';
import CartItemModel from './public/cartItem.js';

// Import ChefBox schema models - Phase 4: Admin & Analytics
import AdminRoleModel from './master/adminRole.js';
import RestaurantSettingsModel from './master/restaurantSettings.js';

// Import ChefBox schema models - Phase 5: Remaining models
import UserCouponUsageModel from './public/userCouponUsage.js';

import LookupModel from './master/lookup.js';

const models = {};

// Initialize models
models.User = UserModel(sequelize, DataTypes);
models.Branch = BranchModel(sequelize, DataTypes);
models.Employee = EmployeeModel(sequelize, DataTypes);
models.MenuItem = MenuItemModel(sequelize, DataTypes);
models.Order = OrderModel(sequelize, DataTypes);
models.Transaction = TransactionModel(sequelize, DataTypes);
models.Promotion = PromotionModel(sequelize, DataTypes);
models.Coupon = models.Promotion;
models.AuditLog = AuditLogModel(sequelize, DataTypes);
models.Category = CategoryModel(sequelize, DataTypes);
models.MenuItemVariant = MenuItemVariantModel(sequelize, DataTypes);
models.MenuItemAddon = MenuItemAddonModel(sequelize, DataTypes);
models.OrderItem = OrderItemModel(sequelize, DataTypes);
models.Table = TableModel(sequelize, DataTypes);
models.KOT = KOTModel(sequelize, DataTypes);
models.Driver = DriverModel(sequelize, DataTypes);
models.Notification = NotificationModel(sequelize, DataTypes);
models.UserAddress = UserAddressModel(sequelize, DataTypes);
models.UserFavorite = UserFavoriteModel(sequelize, DataTypes);
models.CartItem = CartItemModel(sequelize, DataTypes);
models.AdminRole = AdminRoleModel(sequelize, DataTypes);
models.RestaurantSettings = RestaurantSettingsModel(sequelize, DataTypes);
models.UserCouponUsage = UserCouponUsageModel(sequelize, DataTypes);
models.Lookup = LookupModel(sequelize, DataTypes);

// ========== ASSOCIATIONS ==========

// Branch associations
models.Branch.hasMany(models.Employee, { foreignKey: 'BranchId' });
models.Employee.belongsTo(models.Branch, { foreignKey: 'BranchId' });
models.Branch.belongsTo(models.Employee, { foreignKey: 'ManagerId', as: 'ManagerProfile', constraints: false });
models.Branch.hasMany(models.Table, { foreignKey: 'BranchId', as: 'Tables' });
models.Table.belongsTo(models.Branch, { foreignKey: 'BranchId' });

// User associations
models.User.hasMany(models.Order, { foreignKey: 'CustomerId', as: 'Orders' });
models.Order.belongsTo(models.User, { foreignKey: 'CustomerId', as: 'Customer' });
models.User.hasMany(models.UserAddress, { foreignKey: 'UserId' });
models.UserAddress.belongsTo(models.User, { foreignKey: 'UserId' });
models.User.hasMany(models.Notification, { foreignKey: 'UserId' });
models.Notification.belongsTo(models.User, { foreignKey: 'UserId' });
models.User.hasMany(models.CartItem, { foreignKey: 'UserId' });
models.CartItem.belongsTo(models.User, { foreignKey: 'UserId' });

// Branch has many Orders
models.Branch.hasMany(models.Order, { foreignKey: 'BranchId' });
models.Order.belongsTo(models.Branch, { foreignKey: 'BranchId' });

// Menu associations
models.Category.hasMany(models.MenuItem, { foreignKey: 'CategoryId', as: 'MenuItems' });
models.MenuItem.belongsTo(models.Category, { foreignKey: 'CategoryId', as: 'MenuCategory' });
models.MenuItem.hasMany(models.MenuItemVariant, { foreignKey: 'MenuItemId' });
models.MenuItemVariant.belongsTo(models.MenuItem, { foreignKey: 'MenuItemId' });
models.MenuItem.hasMany(models.MenuItemAddon, { foreignKey: 'MenuItemId' });
models.MenuItemAddon.belongsTo(models.MenuItem, { foreignKey: 'MenuItemId' });

// Order associations
models.Order.hasMany(models.OrderItem, { foreignKey: 'OrderId' });
models.OrderItem.belongsTo(models.Order, { foreignKey: 'OrderId' });
models.OrderItem.belongsTo(models.MenuItem, { foreignKey: 'MenuItemId' });
models.MenuItem.hasMany(models.OrderItem, { foreignKey: 'MenuItemId' });
models.Order.belongsTo(models.Driver, { foreignKey: 'DriverId' });
models.Driver.hasMany(models.Order, { foreignKey: 'DriverId' });
models.Order.belongsTo(models.Promotion, { foreignKey: 'PromotionId' });
models.Promotion.hasMany(models.Order, { foreignKey: 'PromotionId' });

// Table associations
models.Table.hasMany(models.Order, { foreignKey: 'TableId' });
models.Order.belongsTo(models.Table, { foreignKey: 'TableId' });

// KOT associations
models.Order.hasMany(models.KOT, { foreignKey: 'OrderId' });
models.KOT.belongsTo(models.Order, { foreignKey: 'OrderId' });
models.KOT.hasMany(models.OrderItem, { foreignKey: 'KOTId' });
models.OrderItem.belongsTo(models.KOT, { foreignKey: 'KOTId' });

// Transaction associations
models.Transaction.belongsTo(models.Order, { foreignKey: 'OrderId' });
models.Order.hasOne(models.Transaction, { foreignKey: 'OrderId' });
models.User.hasMany(models.Transaction, { foreignKey: 'UserId', as: 'Transactions' });
models.Transaction.belongsTo(models.User, { foreignKey: 'UserId', as: 'User' });

// Favorites & Cart
// models.User.belongsToMany(models.MenuItem, { through: models.UserFavorite, foreignKey: 'UserId', as: 'FavoriteItems' });
// models.MenuItem.belongsToMany(models.User, { through: models.UserFavorite, foreignKey: 'MenuItemId', as: 'FavoritedBy' });
models.CartItem.belongsTo(models.MenuItem, { foreignKey: 'MenuItemId' });
models.MenuItem.hasMany(models.CartItem, { foreignKey: 'MenuItemId' });
models.CartItem.belongsTo(models.MenuItemVariant, { foreignKey: 'VariantId' });
models.MenuItemVariant.hasMany(models.CartItem, { foreignKey: 'VariantId' });

// Coupon Usage associations
models.User.hasMany(models.UserCouponUsage, { foreignKey: 'UserId' });
models.UserCouponUsage.belongsTo(models.User, { foreignKey: 'UserId' });
models.Order.hasMany(models.UserCouponUsage, { foreignKey: 'OrderId' });
models.UserCouponUsage.belongsTo(models.Order, { foreignKey: 'OrderId' });

// Audit Log associations
models.User.hasMany(models.AuditLog, { foreignKey: 'UserId' });
models.AuditLog.belongsTo(models.User, { foreignKey: 'UserId' });
models.Employee.hasMany(models.AuditLog, { foreignKey: 'EmployeeId' });
models.AuditLog.belongsTo(models.Employee, { foreignKey: 'EmployeeId' });

// Reservation associations
// models.Reservation.belongsTo(models.User, { foreignKey: 'UserId', as: 'User' });
// models.User.hasMany(models.Reservation, { foreignKey: 'UserId' });
// models.Reservation.belongsTo(models.Table, { foreignKey: 'TableId' });
// models.Table.hasMany(models.Reservation, { foreignKey: 'TableId' });

// AdminRole associations
models.Employee.belongsTo(models.AdminRole, { foreignKey: 'RoleId', as: 'AdminRole' });
models.AdminRole.hasMany(models.Employee, { foreignKey: 'RoleId', as: 'Employees' });

// Export
models.sequelize = sequelize;
models.Sequelize = { Op };

export default models;

