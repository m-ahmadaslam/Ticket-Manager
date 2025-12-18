const { User, Organization, UserOrganization } = require('../models');

class UserRepository {
    async create(userData) {
        return await User.create(userData);
    }

    async findByEmail(email) {
        return await User.findOne({
            where: { email },
            include: [{ model: Organization, as: 'organizations' }]
        });
    }

    async findById(id) {
        return await User.findByPk(id, {
            include: [{ model: Organization, as: 'organizations' }]
        });
    }

    async addUserToOrganization(userId, organizationId) {
        return await UserOrganization.create({
            userId,
            organizationId
        });
    }

    async getOrganizationById(id) {
        return await Organization.findByPk(id);
    }
}

module.exports = new UserRepository();
