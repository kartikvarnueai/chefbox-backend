import ExcelJS from 'exceljs';
import { generateExcelTemplate } from '../utils/excelGenerator.js';
import { validators } from '../utils/importValidators.js';
import models from '../models/index.js';

const { MenuItem, Promotion, Category, sequelize } = models;

// --- Template Configs ---
const TEMPLATE_CONFIGS = {
    'menu-items': {
        columns: [
            { header: 'Name *', key: 'Name', width: 25 },
            { header: 'Category *', key: 'Category', width: 18, validation: { type: 'list' } },
            { header: 'Price *', key: 'Price', width: 12 },
            { header: 'Discount Price', key: 'Discount Price', width: 14 },
            { header: 'Description', key: 'Description', width: 35 },
            { header: 'Is Veg *', key: 'Is Veg', width: 10, validation: { type: 'list', options: ['Yes', 'No'] } },
            { header: 'Spicy Level', key: 'Spicy Level', width: 12, validation: { type: 'list', options: ['None', 'Mild', 'Medium', 'Hot', 'Extra Hot'] } },
            { header: 'Is Available', key: 'Is Available', width: 12, validation: { type: 'list', options: ['Yes', 'No'] } },
            { header: 'Is Featured', key: 'Is Featured', width: 12, validation: { type: 'list', options: ['Yes', 'No'] } },
            { header: 'Prep Time (mins)', key: 'Prep Time', width: 16 },
            { header: 'Tags', key: 'Tags', width: 25 },
            { header: 'Branches', key: 'Branches', width: 30, validation: { type: 'list', showErrorMessage: false } } // Permissive Dropdown for Multiselect
        ],
        getLookups: async () => {
            const cats = await Category.findAll({ attributes: ['Name'] });
            const branches = await models.Branch.findAll({ attributes: ['Name'] });
            return {
                'Category': cats.map(c => c.Name),
                'Branches': branches.map(b => b.Name)
            };
        },
        sampleData: [
            {
                'Name': 'Classic Margherita Pizza',
                'Category': 'Snacks',
                'Price': 500,
                'Discount Price': '',
                'Description': 'Fresh basil, mozzarella, and tomato sauce.',
                'Is Veg': 'Yes',
                'Spicy Level': 'None',
                'Is Available': 'Yes',
                'Is Featured': 'Yes',
                'Prep Time': 15,
                'Tags': 'Bestseller, Pizza',
                'Branches': 'Nagpur Foods'
            },
            {
                'Name': 'Spicy Chicken Wings',
                'Category': 'Main Course',
                'Price': 449,
                'Discount Price': '',
                'Description': 'Crispy wings tossed in hot buffalo sauce.',
                'Is Veg': 'No',
                'Spicy Level': 'Hot',
                'Is Available': 'Yes',
                'Is Featured': 'No',
                'Prep Time': 20,
                'Tags': 'Spicy, Appetizer',
                'Branches': 'Nagpur Foods, Hyderabad'
            }
        ]
    },
    'promotions': {
        columns: [
            { header: 'Title *', key: 'Title', width: 25 },
            { header: 'Code *', key: 'Code', width: 15 },
            { header: 'Description', key: 'Description', width: 35 },
            { header: 'Discount *', key: 'Discount', width: 10 },
            { header: 'Is Percent *', key: 'Is Percent', width: 12, validation: { type: 'list', options: ['Yes', 'No'] } },
            { header: 'Min Order Value', key: 'Min Order', width: 16 },
            { header: 'Max Discount Cap', key: 'Max Discount', width: 16 },
            { header: 'Valid From *', key: 'Valid From', width: 20 },
            { header: 'Valid Until *', key: 'Valid Till', width: 20 },
            { header: 'Total Usage Limit', key: 'Usage Limit', width: 16 },
            { header: 'Usage Per Customer', key: 'Max Usage Per User', width: 18 },
            { header: 'Applicable To', key: 'Applicable To', width: 25, validation: { type: 'list', showErrorMessage: false } }, // dine-in, takeaway, delivery
            { header: 'Branches', key: 'Branches', width: 30, validation: { type: 'list', showErrorMessage: false } },
            { header: 'Categories', key: 'Categories', width: 30, validation: { type: 'list', showErrorMessage: false } },
            { header: 'Is Active *', key: 'Is Active', width: 10, validation: { type: 'list', options: ['Yes', 'No'] } }
        ],
        getLookups: async () => {
            const cats = await Category.findAll({ attributes: ['Name'] });
            const branches = await models.Branch.findAll({ attributes: ['Name'] });
            return {
                'Categories': cats.map(c => c.Name),
                'Branches': branches.map(b => b.Name),
                'Applicable To': ['dine-in', 'takeaway', 'delivery'],
                'Is Percent': ['Yes', 'No'],
                'Is Active': ['Yes', 'No']
            };
        },
        sampleData: [
            {
                'Title': 'Grand Opening Special',
                'Code': 'WELCOME50',
                'Description': 'Get 50% off on your first order!',
                'Discount': 50,
                'Is Percent': 'Yes',
                'Min Order': 200,
                'Max Discount': 100,
                'Valid From': '2026-01-01 00:00',
                'Valid Till': '2026-12-31 23:59',
                'Usage Limit': 1000,
                'Max Usage Per User': 1,
                'Applicable To': 'dine-in, delivery',
                'Branches': 'Nagpur Foods',
                'Categories': 'Main Course, Snacks',
                'Is Active': 'Yes'
            },
            {
                'Title': 'Happy Hours',
                'Code': 'HAPPY20',
                'Description': 'Flat $20 off on all snacks.',
                'Discount': 20,
                'Is Percent': 'No',
                'Min Order': 100,
                'Max Discount': '',
                'Valid From': '2026-01-15 17:00',
                'Valid Till': '2026-01-15 20:00',
                'Usage Limit': '',
                'Max Usage Per User': '',
                'Applicable To': 'takeaway',
                'Branches': '',
                'Categories': 'Snacks',
                'Is Active': 'Yes'
            }
        ]
    },
    'customers': {
        columns: [
            { header: 'Name *', key: 'Name', width: 25 },
            { header: 'Email *', key: 'Email', width: 30 },
            { header: 'Phone *', key: 'Phone', width: 20 }
        ],
        getLookups: async () => {
            return {};
        },
        sampleData: [
            {
                'Name': 'John Doe',
                'Email': 'john@example.com',
                'Phone': '9876543210'
            },
            {
                'Name': 'Jane Smith',
                'Email': 'jane@example.com',
                'Phone': '9898989898'
            }
        ]
    },
    'employees': {
        columns: [
            { header: 'Name *', key: 'Name', width: 25 },
            { header: 'Email *', key: 'Email', width: 30 },
            { header: 'Phone', key: 'Phone', width: 20 },
            { header: 'Role *', key: 'Role', width: 15, validation: { type: 'list' } },
            { header: 'Department', key: 'Department', width: 18 },
            { header: 'Join Date', key: 'Join Date', width: 15 },
            { header: 'Status', key: 'Status', width: 12, validation: { type: 'list', options: ['Active', 'Inactive', 'On Leave', 'Terminated'] } },
            { header: 'Branches', key: 'Branches', width: 30, validation: { type: 'list', showErrorMessage: false } }
        ],
        getLookups: async () => {
            const roles = await models.AdminRole.findAll({ attributes: ['Name'] });
            const branches = await models.Branch.findAll({ attributes: ['Name'] });
            return {
                'Role': roles.map(r => r.Name),
                'Branches': branches.map(b => b.Name),
                'Status': ['Active', 'Inactive', 'On Leave', 'Terminated']
            };
        },
        sampleData: [
            {
                'Name': 'John Smith',
                'Email': 'john.smith@restaurant.com',
                'Phone': '9123456789',
                'Role': 'Manager',
                'Department': 'Management',
                'Join Date': '2026-01-01',
                'Status': 'Active',
                'Branches': 'Nagpur Foods'
            },
            {
                'Name': 'Lisa Ray',
                'Email': 'lisa.ray@restaurant.com',
                'Role': 'Chef',
                'Department': 'Kitchen',
                'Status': 'Pending',
                'Branches': 'Hyderabad'
            }
        ]
    },
    'branches': {
        columns: [
            { header: 'Branch Name *', key: 'Branch', width: 25 },
            { header: 'Manager', key: 'Employee', width: 25 },
            { header: 'Specialization', key: 'Specialization', width: 25 },
            { header: 'Address Line 1', key: 'Address', width: 30 },
            { header: 'Address Line 2', key: 'Address2', width: 30 },
            { header: 'City', key: 'City', width: 15 },
            { header: 'State', key: 'State', width: 15 },
            { header: 'Country', key: 'Country', width: 15 },
            { header: 'Pincode', key: 'Pincode', width: 10 },
            { header: 'Phone Number', key: 'Phone', width: 20 },
            { header: 'Email', key: 'Email', width: 25 },
            { header: 'Opening Time', key: 'Opening Time', width: 15 },
            { header: 'Closing Time', key: 'Closing Time', width: 15 },
            { header: 'Facilities', key: 'Facilities', width: 30 },
            { header: 'Table Number', key: 'Table Number', width: 15 },
            { header: 'Table Capacity', key: 'Table Capacity', width: 15 },
            { header: 'Table Type', key: 'Table Type', width: 15, validation: { type: 'list', options: ['Standard', 'VIP', 'Booth', 'Outdoor'] } },
            { header: 'Status', key: 'Status', width: 12, validation: { type: 'list', options: ['Pending', 'Submitted'] } },
            { header: 'Is Active', key: 'Is Active', width: 12, validation: { type: 'list', options: ['Active', 'Inactive'] } }
        ],
        getLookups: async () => {
            return {
                'Status': ['Pending', 'Submitted'],
                'Is Active': ['Active', 'Inactive'],
                'Table Type': ['Standard', 'VIP', 'Booth', 'Outdoor']
            };
        },
        sampleData: [
            {
                'Branch': 'Nagpur West',
                'Employee': 'Rahul Sharma',
                'Specialization': 'Fine Dine',
                'Address': 'Dharampeth Main Road',
                'Address2': 'Near Coffee House',
                'City': 'Nagpur',
                'State': 'Maharashtra',
                'Country': 'India',
                'Pincode': '440010',
                'Phone': '9876543210',
                'Email': 'west@restaurant.com',
                'Opening Time': '11:00 AM',
                'Closing Time': '11:00 PM',
                'Facilities': 'Wifi, AC, Parking',
                'Table Number': 'T-01',
                'Table Capacity': 4,
                'Table Type': 'Standard',
                'Status': 'Submitted',
                'Is Active': 'Active'
            },
            {
                'Branch': 'Nagpur West',
                'Table Number': 'T-02',
                'Table Capacity': 2,
                'Table Type': 'VIP',
                'Status': 'Submitted',
                'Is Active': 'Active'
            }
        ]
    }
};

