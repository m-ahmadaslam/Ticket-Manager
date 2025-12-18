const organizationRepository = require('../repositories/organizationRepository');
const emailService = require('./emailService');
const crypto = require('crypto');

class OrganizationService {
    async createOrganization(name, userId) {
        if (!name) {
            throw new Error('Name is required');
        }

        const organization = await organizationRepository.create({
            name,
            ownerId: userId
        });

        await organizationRepository.addUserToOrganization(userId, organization.id);

        return organization;
    }

    async inviteUser(email, orgId, userId) {
        const organization = await organizationRepository.findById(orgId);
        if (!organization) {
            throw new Error('Organization not found');
        }

        if (organization.ownerId !== userId) {
            throw new Error('Only organization owner can invite users');
        }

        const existingUser = await organizationRepository.findUserByEmail(email);
        if (existingUser) {
            const inOrg = await organizationRepository.isUserInOrganization(existingUser.id, orgId);
            if (inOrg) {
                throw new Error('User already in organization');
            }
        }

        const inviteToken = crypto.randomBytes(32).toString('hex');
        const inviteLink = `${process.env.FRONTEND_URL || 'http://localhost:3001'}/accept-invite?token=${inviteToken}&email=${email}&orgId=${orgId}&orgName=${organization.name}`;

        const html = `
            <h2>You've been invited to join ${organization.name}</h2>
            <p>Click the link below to accept the invitation and create your account:</p>
            <a href="${inviteLink}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Accept Invitation</a>
            <p>This link will expire in 7 days.</p>
        `;

        await emailService.sendMail(email, `Invitation to join ${organization.name}`, html);

        return {
            email,
            organizationName: organization.name,
            inviteLink
        };
    }

    async getMembers(orgId) {
        const organization = await organizationRepository.findById(orgId);
        if (!organization) {
            throw new Error('Organization not found');
        }
        return organization.users;
    }
}

module.exports = new OrganizationService();
