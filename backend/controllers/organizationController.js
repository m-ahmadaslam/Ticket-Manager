const organizationService = require('../services/organizationService');

exports.createOrganization = async (req, res) => {
    try {
        const { name } = req.body;
        const userId = req.user.id;

        const organization = await organizationService.createOrganization(name, userId);
        res.status(201).json({ message: 'Organization created successfully', organization });

    } catch (error) {
        console.error(error);
        if (error.message === 'Name is required') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.inviteUser = async (req, res) => {
    try {
        const { email } = req.body;
        const { id } = req.params;
        const userId = req.user.id;

        const result = await organizationService.inviteUser(email, id, userId);

        res.json({
            message: `Invitation sent to ${email}`,
            inviteLink: process.env.NODE_ENV === 'development' ? result.inviteLink : undefined
        });

    } catch (error) {
        console.error(error);
        if (error.message === 'Organization not found') {
            return res.status(404).json({ message: error.message });
        }
        if (error.message === 'Only organization owner can invite users') {
            return res.status(403).json({ message: error.message });
        }
        if (error.message === 'User already in organization') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Internal server error' });
    }
};

exports.getOrganizationMembers = async (req, res) => {
    try {
        const { id } = req.params;
        const members = await organizationService.getMembers(id);
        res.json(members);
    } catch (error) {
        console.error(error);
        if (error.message === 'Organization not found') {
            return res.status(404).json({ message: error.message });
        }
        res.status(500).json({ message: 'Internal server error' });
    }
};
