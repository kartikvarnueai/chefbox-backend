import { findUserByEmail, createUser } from '../services/userService.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config/config.js';
import { NOTIFICATION_TYPE } from '../utils/constants.js';

import models from '../models/index.js';

export async function adminLogin(req, res, next) {
    try {
        const { email, password } = req.body;

        // Find employee with AdminRole
        const employee = await models.Employee.findOne({
            where: { Email: email, IsDeleted: false },
            include: [{
                model: models.AdminRole,
                as: 'AdminRole'
            }]
        });

        if (!employee) return res.status(401).json({ message: 'Employee not found with this email' });

        // Check if employee has password set (might need to handle initial setup)
        if (!employee.PasswordHash) {
            return res.status(401).json({ message: 'Account not set up for login. Please contact administrator.' });
        }

        const match = bcrypt.compareSync(password, employee.PasswordHash);
        if (!match) return res.status(401).json({ message: 'Invalid email or password' });

        // Check if employee is active/valid (AccessStatus or similar if exists, using IsDeleted check already)

        const payload = {
            id: employee.Id,
            email: employee.Email,
            role: employee.AdminRole?.Name || 'Employee',
            type: 'employee' // Distinguish from user token if needed
        };

        const token = jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn || '7d' });

        // Extract permissions
        let permissions = [];
        if (employee.AdminRole && employee.AdminRole.Permissions) {
            permissions = employee.AdminRole.Permissions;
        }

        // Trigger Login Notification
        try {
            await models.Notification.create({
                UserId: null, // System wide
                Type: NOTIFICATION_TYPE.SYSTEM,
                Title: 'Admin Login',
                Message: `${employee.Name} (${employee.AdminRole?.Name || 'Employee'}) has logged in.`,
                IsRead: false,
                Data: { userId: employee.Id },
                CreatedBy: 1, // System
                CreatedAt: new Date()
            });
        } catch (e) { console.error('Login notification error', e); }

        return res.json({
            success: true,
            data: {
                token,
                user: {
                    Id: employee.Id,
                    Email: employee.Email,
                    Name: employee.Name,
                    Role: employee.AdminRole?.Name || 'Employee', // Use AdminRole name
                    permissions: permissions // Frontend expects permissions array (lowercase)
                }
            }
        });
    } catch (err) {
        next(err);
    }
}

export async function getAdminProfile(req, res) {
    try {
        const employee = req.user.toJSON();
        delete employee.PasswordHash;

        // Flatten Preferences
        const { bio, address, department, branch, dateOfBirth, gender } = employee.Preferences || {};

        const profile = {
            ...employee,
            bio,
            address,
            department: department || 'Management',
            branch: branch || 'Main Branch',
            dateOfBirth,
            gender
        };

        res.json({ success: true, data: profile });
    } catch (err) {
        console.error('Get admin profile error:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch profile' });
    }
}

export async function updateAdminProfile(req, res) {
    try {
        const { name, phone, bio, address, department, branch, dateOfBirth, gender } = req.body;

        const preferences = req.user.Preferences || {};

        await req.user.update({
            Name: name,
            Phone: phone,
            Preferences: {
                ...preferences,
                bio,
                address,
                department,
                branch,
                dateOfBirth,
                gender
            },
            ModifiedAt: new Date()
        });

        const employee = req.user.toJSON();
        delete employee.PasswordHash;

        const { bio: b, address: a, department: d, branch: br, dateOfBirth: dob, gender: g } = employee.Preferences || {};

        res.json({
            success: true,
            data: { ...employee, bio: b, address: a, department: d, branch: br, dateOfBirth: dob, gender: g },
            message: 'Profile updated successfully'
        });

    } catch (err) {
        console.error('Update admin profile error:', err);
        res.status(500).json({ success: false, message: 'An error occurred while updating profile.' });
    }
}

export async function login(req, res, next) {
    try {
        const { email, password } = req.body;
        const user = await findUserByEmail(email);
        if (!user) return res.status(401).json({ message: 'User not exist with this email or password' });

        const match = bcrypt.compareSync(password, user.PasswordHash);
        if (!match) return res.status(401).json({ message: 'Invalid email or password' });

        const payload = { id: user.Id, email: user.Email, role: user.Role };
        const token = jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn || '7d' });

        // Extract permissions from AdminRole if available
        let permissions = null;
        if (user.AdminRole && user.AdminRole.Permissions) {
            permissions = user.AdminRole.Permissions;
        }

        return res.json({
            success: true,
            data: {
                token,
                user: {
                    Id: user.Id,
                    Email: user.Email,
                    Name: user.Name,
                    Phone: user.Phone,
                    Role: user.Role,
                    // RoleId: user.RoleId,
                    permissions: permissions
                }
            }
        });
    } catch (err) {
        next(err);
    }
}

