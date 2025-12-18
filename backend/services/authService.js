const userRepository = require('../repositories/userRepository');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

class AuthService {
    async register({ name, email, password, role, organizationId }) {
        
        if (!name || !email || !password) {
            throw new Error('All fields are required');
        }

        const userExists = await userRepository.findByEmail(email);
        if (userExists) {
            throw new Error('User already exists');
        }

        const userRole = role || 'admin';
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await userRepository.create({
            name,
            email,
            password: hashedPassword,
            role: userRole
        });

        let userOrgs = [];
        if (organizationId) {
            const org = await userRepository.getOrganizationById(organizationId);
            if (org) {
                await userRepository.addUserToOrganization(newUser.id, org.id);
                userOrgs = [org];
            }
        }

        const token = this.generateToken(newUser);

        return {
            token,
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                organizations: userOrgs
            }
        };
    }

    async login(email, password) {
        if (!email || !password) {
            throw new Error('All fields are required');
        }

        const user = await userRepository.findByEmail(email);
        if (!user) {
            throw new Error('User not found');
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            throw new Error('Invalid credentials');
        }

        const token = this.generateToken(user);

        return {
            token,
            user: {
                id: user.id,
                name: user.name,
                role: user.role,
                organizations: user.organizations
            }
        };
    }

    generateToken(user) {
        return jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'secret', 
            { expiresIn: '1h' }
        );
    }
}

module.exports = new AuthService();