// --- Controller Methods ---

export const downloadTemplate = async (req, res) => {
    try {
        const { module } = req.params;
        const config = TEMPLATE_CONFIGS[module];

        if (!config) {
            return res.status(404).json({ message: "Module not supported" });
        }

        const lookups = await config.getLookups();
        const sampleData = config.sampleData || [];
        const buffer = await generateExcelTemplate(config.columns, lookups, sampleData);

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=${module}_template.xlsx`);
        res.send(buffer);

    } catch (error) {
        console.error("Template Error:", error);
        res.status(500).json({ message: "An internal server error occurred." });
    }
};

export const validateImport = async (req, res) => {
    try {
        const { module } = req.params;

        if (!req.file) {
            return res.status(400).json({ message: "No file uploaded" });
        }

        // 1. Parse Excel
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(req.file.buffer);
        const sheet = workbook.getWorksheet(1); // First sheet

        if (!sheet) {
            return res.status(400).json({ message: "Invalid Excel file" });
        }

        // 2. Extract Data
        // Assume Header is Row 1
        const headers = {};
        sheet.getRow(1).eachCell((cell, colNumber) => {
            headers[colNumber] = cell.value;
        });

        const rows = [];
        sheet.eachRow((row, rowNumber) => {
            if (rowNumber === 1) return; // Skip header
            const rowData = {};
            row.eachCell((cell, colNumber) => {
                const header = headers[colNumber];
                if (header) {
                    // ExcelJS cell.value might be object for hyperlinks, etc.
                    rowData[header] = cell.text || cell.value;
                }
            });
            rows.push(rowData);
        });

        // 3. Validate
        const validatorFn = validators[module];
        if (!validatorFn) {
            return res.status(400).json({ message: "No validator for this module" });
        }

        const result = await validatorFn(rows);
        res.json(result);

    } catch (error) {
        res.status(500).json({ message: "Validation failed" });
    }
};

export const validateData = async (req, res) => {
    try {
        const { module } = req.params;
        const { data } = req.body; // Array of objects

        if (!data || !Array.isArray(data)) {
            return res.status(400).json({ message: "No data provided" });
        }

        const validatorFn = validators[module];
        if (!validatorFn) {
            return res.status(400).json({ message: "No validator for this module" });
        }

        const result = await validatorFn(data);
        res.json(result);

    } catch (error) {
        console.error("JSON Validation Error:", error);
        res.status(500).json({ message: "An internal server error occurred." });
    }
};

export const commitImport = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { module } = req.params;
        const { data } = req.body; // Array of resolved data

        if (!data || !Array.isArray(data) || data.length === 0) {
            return res.status(400).json({ message: "No data to commit" });
        }

        let result;
        if (module === 'menu-items') {
            result = await MenuItem.bulkCreate(data, { transaction: t, validate: true });
        } else if (module === 'promotions') {
            result = await Promotion.bulkCreate(data, { transaction: t, validate: true });
        } else if (module === 'customers') {
            // Add default password for bulk imported users
            const usersWithPassword = data.map(u => ({
                ...u,
                PasswordHash: '$2b$10$defaultHashValueForImportedUsers123', // In real app, generate random or send invite
                Role: 'customer',
                IsActive: true
            }));
            result = await models.User.bulkCreate(usersWithPassword, { transaction: t, validate: true });
        } else if (module === 'employees') {
            // Add default password for bulk imported employees
            const employeesWithPassword = data.map(e => ({
                ...e,
                PasswordHash: '$2b$10$defaultHashValueForImportedEmployees123', // In real app, generate random or send invite
                Status: e.Status || 'Active'
            }));
            result = await models.Employee.bulkCreate(employeesWithPassword, { transaction: t, validate: true });
        } else if (module === 'branches') {
            // Special handling for Branches + Tables
            // Data is rows where branch info might repeat
            const branchMap = new Map();
            data.forEach(row => {
                if (!branchMap.has(row.Name)) {
                    branchMap.set(row.Name, {
                        branchData: {
                            Name: row.Name,
                            Specialization: row.Specialization,
                            Address: row.Address,
                            Address2: row.Address2,
                            City: row.City,
                            State: row.State,
                            Country: row.Country,
                            Pincode: row.Pincode,
                            Phone: row.Phone,
                            Email: row.Email,
                            Manager: row.Manager,
                            ManagerRole: row.ManagerRole,
                            Facilities: row.Facilities,
                            OpeningTime: row.OpeningTime,
                            ClosingTime: row.ClosingTime,
                            IsActive: row.IsActive,
                            Status: row.Status || 'Submitted'
                        },
                        tables: []
                    });
                }
                if (row.TableNumber) {
                    branchMap.get(row.Name).tables.push({
                        TableNumber: row.TableNumber,
                        SeatingCapacity: row.TableSeatingCapacity || 4,
                        TableType: row.TableType || 'Standard',
                        Status: 'empty',
                        IsActive: true
                    });
                }
            });

            const createdBranches = [];
            for (const [name, info] of branchMap.entries()) {
                // Upsert branch
                const [branch] = await models.Branch.upsert(info.branchData, { transaction: t, returning: true });
                createdBranches.push(branch);

                // Create Tables
                if (info.tables.length > 0) {
                    const tablesToCreate = info.tables.map(tbl => ({
                        ...tbl,
                        BranchId: branch.Id || branch.id
                    }));
                    // For tables, we might want to skip if TableNumber exists for this branch, or just bulkCreate
                    // Better to delete old tables or update? Usually import is additive or destructive.
                    // Let's go with additive for now or upsert if TableNumber is unique per branch.
                    await models.Table.bulkCreate(tablesToCreate, {
                        transaction: t,
                        updateOnDuplicate: ['SeatingCapacity', 'TableType', 'IsActive'] // Upsert based on TableNumber? 
                    });
                }
            }
            result = createdBranches;
        } else {
            throw new Error("Module not supported for commit");
        }

        await t.commit();
        res.json({ success: true, count: result.length, message: `Successfully imported ${result.length} records.` });

    } catch (error) {
        await t.rollback();
        console.error("Commit Error:", error);
        res.status(500).json({ message: "An internal server error occurred during commit." });
    }
};
