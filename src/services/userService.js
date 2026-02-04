import models from '../models/index.js';
import bcrypt from 'bcryptjs';

export async function createUser({ Email, Password, Name, Phone, Role, RoleId, createdBy }) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(Password, salt);
    const user = await models.User.create({
        Email,
        PasswordHash: hash,
        Name,
        Phone: Phone || null, // Capture phone number
        Role,
        RoleId: RoleId || null,
        CreatedBy: createdBy || null,
        Created: new Date()
    });
    return user;
}

export async function findUserByEmail(Email) {
    return models.User.findOne({
        where: { Email },
        include: [{
            model: models.AdminRole,
            as: 'AdminRole',
            attributes: ['Id', 'Name', 'Permissions'],
            required: false
        }]
    });
}

export async function findUserById(Id) {
    return models.User.findOne({
        where: { Id },
        include: [{
            model: models.AdminRole,
            as: 'AdminRole',
            attributes: ['Id', 'Name', 'Permissions'],
            required: false
        }]
    });
}
