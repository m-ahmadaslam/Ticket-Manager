const { Organization, User, UserOrganization } = require('../models');

class OrganizationRepository {
    async create(data, transaction = null) {
        return await Organization.create(data, { transaction });
    }

    async findById(id) {
        return await Organization.findByPk(id, {
            include: [{
                model: User,
                as: 'users',
                attributes: ['id', 'name', 'email', 'role'],
                through: { attributes: [] }
            }]
        });
    }

    async addUserToOrganization(userId, organizationId, transaction = null) {
        return await UserOrganization.create({
            userId,
            organizationId
        }, { transaction });
    }

    async isUserInOrganization(userId, organizationId) {
        return await UserOrganization.findOne({
            where: { userId, organizationId }
        });
    }

    async findUserByEmail(email) {
        return await User.findOne({ where: { email } });
    }
}

module.exports = new OrganizationRepository();