export async function register(req, res, next) {
    try {
        const { email, password, name, phone, role } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required'
            });
        }

        // Check if user already exists
        const existingUser = await findUserByEmail(email);
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'User with this email already exists'
            });
        }

        // Create user with hashed password
        const user = await createUser({
            Email: email,
            Password: password,
            Name: name || null,
            Phone: phone || null
        });

        // Create Customer profile if role is 'customer'
        // if ((!role || role === 'customer') && user) {
        //     try {
        //         // Note: User model now holds customer data (Tier, etc.)
        //         // await models.Customer.create({
        //         //     UserId: user.Id,
        //         //     Name: user.Name || 'New Customer',
        //         //     Email: user.Email,
        //         //     Phone: user.Phone, // Now properly populated
        //         //     Tier: 'bronze',
        //         //     CreatedBy: 'System'
        //         // });
        //     } catch (err) {
        //         console.error('Failed to create customer profile:', err);
        //         // Continue execution; don't fail registration just for this
        //     }
        // }

        // Generate token
        const payload = { id: user.Id, email: user.Email, role: user.Role };
        const token = jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn || '7d' });

        // Trigger New User Notification
        try {
            await models.Notification.create({
                UserId: null, // System wide
                Type: 'customer',
                Title: 'New User Registered',
                Message: `${user.Name || user.Email} has registered.`,
                IsRead: false,
                Data: { userId: user.Id },
                CreatedBy: 'System',
                Created: new Date()
            });
        } catch (e) { console.error('Registration notification error', e); }

        return res.status(201).json({
            success: true,
            message: 'User registered successfully',
            token,
            user: {
                Id: user.Id,
                Email: user.Email,
                Name: user.Name,
                Phone: user.Phone,
                Role: user.Role
            }
        });
    } catch (err) {
        console.error('Registration error:', err);
        next(err);
    }
}

export async function getProfile(req, res) {
    try {
        const user = req.user.toJSON();
        delete user.PasswordHash;

        // Flatten Preferences
        const { bio, address, department, branch } = user.Preferences || {};
        const profile = {
            ...user,
            bio,
            address,
            department,
            branch
        };

        res.json({ success: true, data: profile });
    } catch (err) {
        console.error('Get profile error:', err);
        res.status(500).json({ success: false, message: 'Failed to fetch profile' });
    }
}

export async function updateProfile(req, res) {
    try {
        const { name, email, phone, bio, address, department, branch, role } = req.body;

        // Note: Email and Role updates might be restricted or require re-verification
        // For now, we allow Name, Phone, and Preferences updates

        const preferences = req.user.Preferences || {};

        await req.user.update({
            Name: name,
            Phone: phone,
            Preferences: {
                ...preferences,
                bio,
                address,
                department,
                branch
            },
            ModifiedAt: new Date()
        });

        const user = req.user.toJSON();
        delete user.PasswordHash;

        // Flatten for response
        const { bio: b, address: a, department: d, branch: br } = user.Preferences || {};

        res.json({
            success: true,
            data: { ...user, bio: b, address: a, department: d, branch: br },
            message: 'Profile updated successfully'
        });

    } catch (err) {
        console.error('Update profile error:', err);
        res.status(500).json({ success: false, message: 'An error occurred while updating profile.' });
    }
}

