
import models from '../models/index.js';

const { AdminRole, Category, Lookup, Branch, Employee } = models;

const masterData = {
  "AdminRole": [
    {
      "Cb_AdminRole_Id": 1,
      "Cb_AdminRole_Name": "Mobile Admin",
      "Cb_AdminRole_Permissions": {
        "GlobalNavigation": [
          {
            "Access": "Y",
            "ModuleName": "Dashboard",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Menu Management",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "Approve",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Orders",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "Approve",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Reservations",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Approve",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Branches",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Customers",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Employees",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "AssignRoles",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Transactions",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "Refund",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Promotions",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Approve",
                "access": "Y"
              },
              {
                "key": "ApplyToOrder",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Roles & Access",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "AssignPermissions",
                "access": "Y"
              },
              {
                "key": "AssignRolesToEmployee",
                "access": "Y"
              },
              {
                "key": "ManageSystemRoles",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Reports",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "SalesReport",
                "access": "Y"
              },
              {
                "key": "CustomerReport",
                "access": "Y"
              },
              {
                "key": "InventoryReport",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Notifications",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "SendNow",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Audit Logs",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "Purge",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Settings",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "ManageIntegrations",
                "access": "Y"
              },
              {
                "key": "ManageAppearance",
                "access": "Y"
              }
            ]
          }
        ]
      },
      "Cb_AdminRole_CreatedBy": 0,
      "Cb_AdminRole_CreatedAt": "2026-02-03T13:04:27.098Z",
      "Cb_AdminRole_ModifiedBy": null,
      "Cb_AdminRole_ModifiedAt": null,
      "Cb_AdminRole_IsDeleted": false
    },
    {
      "Cb_AdminRole_Id": 2,
      "Cb_AdminRole_Name": "Manager",
      "Cb_AdminRole_Permissions": {
        "GlobalNavigation": [
          {
            "Access": "Y",
            "ModuleName": "Dashboard",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Menu Management",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "Approve",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Orders",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "N"
              },
              {
                "key": "Approve",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Branches",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Customers",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Employees",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "AssignRoles",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Transactions",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              },
              {
                "key": "Refund",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Promotions",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "Approve",
                "access": "N"
              },
              {
                "key": "ApplyToOrder",
                "access": "N"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Reports",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "SalesReport",
                "access": "Y"
              },
              {
                "key": "CustomerReport",
                "access": "Y"
              },
              {
                "key": "InventoryReport",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Notifications",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "SendNow",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Audit Logs",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              },
              {
                "key": "Purge",
                "access": "N"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Settings",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "ManageIntegrations",
                "access": "Y"
              },
              {
                "key": "ManageAppearance",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Table Management",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "Approve",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Kitchen Display",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              }
            ]
          }
        ]
      },
      "Cb_AdminRole_CreatedBy": 0,
      "Cb_AdminRole_CreatedAt": "2026-02-03T13:04:27.100Z",
      "Cb_AdminRole_ModifiedBy": null,
      "Cb_AdminRole_ModifiedAt": null,
      "Cb_AdminRole_IsDeleted": false
    },
    {
      "Cb_AdminRole_Id": 3,
      "Cb_AdminRole_Name": "General Manager",
      "Cb_AdminRole_Permissions": {
        "GlobalNavigation": [
          {
            "Access": "Y",
            "ModuleName": "Dashboard",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Menu Management",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              },
              {
                "key": "Approve",
                "access": "N"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Orders",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "Approve",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Branches",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Customers",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Employees",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "AssignRoles",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Transactions",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "Refund",
                "access": "N"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Promotions",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Approve",
                "access": "Y"
              },
              {
                "key": "ApplyToOrder",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Reports",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "SalesReport",
                "access": "Y"
              },
              {
                "key": "CustomerReport",
                "access": "Y"
              },
              {
                "key": "InventoryReport",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Notifications",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "SendNow",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Audit Logs",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "Purge",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Settings",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "ManageIntegrations",
                "access": "Y"
              },
              {
                "key": "ManageAppearance",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Table Management",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Approve",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Kitchen Display",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              }
            ]
          }
        ]
      },
      "Cb_AdminRole_CreatedBy": 0,
      "Cb_AdminRole_CreatedAt": "2026-02-03T13:04:27.102Z",
      "Cb_AdminRole_ModifiedBy": null,
      "Cb_AdminRole_ModifiedAt": null,
      "Cb_AdminRole_IsDeleted": false
    },
    {
      "Cb_AdminRole_Id": 4,
      "Cb_AdminRole_Name": "Web Admin",
      "Cb_AdminRole_Permissions": {
        "GlobalNavigation": [
          {
            "Access": "N",
            "ModuleName": "Dashboard",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Menu Management",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              },
              {
                "key": "Approve",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Orders",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              },
              {
                "key": "Approve",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Branches",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Customers",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Employees",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              },
              {
                "key": "AssignRoles",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Transactions",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              },
              {
                "key": "Refund",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Promotions",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "Approve",
                "access": "N"
              },
              {
                "key": "ApplyToOrder",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Reports",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              },
              {
                "key": "SalesReport",
                "access": "N"
              },
              {
                "key": "CustomerReport",
                "access": "N"
              },
              {
                "key": "InventoryReport",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Notifications",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "SendNow",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Audit Logs",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              },
              {
                "key": "Purge",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Settings",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "ManageIntegrations",
                "access": "N"
              },
              {
                "key": "ManageAppearance",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Floor View",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Chef View",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Roles & Access",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "AssignPermissions",
                "access": "N"
              },
              {
                "key": "AssignRolesToEmployee",
                "access": "N"
              },
              {
                "key": "ManageSystemRoles",
                "access": "N"
              }
            ]
          }
        ]
      },
      "Cb_AdminRole_CreatedBy": 0,
      "Cb_AdminRole_CreatedAt": "2026-02-03T13:04:27.103Z",
      "Cb_AdminRole_ModifiedBy": null,
      "Cb_AdminRole_ModifiedAt": null,
      "Cb_AdminRole_IsDeleted": false
    },
    {
      "Cb_AdminRole_Id": 5,
      "Cb_AdminRole_Name": "Admin",
      "Cb_AdminRole_Permissions": {
        "GlobalNavigation": [
          {
            "Access": "N",
            "ModuleName": "Dashboard",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Menu Management",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "Approve",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Orders",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "Approve",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Branches",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Customers",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Employees",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              },
              {
                "key": "AssignRoles",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Transactions",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              },
              {
                "key": "Refund",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Promotions",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "Approve",
                "access": "N"
              },
              {
                "key": "ApplyToOrder",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Reports",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              },
              {
                "key": "SalesReport",
                "access": "N"
              },
              {
                "key": "CustomerReport",
                "access": "N"
              },
              {
                "key": "InventoryReport",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Notifications",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "SendNow",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Audit Logs",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Export",
                "access": "N"
              },
              {
                "key": "Purge",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Settings",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "ManageIntegrations",
                "access": "N"
              },
              {
                "key": "ManageAppearance",
                "access": "N"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Table Management",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Approve",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Kitchen Display",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              }
            ]
          },
          {
            "Access": "N",
            "ModuleName": "Roles & Access",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "N"
              },
              {
                "key": "Create",
                "access": "N"
              },
              {
                "key": "Edit",
                "access": "N"
              },
              {
                "key": "Delete",
                "access": "N"
              },
              {
                "key": "AssignPermissions",
                "access": "N"
              },
              {
                "key": "AssignRolesToEmployee",
                "access": "N"
              },
              {
                "key": "ManageSystemRoles",
                "access": "N"
              }
            ]
          }
        ]
      },
      "Cb_AdminRole_CreatedBy": 0,
      "Cb_AdminRole_CreatedAt": "2026-02-03T13:04:27.103Z",
      "Cb_AdminRole_ModifiedBy": null,
      "Cb_AdminRole_ModifiedAt": null,
      "Cb_AdminRole_IsDeleted": false
    },
    {
      "Cb_AdminRole_Id": 6,
      "Cb_AdminRole_Name": "Super Admin",
      "Cb_AdminRole_Permissions": {
        "GlobalNavigation": [
          {
            "Access": "Y",
            "ModuleName": "Dashboard",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Menu Management",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "Approve",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Orders",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "Approve",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Branches",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Customers",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Employees",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "AssignRoles",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Transactions",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "Refund",
                "access": "N"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Promotions",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "Approve",
                "access": "Y"
              },
              {
                "key": "ApplyToOrder",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Reports",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "SalesReport",
                "access": "Y"
              },
              {
                "key": "CustomerReport",
                "access": "Y"
              },
              {
                "key": "InventoryReport",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Notifications",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "SendNow",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Audit Logs",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Export",
                "access": "Y"
              },
              {
                "key": "Purge",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Settings",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "ManageIntegrations",
                "access": "Y"
              },
              {
                "key": "ManageAppearance",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Floor View",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Chef View",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              }
            ]
          },
          {
            "Access": "Y",
            "ModuleName": "Roles & Access",
            "ModuleDetailAccess": [
              {
                "key": "View",
                "access": "Y"
              },
              {
                "key": "Create",
                "access": "Y"
              },
              {
                "key": "Edit",
                "access": "Y"
              },
              {
                "key": "Delete",
                "access": "Y"
              },
              {
                "key": "AssignPermissions",
                "access": "Y"
              },
              {
                "key": "AssignRolesToEmployee",
                "access": "Y"
              },
              {
                "key": "ManageSystemRoles",
                "access": "Y"
              }
            ]
          }
        ]
      },
      "Cb_AdminRole_CreatedBy": 0,
      "Cb_AdminRole_CreatedAt": "2026-02-03T13:04:27.104Z",
      "Cb_AdminRole_ModifiedBy": null,
      "Cb_AdminRole_ModifiedAt": null,
      "Cb_AdminRole_IsDeleted": false
    }
  ],
  "Category": [],
  "Lookup": [
    {
      "Cb_Lookup_Id": 1,
      "Cb_Lookup_Type": "Order_status",
      "Cb_Lookup_Value": {
        "1": "completed",
        "2": "delivered",
        "3": "preparing",
        "4": "ready",
        "5": "cancelled",
        "6": "confirmed"
      },
      "Cb_Lookup_Discription": "Order lifecycle states"
    },
    {
      "Cb_Lookup_Id": 2,
      "Cb_Lookup_Type": "Order_type",
      "Cb_Lookup_Value": {
        "1": "dine_in",
        "2": "takeaway",
        "3": "delivery"
      },
      "Cb_Lookup_Discription": "Order service types"
    },
    {
      "Cb_Lookup_Id": 3,
      "Cb_Lookup_Type": "Payment_status",
      "Cb_Lookup_Value": {
        "1": "pending",
        "2": "paid",
        "3": "failed",
        "4": "refunded"
      },
      "Cb_Lookup_Discription": "Transaction payment states"
    },
    {
      "Cb_Lookup_Id": 4,
      "Cb_Lookup_Type": "Payment_method",
      "Cb_Lookup_Value": {
        "1": "cash",
        "2": "card",
        "3": "upi",
        "4": "wallet"
      },
      "Cb_Lookup_Discription": "Payment options"
    },
    {
      "Cb_Lookup_Id": 5,
      "Cb_Lookup_Type": "Kot_status",
      "Cb_Lookup_Value": {
        "1": "new",
        "2": "preparing",
        "3": "ready",
        "4": "served",
        "5": "handed-over"
      },
      "Cb_Lookup_Discription": "KOT production status"
    },
    {
      "Cb_Lookup_Id": 6,
      "Cb_Lookup_Type": "Reservation_status",
      "Cb_Lookup_Value": {
        "1": "pending",
        "2": "confirmed",
        "3": "seated",
        "4": "completed",
        "5": "cancelled",
        "6": "no_show"
      },
      "Cb_Lookup_Discription": "Table reservation states"
    },
    {
      "Cb_Lookup_Id": 7,
      "Cb_Lookup_Type": "User_role",
      "Cb_Lookup_Value": {
        "1": "customer",
        "2": "staff"
      },
      "Cb_Lookup_Discription": "Access control roles"
    }
  ],
  "Branch": [
    {
      "Cb_Branch_Id": 2,
      "Cb_Branch_Name": "Main Branch",
      "Cb_Branch_Specialization": null,
      "Cb_Branch_Location": "City Center",
      "Cb_Branch_Address": "123 Restaurant Street",
      "Cb_Branch_Address2": null,
      "Cb_Branch_City": "Local City",
      "Cb_Branch_State": "Local State",
      "Cb_Branch_Country": null,
      "Cb_Branch_Pincode": "000000",
      "Cb_Branch_Phone": "0000000000",
      "Cb_Branch_Email": "branch2@local.com",
      "Cb_Branch_Manager": null,
      "Cb_Branch_ManagerId": null,
      "Cb_Branch_Latitude": null,
      "Cb_Branch_Longitude": null,
      "Cb_Branch_Facilities": null,
      "Cb_Branch_OpeningTime": null,
      "Cb_Branch_ClosingTime": null,
      "Cb_Branch_OperatingDays": null,
      "Cb_Branch_SeatingCapacity": null,
      "Cb_Branch_IsActive": true,
      "Cb_Branch_Image": null,
      "Cb_Branch_Status": null,
      "Cb_Branch_CreatedBy": 1,
      "Cb_Branch_CreatedAt": "2026-02-03T16:46:54.389Z",
      "Cb_Branch_ModifiedBy": null,
      "Cb_Branch_ModifiedAt": "2026-02-03T16:46:54.390Z",
      "Cb_Branch_IsDeleted": false
    }
  ],
  "Employee": [
    {
      "Cb_Employee_Id": 2,
      "Cb_Employee_UserId": null,
      "Cb_Employee_BranchId": 2,
      "Cb_Employee_Name": "Ishu Sahu",
      "Cb_Employee_Phone": "7414983279",
      "Cb_Employee_Email": "admin@local.com",
      "Cb_Employee_Designation": null,
      "Cb_Employee_Salary": null,
      "Cb_Employee_JoiningDate": "2025-12-19",
      "Cb_Employee_Status": 1,
      "Cb_Employee_CreatedBy": 1,
      "Cb_Employee_CreatedAt": "2025-12-19T00:00:00.000Z",
      "Cb_Employee_ModifiedBy": null,
      "Cb_Employee_ModifiedAt": "2026-02-03T16:46:54.409Z",
      "Cb_Employee_IsDeleted": false,
      "Cb_Employee_RoleId": 6,
      "Cb_Employee_Number": "EMP-001",
      "Cb_Employee_Department": "operations",
      "Cb_Employee_PasswordHash": "$2a$10$y4hk2NyIiv6FFk4po5l0AOSIo8bfd7uLseLxDY9ncKQ4xhW9YFVFq",
      "Cb_Employee_Address": null,
      "Cb_Employee_City": null,
      "Cb_Employee_State": null,
      "Cb_Employee_PinCode": null,
      "Cb_Employee_Preferences": {
        "City": "",
        "Notes": "nothings",
        "State": "",
        "Gender": "male",
        "Salary": "30000",
        "gender": "Male",
        "Pincode": "",
        "address": "Opposite of kajal bear bar, fhgyhjkgfvh",
        "BankDetail": {
          "Bank": "",
          "AcNumber": "",
          "IfscCode": ""
        },
        "DateOfBirth": "2025-12-01",
        "ReportingTo": "",
        "dateOfBirth": "No",
        "EmploymentType": "full-time",
        "WorkingSchedule": {
          "WeeklyOff": "sunday",
          "WorkingHour": "9:00 AM - 6:00 PM"
        },
        "EmergencyContact": {
          "Name": "Ishu sahu updated",
          "Contact": "7414983270",
          "Relation": "Siblings"
        },
        "AdditionalDetails": "nothings"
      },
      "Cb_Employee_ResetToken": null,
      "Cb_Employee_ResetTokenExpires": null
    }
  ]
};

async function seedMasterData() {
    console.log('🚀 Starting Master Data Seeding...');

    try {
        // 1. Seed Lookups
        console.log('🔍 Seeding Lookups...');
        for (const item of masterData.Lookup) {
            await Lookup.upsert(item);
        }

        // 2. Seed Admin Roles
        console.log('🎭 Seeding Admin Roles...');
        for (const item of masterData.AdminRole) {
            await AdminRole.upsert(item);
        }

        // 3. Seed Branches
        console.log('🏗️ Seeding Branches...');
        for (const item of masterData.Branch) {
            await Branch.upsert(item);
        }

        // 4. Seed Categories
        console.log('📁 Seeding Categories...');
        for (const item of masterData.Category) {
            await Category.upsert(item);
        }

        // 5. Seed Employees
        console.log('👨‍💼 Seeding Employees...');
        for (const item of masterData.Employee) {
            await Employee.upsert(item);
        }

        console.log('✨ Master Data Seeding Completed! ✨');
    } catch (error) {
        console.error('❌ Master Data Seeding Failed:', error);
        throw error;
    }
}

export default seedMasterData;
