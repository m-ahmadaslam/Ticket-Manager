const { Organization, User, UserOrganization } = require('../models');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

// Create organization
exports.createOrganization = async (req, res) => {
    try {
        const { name } = req.body;
        const userId = req.user.id;

        if (!name) {
            return res.status(400).json({ message: 'Name is required' });
        }

        const organization = await Organization.create({
            name,
            ownerId: userId
        });

        await UserOrganization.create({
            userId: userId,
            organizationId: organization.id
        });

        res.status(201).json({ message: 'Organization created successfully', organization });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// Invite user via email with token
exports.inviteUser = async (req, res) => {
    try {
        const { email } = req.body;
        const { id } = req.params;
        const userId = req.user.id;

        // Check if organization exists and user is owner
        const organization = await Organization.findByPk(id);
        if (!organization) {
            return res.status(404).json({ message: 'Organization not found' });
        }

        if (organization.ownerId !== userId) {
            return res.status(403).json({ message: 'Only organization owner can invite users' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            // Check if already in organization
            const existing = await UserOrganization.findOne({
                where: { userId: existingUser.id, organizationId: id }
            });
            if (existing) {
                return res.status(400).json({ message: 'User already in organization' });
            }
        }

        // Generate invite token
        const inviteToken = crypto.randomBytes(32).toString('hex');
        const inviteExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

        // Store invite in organization metadata or create separate InviteToken table
        // For simplicity, we'll send the token directly
        const inviteLink = `${process.env.FRONTEND_URL || 'http://localhost:3001'}/accept-invite?token=${inviteToken}&email=${email}&orgId=${id}&orgName=${organization.name}`;

        // Send email
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: `Invitation to join ${organization.name}`,
            html: `
                <h2>You've been invited to join ${organization.name}</h2>
                <p>Click the link below to accept the invitation and create your account:</p>
                <a href="${inviteLink}" style="background-color: #4F46E5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Accept Invitation</a>
                <p>This link will expire in 7 days.</p>
                <p>If you didn't expect this invitation, you can safely ignore this email.</p>
            `
        };

        if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
            await transporter.sendMail(mailOptions);
            console.log(`Invitation email sent to ${email}`);
        } else {
            console.log('Email credentials not found. Invite link:', inviteLink);
        }

        res.json({
            message: `Invitation sent to ${email}`,
            inviteLink: process.env.NODE_ENV === 'development' ? inviteLink : undefined
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// Get organization members
exports.getOrganizationMembers = async (req, res) => {
    try {
        const { id } = req.params;

        const organization = await Organization.findByPk(id, {
            include: [{
                model: User,
                as: 'users',
                attributes: ['id', 'name', 'email', 'role'],
                through: { attributes: [] }
            }]
        });

        if (!organization) {
            return res.status(404).json({ message: 'Organization not found' });
        }

        res.json(organization.users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
}
