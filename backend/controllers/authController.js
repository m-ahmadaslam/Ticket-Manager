const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Organization, UserOrganization } = require('../models'); // Import UserOrganization

//signup/register function
exports.register = async (req, res) => {
    const { name, email, password, role, organizationId } = req.body;

    try {
        //validation logic if any field is empty
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' })
        }

        const userExists = await User.findOne({ where: { email } })

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Use provided role or default to 'admin' (for first user)
        // If organizationId is provided, role should be 'coworker' usually, but we trust the input for now
        const userRole = role || 'admin';

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
            role: userRole
        })

        // If organizationId is provided, add user to organization
        let userOrgs = [];
        if (organizationId) {
            const org = await Organization.findByPk(organizationId);
            if (org) {
                await UserOrganization.create({
                    userId: newUser.id,
                    organizationId: org.id
                });
                userOrgs = [org];
            }
        }

        const token = jwt.sign({ id: newUser.id, role: newUser.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                organizations: userOrgs
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' })
    }


};

//login function
exports.login = async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({
            where: { email },
            include: [{ model: Organization, as: 'organizations' }]
        })

        if (!user) {
            return res.status(400).json({ message: 'User not found' })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' })
        }

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' })

        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                role: user.role,
                organizations: user.organizations
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'internal server error' })
    }
}

