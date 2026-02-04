import models from '../models/index.js';

const { Branch, Employee } = models;

async function seedAdmin() {
    console.log('🚀 Seeding Branch and Employee...');

    try {
        // 1. Ensure Branch exists
        let branch = await Branch.findByPk(2);
        if (!branch) {
            console.log('🏗️ Creating Branch ID: 2...');
            branch = await Branch.create({
                Id: 2,
                Name: 'Main Branch',
                Location: 'City Center',
                Address: '123 Restaurant Street',
                City: 'Local City',
                State: 'Local State',
                Pincode: '000000',
                Phone: '0000000000',
                Email: 'branch2@local.com',
                IsActive: true,
                CreatedAt: new Date(),
                CreatedBy: 1
            });
            console.log('✅ Branch created.');
        }

        // 2. Employee Data (Ishu Sahu)
        console.log('👨💼 Seeding Employee: Ishu Sahu...');
        const ishuData = {
            Email: 'admin@local.com',
            Name: 'Ishu Sahu',
            PasswordHash: '$2a$10$y4hk2NyIiv6FFk4po5l0AOSIo8bfd7uLseLxDY9ncKQ4xhW9YFVFq', // provided hash
            Phone: '7414983279',
            RoleId: 6, // Assigning provided Role ID
            EmployeeNumber: 'EMP-001',
            Department: 'operations',
            JoiningDate: '2025-12-19',
            BranchId: 2,
            Preferences: {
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
            Status: 1, // Active
            CreatedAt: '2025-12-19T00:00:00.000Z',
            CreatedBy: 1
        };

        let employee = await Employee.findOne({ where: { Email: ishuData.Email } });
        if (!employee) {
            employee = await Employee.create(ishuData);
            console.log('✅ Ishu Sahu created successfully.');
        } else {
            await employee.update(ishuData);
            console.log('✅ Ishu Sahu data updated.');
        }

        console.log('✨ Admin Seeding Completed! ✨');
        console.log(`- Email: ${ishuData.Email}`);
        console.log(`- Name: ${ishuData.Name}`);
        console.log(`- Role ID Assigned: 6`);
        console.log(`- Branch ID Assigned: 2`);

    } catch (error) {
        console.error('❌ Admin Seeding Failed:', error);
        throw error;
    }
}

export default seedAdmin;