export async function adminForgotPassword(req, res) {
    try {
        const { email } = req.body;
        const employee = await models.Employee.findOne({ where: { Email: email, IsDeleted: false } });

        if (!employee) {
            return res.status(404).json({ success: false, message: 'Employee not found with this email' });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        await employee.update({
            ResetToken: otp,
            ResetTokenExpires: expires
        });

        // In a real app, send OTP via SMS/Email here.
        // For now, we return it in the response as requested.
        res.json({
            success: true,
            message: 'OTP generated successfully',
            otp: otp // TEMPORARY: Remove this once SMS/Email is integrated
        });
    } catch (err) {
        console.error('Forgot password error:', err);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
}

export async function adminVerifyOtp(req, res) {
    try {
        const { email, otp } = req.body;
        const employee = await models.Employee.findOne({
            where: {
                Email: email,
                ResetToken: otp,
                IsDeleted: false
            }
        });

        if (!employee) {
            return res.status(400).json({ success: false, message: 'Invalid OTP' });
        }

        if (new Date() > employee.ResetTokenExpires) {
            return res.status(400).json({ success: false, message: 'OTP has expired' });
        }

        res.json({ success: true, message: 'OTP verified successfully' });
    } catch (err) {
        console.error('Verify OTP error:', err);
        res.status(500).json({ success: false, message: 'An internal server error occurred.' });
    }
}

export async function adminResetPassword(req, res) {
    try {
        const { email, otp, password } = req.body;
        const employee = await models.Employee.findOne({
            where: {
                Email: email,
                ResetToken: otp,
                IsDeleted: false
            }
        });

        if (!employee || new Date() > employee.ResetTokenExpires) {
            return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
        }

        const salt = bcrypt.genSaltSync(10);
        const passwordHash = bcrypt.hashSync(password, salt);

        await employee.update({
            PasswordHash: passwordHash,
            ResetToken: null,
            ResetTokenExpires: null
        });

        res.json({ success: true, message: 'Password reset successful' });
    } catch (err) {
        console.error('Reset password error:', err);
        res.status(500).json({ success: false, message: 'An internal server error occurred.' });
    }
}

export async function sendOtp(req, res, next) {
    try {
        const { phone } = req.body;
        if (!phone) return res.status(400).json({ success: false, message: 'Phone number is required' });

        // Normalize phone number (basic)
        const normalizedPhone = phone.trim(); // Add stronger validation/normalization if needed

        // Find or Create User
        // Strategy: We upsert user. If they don't exist, we create a skeleton user.
        // If they exist, we just update the OTP.
        let user = await models.User.findOne({ where: { Phone: normalizedPhone, IsDeleted: false } });

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

        if (!user) {
            // Create new partial user
            // Note: PasswordHash is nullable now, so this is valid.
            try {
                user = await models.User.create({
                    Phone: normalizedPhone,
                    Name: 'User', // Placeholder
                    Email: null,
                    PasswordHash: null, // No password yet
                    Role: null, // Default role (null for customer)
                    IsActive: true,
                    PhoneVerified: false,
                    Otp: otp,
                    OtpExpires: expires
                });
            } catch (createErr) {
                // Handle unique constraint manually just in case race condition
                if (createErr.name === 'SequelizeUniqueConstraintError') {
                    user = await models.User.findOne({ where: { Phone: normalizedPhone, IsDeleted: false } });
                    if (user) {
                        await user.update({ Otp: otp, OtpExpires: expires });
                    } else {
                        throw createErr;
                    }
                } else {
                    throw createErr;
                }
            }
        } else {
            // Update existing user
            await user.update({
                Otp: otp,
                OtpExpires: expires
            });
        }

        // Mock Sending
        console.log(`[OTP Mock] Sending OTP ${otp} to ${normalizedPhone}`);

        res.json({
            success: true,
            message: 'OTP sent successfully',
            otp: otp // TEMPORARY: Return for testing ease
        });

    } catch (err) {
        // console.error('Send OTP error:', err);
        next(err);
    }
}

export async function verifyOtp(req, res, next) {
    try {
        const { phone, otp } = req.body;
        if (!phone || !otp) return res.status(400).json({ success: false, message: 'Phone and OTP are required' });

        const user = await models.User.findOne({
            where: {
                Phone: phone,
                Otp: otp,
                IsDeleted: false
            }
        });

        if (!user) {
            return res.status(400).json({ success: false, message: 'Invalid OTP or Phone' });
        }

        if (new Date() > user.OtpExpires) {
            return res.status(400).json({ success: false, message: 'OTP has expired' });
        }

        // OTP Valid. Clear it.
        await user.update({
            Otp: null,
            OtpExpires: null,
            PhoneVerified: true, // Mark as verified
            LastLogin: new Date()
        });

        // Generate Token
        // Reuse same payload structure as login
        const payload = { id: user.Id, email: user.Email, role: user.Role };
        const token = jwt.sign(payload, config.jwt.secret, { expiresIn: config.jwt.expiresIn || '7d' });

        res.json({
            success: true,
            message: 'Login successful',
            data: {
                token,
                user: {
                    Id: user.Id,
                    Email: user.Email,
                    Name: user.Name,
                    Phone: user.Phone,
                    Role: user.Role,
                    permissions: null // Customers usually don't have complex permissions object
                }
            }
        });

    } catch (err) {
        next(err);
    }
}

export async function uploadProfileImage(req, res) {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No image uploaded' });
        }

        // The upload middleware saves to public/uploads/profileImages (if query.type=profileImages)
        // So the URL should reflect that.
        // req.file.destination gives the absolute path, req.file.filename gives the filename.

        // Assuming the upload middleware was called with type=profileImages
        const type = req.query.type || 'profileImages';
        const url = `/uploads/${type}/${req.file.filename}`;

        // Update User
        await req.user.update({
            Avatar: url,
            Modified: new Date()
        });

        res.json({
            success: true,
            message: 'Profile image updated successfully',
            data: {
                url: url
            }
        });

    } catch (err) {
        console.error('Profile upload error:', err);
        res.status(500).json({ success: false, message: 'Failed to upload profile image: ' + err.message });
    }
}
