const request = require('supertest');
const app = require('../server');
const { User } = require('../models');

jest.mock('../models', () => ({
    User: {
        findOne: jest.fn(),
        create: jest.fn(),
        count: jest.fn(),
    },
    sequelize: {
        authenticate: jest.fn(),
    }
}));

describe('Auth Endpoints', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('should register a new user', async () => {
        User.findOne.mockResolvedValue(null);
        User.count.mockResolvedValue(0);
        User.create.mockResolvedValue({
            id: 1,
            name: 'Test User',
            email: 'test@example.com',
            password: 'hashedpassword',
            role: 'admin'
        });

        const res = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123'
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('message', 'User registered successfully');
        expect(res.body.user).toHaveProperty('email', 'test@example.com');
    });

    it('should not register an existing user', async () => {
        User.findOne.mockResolvedValue({ email: 'test@example.com' });

        const res = await request(app)
            .post('/api/auth/register')
            .send({
                name: 'Test User',
                email: 'test@example.com',
                password: 'password123'
            });

        expect(res.statusCode).toEqual(400);
        expect(res.body).toHaveProperty('message', 'User already exists');
    });
});
