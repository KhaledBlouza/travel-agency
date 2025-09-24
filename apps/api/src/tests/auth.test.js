// apps/api/src/tests/auth.test.js
import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import connectDB from '../config/database.js';

describe('Authentication', () => {
  beforeAll(async () => {
    await connectDB();
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  describe('POST /auth/register', () => {
    it('should register a new client user', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'TestPassword123!',
        profile: {
          firstName: 'Test',
          lastName: 'User'
        }
      };

      const response = await request(app)
        .post('/auth/register')
        .send(userData)
        .expect(201);

      expect(response.body.user.email).toBe(userData.email);
      expect(response.body.user.role).toBe('client');
      expect(response.body.user.status).toBe('active');
    });

    it('should register a supplier with pending status', async () => {
      const supplierData = {
        email: 'hotel@example.com',
        password: 'SupplierTest123!',
        role: 'supplier_hotel',
        profile: {
          companyName: 'Test Hotel',
          contactPerson: 'Manager'
        }
      };

      const response = await request(app)
        .post('/auth/register')
        .send(supplierData)
        .expect(201);

      expect(response.body.user.role).toBe('supplier_hotel');
      expect(response.body.user.status).toBe('pending');
    });

    it('should reject invalid email', async () => {
      const userData = {
        email: 'invalid-email',
        password: 'TestPassword123!'
      };

      await request(app)
        .post('/auth/register')
        .send(userData)
        .expect(400);
    });

    it('should reject weak password', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'weak'
      };

      await request(app)
        .post('/auth/register')
        .send(userData)
        .expect(400);
    });
  });

  describe('POST /auth/login', () => {
    let user;

    beforeEach(async () => {
      user = await User.create({
        email: 'test@example.com',
        password: 'TestPassword123!',
        status: 'active'
      });
    });

    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'TestPassword123!'
        })
        .expect(200);

      expect(response.body.accessToken).toBeDefined();
      expect(response.body.user.email).toBe('test@example.com');
      expect(response.headers['set-cookie']).toBeDefined();
    });

    it('should reject invalid credentials', async () => {
      await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        })
        .expect(401);
    });

    it('should reject inactive user', async () => {
      await User.findByIdAndUpdate(user._id, { status: 'suspended' });

      await request(app)
        .post('/auth/login')
        .send({
          email: 'test@example.com',
          password: 'TestPassword123!'
        })
        .expect(401);
    });
  });
});