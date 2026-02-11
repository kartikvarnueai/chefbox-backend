import models from '../models/index.js';
import { Op } from 'sequelize';

const { Category, Branch, AdminRole: Role } = models;

// Helper: Normalize boolean "Yes"/"No"
const parseBoolean = (val) => {
    if (!val) return false;
    const s = String(val).toLowerCase().trim();
    return s === 'yes' || s === 'true' || s === '1';
};

// Helper: Parse Delimited String
const parseList = (val) => {
    if (!val) return [];
    return String(val).split(',').map(s => s.trim()).filter(Boolean);
};

// --- Menu Items Validator ---
export const validateMenuItems = async (rows) => {
    // Pre-fetch all Categories and Branches to avoid N+1
    const categories = await Category.findAll({ attributes: ['Id', 'Name'] });
    const catMap = new Map(categories.map(c => [c.Name.toLowerCase(), c.Id]));

    const branches = await Branch.findAll({ attributes: ['Id', 'Name'] });
    const branchMap = new Map(branches.map(b => [b.Name.toLowerCase(), b.Id]));

    const validRows = [];
    const errorRows = [];

    for (const [index, row] of rows.entries()) {
        const rowNum = index + 2; // Header is row 1, sample data starts row 2
        const errors = [];
        const resolvedData = {};

        // 1. Required Fields
        const name = row['Name *']?.toString().trim() || row['Name']?.toString().trim();
        if (!name) errors.push("Name is required");
        resolvedData.Name = name;

        const price = parseFloat(row['Price *'] || row['Price']) || 0;
        if (price <= 0) errors.push("Price must be > 0");
        resolvedData.Price = price;

        // Discount Price (Optional)
        // Discount Price (Optional)
        const discountPrice = parseFloat(row['Discount Price']) || null;
        resolvedData.DiscountPrice = discountPrice;

        // Description
        resolvedData.Description = row['Description']?.toString() || '';

        // 2. Boolean Fields
        resolvedData.IsVeg = parseBoolean(row['Is Veg *'] || row['Is Veg']);
        resolvedData.IsAvailable = parseBoolean(row['Is Available'] ?? 'Yes');
        resolvedData.IsFeatured = parseBoolean(row['Is Featured'] ?? 'No');

        // 3. Spicy Level Mapping
        const spicyLevel = row['Spicy Level']?.toString().trim().toLowerCase() || 'none';
        const spicyLevelMap = {
            'none': 0,
            'mild': 1,
            'medium': 2,
            'hot': 3,
            'extra hot': 4,
            'extra_hot': 4
        };
        if (spicyLevelMap[spicyLevel] === undefined) {
            errors.push(`Invalid Spicy Level '${spicyLevel}'`);
        }
        resolvedData.SpicyLevel = spicyLevelMap[spicyLevel] || 0;

        // 4. Prep Time Formatting (Mins -> HH:mm:ss)
        const prepTimeMins = parseInt(row['Prep Time (mins)'] || row['Prep Time']) || 0;
        const hours = Math.floor(prepTimeMins / 60);
        const mins = prepTimeMins % 60;
        resolvedData.PrepTime = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:00`;

        // 5. Tags (comma-separated validation handled by model potentially, but here assume array)
        // Model expects JSONB array of strings
        resolvedData.Tags = parseList(row['Tags']);

        // 6. Category Resolution
        const catName = (row['Category *'] || row['Category'])?.toString().trim();
        if (!catName) {
            errors.push("Category is required");
        } else {
            const catId = catMap.get(catName.toLowerCase());
            if (!catId) {
                const availableCats = categories.map(c => c.Name).join(', ');
                errors.push(`Category '${catName}' not found. Valid: ${availableCats}`);
            } else {
                resolvedData.CategoryId = catId;
                resolvedData.Category = catName; // For legacy field if needed
            }
        }

        // 7. Branches Resolution (comma-separated)
        const branchesStr = row['Branches']?.toString().trim() || '';
        if (branchesStr) {
            const branchNames = parseList(branchesStr);
            const branchIds = [];
            for (const bName of branchNames) {
                const bId = branchMap.get(bName.toLowerCase());
                if (!bId) {
                    // Check partial match or just report error
                    const availableBranches = branches.map(b => b.Name).join(', ');
                    errors.push(`Branch '${bName}' not found.`);
                } else {
                    branchIds.push(bId);
                }
            }
            resolvedData.BranchIds = branchIds;
        } else {
            resolvedData.BranchIds = [];
        }

        // 8. Status Mapping
        resolvedData.Status = 1; // Default to Active (1) for import

        if (errors.length > 0) {
            errorRows.push({ rowNumber: rowNum, errors, originalData: row });
        } else {
            validRows.push({ ...resolvedData, originalData: row });
        }
    }

    return { validRows, errorRows };
};

// --- Promotions Validator ---
export const validatePromotions = async (rows) => {
    // Lookups
    const branches = await Branch.findAll({ attributes: ['Id', 'Name'] });
    const branchMap = new Map(branches.map(b => [b.Name.toLowerCase(), b.Id]));

    const categories = await Category.findAll({ attributes: ['Id', 'Name'] });
    const catMap = new Map(categories.map(c => [c.Name.toLowerCase(), c.Id]));

    const validRows = [];
    const errorRows = [];

    // Track Codes *within* file to find duplicates
    const fileCodes = new Set();

    for (const [index, row] of rows.entries()) {
        const rowNum = index + 2;
        const errors = [];
        const resolvedData = {};

        // 1. Basic Info
        const title = (row['Title *'] || row['Title'])?.toString().trim();
        const code = (row['Code *'] || row['Code'])?.toString().trim().toUpperCase();
        resolvedData.Description = row['Description']?.toString() || '';

        if (!title) errors.push("Title is required");
        resolvedData.Title = title;

        if (!code) {
            errors.push("Code is required");
        } else {
            if (fileCodes.has(code)) {
                errors.push(`Duplicate Code '${code}' in this file`);
            }
            fileCodes.add(code);
            resolvedData.Code = code;
        }

        // 2. Discount Config
        const discount = parseFloat(row['Discount *'] || row['Discount']) || 0;
        if (discount <= 0) errors.push("Discount must be > 0");
        resolvedData.Discount = discount;

        const isPercent = parseBoolean(row['Is Percent *'] || row['Is Percent'] || 'No');
        resolvedData.IsPercent = isPercent;
        if (isPercent && discount > 100) errors.push("Percentage discount cannot exceed 100");

        resolvedData.MinOrder = parseFloat(row['Min Order Value'] || row['Min Order']) || 0;
        resolvedData.MaxDiscount = parseFloat(row['Max Discount Cap'] || row['Max Discount']) || 0;

        // 3. Validity Period
        // ExcelJS might return dynamic date objects or strings
        const validFromRaw = row['Valid From *'] || row['Valid From'];
        const validTillRaw = row['Valid Until *'] || row['Valid Until'] || row['Valid Till'];

        const validFrom = validFromRaw ? new Date(validFromRaw) : null;
        const validTill = validTillRaw ? new Date(validTillRaw) : null;

        if (!validFrom || isNaN(validFrom.getTime())) {
            errors.push("Invalid 'Valid From' date");
        } else {
            resolvedData.ValidFrom = validFrom;
        }

        if (!validTill || isNaN(validTill.getTime())) {
            errors.push("Invalid 'Valid Until' date");
        } else {
            resolvedData.ValidTill = validTill;
        }

        if (validFrom && validTill && !isNaN(validFrom.getTime()) && !isNaN(validTill.getTime())) {
            if (validTill <= validFrom) errors.push("'Valid Until' must be after 'Valid From'");
        }

        // 4. Usage Limits
        resolvedData.UsageLimit = parseInt(row['Total Usage Limit'] || row['Usage Limit']) || null;
        resolvedData.MaxUsagePerUser = parseInt(row['Usage Per Customer'] || row['Max Usage Per User']) || 1;

        // 5. Applicability (JSON fields)
        // Applicable To (dine-in, takeaway, delivery)
        const apps = parseList(row['Applicable To']);
        const validApps = ['dine-in', 'takeaway', 'delivery'];
        const filteredApps = apps.filter(a => {
            if (!validApps.includes(a.toLowerCase())) {
                errors.push(`Invalid Order Type '${a}'`);
                return false;
            }
            return true;
        }).map(a => a.toLowerCase());
        resolvedData.ApplicableTo = filteredApps;

        // Branches Resolution (comma-separated)
        const branchNames = parseList(row['Branches']);
        const branchNamesResolved = [];
        for (const bName of branchNames) {
            const bId = branchMap.has(bName.toLowerCase());
            if (!bId) {
                errors.push(`Branch '${bName}' not found`);
            } else {
                branchNamesResolved.push(bName); // We store names or IDs? Model said JSON, AddPromotion sent names.
            }
        }
        resolvedData.Branches = branchNamesResolved;

        // Categories Resolution (comma-separated)
        const catNames = parseList(row['Categories']);
        const catNamesResolved = [];
        for (const cName of catNames) {
            const cId = catMap.has(cName.toLowerCase());
            if (!cId) {
                errors.push(`Category '${cName}' not found`);
            } else {
                catNamesResolved.push(cName);
            }
        }
        resolvedData.Categories = catNamesResolved;

        // 6. Status Mapping
        const promoActive = parseBoolean(row['Is Active *'] || row['Is Active'] || 'Yes');
        resolvedData.Status = promoActive ? 1 : 0; // Mapping to PROMOTION_STATUS (1=Active, 0=Inactive)
        resolvedData.IsActive = promoActive; // Legacy/Boolean field

        if (errors.length > 0) {
            errorRows.push({ rowNumber: rowNum, errors, originalData: row });
        } else {
            validRows.push({ ...resolvedData, originalData: row });
        }
    }

    return { validRows, errorRows };
};

// --- Customers Validator ---
export const validateCustomers = async (rows) => {
    // Check for duplicate emails/phones within the file
    const fileEmails = new Set();
    const filePhones = new Set();

    // Check for existing users in DB to prevent duplicates
    // Fetch all existing emails and phones (optimization: could be heavy if millions of users, better to query specifically or use bloom filter, but here simple findAll)
    const { User } = models;
    const existingUsers = await User.findAll({ attributes: ['Email', 'Phone'] });
    const dbEmails = new Set(existingUsers.map(u => u.Email?.toLowerCase()).filter(Boolean));
    const dbPhones = new Set(existingUsers.map(u => u.Phone).filter(Boolean));

    const validRows = [];
    const errorRows = [];

    for (const [index, row] of rows.entries()) {
        const rowNum = index + 2;
        const errors = [];
        const resolvedData = {};

        // 1. Name
        const name = (row['Name *'] || row['Name'])?.toString().trim();
        if (!name) errors.push("Name is required");
        resolvedData.Name = name;

        // 2. Email
        const email = (row['Email *'] || row['Email'])?.toString().trim().toLowerCase();
        if (!email) {
            errors.push("Email is required");
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.push("Invalid Email format");
        } else {
            if (fileEmails.has(email)) {
                errors.push(`Duplicate Email '${email}' in file`);
            } else if (dbEmails.has(email)) {
                errors.push(`Email '${email}' already exists in system`);
            }
            fileEmails.add(email);
            resolvedData.Email = email;
        }

        // 3. Phone
        const phone = (row['Phone *'] || row['Phone'])?.toString().trim();
        if (!phone) {
            errors.push("Phone is required");
        } else {
            if (filePhones.has(phone)) {
                errors.push(`Duplicate Phone '${phone}' in file`);
            } else if (dbPhones.has(phone)) {
                errors.push(`Phone '${phone}' already exists in system`);
            }
            filePhones.add(phone);
            resolvedData.Phone = phone;
        }

        // Fixed Defaults
        resolvedData.Role = 1; // CUSTOMER (Fixed to integer ID from constants)
        resolvedData.IsActive = true;
        // Password logic handled in controller/hooks, but we need a placeholder if model requires it immediately? 
        // We'll handle it in controller or here. Let's set a random temp one here or keep it for controller.
        // Controller bulkCreate usually needs all non-null fields. 
        // User model: PasswordHash is allowNull: false.
        // We will generate a default one here or in commit. Let's do it in commit for security/consistency.
        // But unresolvedData needs to pass validation.

        if (errors.length > 0) {
            errorRows.push({ rowNumber: rowNum, errors, originalData: row });
        } else {
            validRows.push({ ...resolvedData, originalData: row });
        }
    }

    return { validRows, errorRows };
};



// --- Employees Validator ---
export const validateEmployees = async (rows) => {
    const { Employee, AdminRole, Branch } = models;

    // Lookups
    const roles = await AdminRole.findAll({ attributes: ['Id', 'Name'] });
    const roleMap = new Map(roles.map(r => [r.Name.toLowerCase(), r.Id]));

    const branches = await Branch.findAll({ attributes: ['Id', 'Name'] });
    const branchMap = new Map(branches.map(b => [b.Name.toLowerCase(), b.Id]));

    // Existing data for uniqueness check
    const existingEmployees = await Employee.findAll({ attributes: ['Email', 'Phone'] });
    const dbEmails = new Set(existingEmployees.map(e => e.Email?.toLowerCase()).filter(Boolean));
    const dbPhones = new Set(existingEmployees.map(e => e.Phone).filter(Boolean));

    const fileEmails = new Set();
    const filePhones = new Set();

    const validRows = [];
    const errorRows = [];

    for (const [index, row] of rows.entries()) {
        const rowNum = index + 2;
        const errors = [];
        const resolvedData = {};

        // 1. Name
        const name = (row['Name *'] || row['Name'])?.toString().trim();
        if (!name) errors.push("Name is required");
        resolvedData.Name = name;

        // 2. Email
        const email = (row['Email *'] || row['Email'])?.toString().trim().toLowerCase();
        if (!email) {
            errors.push("Email is required");
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            errors.push("Invalid Email format");
        } else if (fileEmails.has(email) || dbEmails.has(email)) {
            errors.push(`Duplicate Email '${email}'`);
        } else {
            fileEmails.add(email);
            resolvedData.Email = email;
        }



        // 4. Phone
        const phone = (row['Phone'] || row['Phone'])?.toString().trim();
        if (phone) {
            if (filePhones.has(phone) || dbPhones.has(phone)) {
                errors.push(`Duplicate Phone '${phone}'`);
            } else {
                filePhones.add(phone);
                resolvedData.Phone = phone;
            }
        }

        // 5. Role Resolution
        const roleName = (row['Role *'] || row['Role'])?.toString().trim();
        if (!roleName) {
            errors.push("Role is required");
        } else {
            const roleId = roleMap.get(roleName.toLowerCase());
            if (!roleId) {
                errors.push(`Role '${roleName}' not found`);
            } else {
                resolvedData.RoleId = roleId;
                resolvedData.Role = roleName; // Keep name for display
            }
        }

        // 6. Branch Resolution
        const branchNames = parseList(row['Branches']);
        const branchIds = [];
        for (const bName of branchNames) {
            const bId = branchMap.get(bName.toLowerCase());
            if (!bId) {
                errors.push(`Branch '${bName}' not found`);
            } else {
                branchIds.push(bId);
            }
        }
        resolvedData.Branches = branchIds;

        // 7. Status Mapping
        const status = (row['Status'] || row['Status'])?.toString().trim();
        if (status) {
            const statusMap = {
                'Active': 1,
                'Inactive': 0,
                'On Leave': 2,
                'Terminated': 3,
                'Pending': 4,
                'Submitted': 5
            };
            if (statusMap[status] === undefined) {
                const valid = Object.keys(statusMap).join(', ');
                errors.push(`Invalid Status '${status}'. Valid: ${valid}`);
            } else {
                resolvedData.Status = statusMap[status];
            }
        } else {
            resolvedData.Status = 1; // Default to Active
        }

        // 8. Others
        resolvedData.Department = (row['Department'] || row['Department'])?.toString().trim() || null;
        const joinDateRaw = row['Join Date'] || row['JoinDate'];
        if (joinDateRaw) {
            const d = new Date(joinDateRaw);
            if (!isNaN(d.getTime())) {
                resolvedData.JoinDate = d;
            }
        }

        if (errors.length > 0) {
            errorRows.push({ rowNumber: rowNum, errors, originalData: row });
        } else {
            validRows.push({ ...resolvedData, originalData: row });
        }
    }

    return { validRows, errorRows };
};

// --- Branches Validator ---
export const validateBranches = async (rows) => {
    const validRows = [];
    const errorRows = [];

    // Track consistency for repeated branch names
    const branchConsistency = new Map();

    for (const [index, row] of rows.entries()) {
        const rowNum = index + 2;
        const errors = [];
        const resolvedData = {};

        // 1. Branch Name (Required)
        const name = (row['Branch'] || row['Branch Name *'] || row['Branch Name'])?.toString().trim();
        if (!name) {
            errors.push("Branch name is required");
        } else {
            resolvedData.Name = name;
        }

        // 2. Branch Details (only if provided, but if name repeats, we assume it's the same branch)
        resolvedData.Specialization = row['Specialization']?.toString().trim() || null;
        resolvedData.Location = row['Location']?.toString().trim() || null;
        resolvedData.Address = (row['Address'] || row['Address Line 1'])?.toString().trim() || null;
        resolvedData.Address2 = (row['Address2'] || row['Address Line 2'])?.toString().trim() || null;
        resolvedData.City = row['City']?.toString().trim() || null;
        resolvedData.State = row['State']?.toString().trim() || null;
        resolvedData.Country = row['Country']?.toString().trim() || 'India';
        resolvedData.Pincode = row['Pincode']?.toString().trim() || null;
        resolvedData.Phone = (row['Phone'] || row['Phone Number'])?.toString().trim() || null;
        resolvedData.Email = row['Email']?.toString().trim() || null;
        resolvedData.Manager = (row['Employee'] || row['Manager'])?.toString().trim() || null;
        resolvedData.OpeningTime = (row['OpeningTime'] || row['Opening Time'])?.toString().trim() || null;
        resolvedData.ClosingTime = (row['ClosingTime'] || row['Closing Time'])?.toString().trim() || null;

        // Facilities: Parse comma-separated string to Array (JSONB)
        const facilitiesRaw = (row['Facilities'] || row['Facility and Amenities'])?.toString();
        resolvedData.Facilities = facilitiesRaw ? facilitiesRaw.split(',').map(f => f.trim()) : [];

        // 3. Table Details
        resolvedData.TableNumber = (row['Table Number'] || row['TableNumber'])?.toString().trim() || null;
        const cap = parseInt(row['Table Capacity'] || row['TableCapacity']);
        resolvedData.TableSeatingCapacity = isNaN(cap) ? null : cap;
        // 4. Status & Active Mapping
        const branchStatus = (row['Status'] || 'Submitted').toString().trim();
        const branchStatusMap = {
            'Pending': 1,
            'Submitted': 2,
            'Approved': 3,
            'Rejected': 4
        };
        resolvedData.Status = branchStatusMap[branchStatus] || 2; // Default to Submitted

        const isActiveStr = (row['Is Active'] || row['IsActive'])?.toString().trim().toLowerCase();
        resolvedData.IsActive = isActiveStr ? (isActiveStr === 'active' || isActiveStr === 'yes' || isActiveStr === 'true') : true;

        // Table Type Mapping
        const tableType = (row['Table Type'] || row['TableType'] || row['Selection Type'])?.toString().trim();
        const tableTypeMap = {
            'Standard': 1,
            'VIP': 2,
            'Booth': 3,
            'Outdoor': 4,
            'Long': 5
        };
        resolvedData.TableType = tableTypeMap[tableType] || 1;

        if (errors.length > 0) {
            errorRows.push({ rowNumber: rowNum, errors, originalData: row });
        } else {
            validRows.push({ ...resolvedData, originalData: row });
        }
    }

    return { validRows, errorRows };
};

export const validators = {
    'menu-items': validateMenuItems,
    'promotions': validatePromotions,
    'customers': validateCustomers,
    'employees': validateEmployees,
    'branches': validateBranches
};
