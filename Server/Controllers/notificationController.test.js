import { jest } from '@jest/globals';
import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import Notification from '../models/Notification.js';
import notificationRoutes from '../routes/notificationRoutes.js';

const userId = '507f1f77bcf86cd799439011';
const societyId = '507f1f77bcf86cd799439012';
const notificationId = '507f1f77bcf86cd799439013';
const secret = 'notification-test-secret';
const originalSecret = process.env.JWT_SECRET;
const app = express();
app.use('/notifications', notificationRoutes);

const authorization = () => `Bearer ${jwt.sign({ id: userId, role: 'resident', societyId }, secret)}`;

beforeEach(() => {
  process.env.JWT_SECRET = secret;
});
afterEach(() => {
  jest.restoreAllMocks();
});
afterAll(() => {
  if (originalSecret === undefined) delete process.env.JWT_SECRET;
  else process.env.JWT_SECRET = originalSecret;
});

test('marking a notification as read uses the logged-in user id and society', async () => {
  const updated = { _id: notificationId, readBy: [userId] };
  const update = jest.spyOn(Notification, 'findOneAndUpdate').mockResolvedValue(updated);

  const response = await request(app).put(`/notifications/${notificationId}/read`)
    .set('Authorization', authorization());

  expect(response.status).toBe(200);
  expect(response.body).toEqual(updated);
  expect(update).toHaveBeenCalledWith(
    { _id: notificationId, societyId },
    { $addToSet: { readBy: userId } },
    { new: true }
  );
});

test('mark all as read scopes the update to the authenticated resident and society', async () => {
  const update = jest.spyOn(Notification, 'updateMany').mockResolvedValue({ modifiedCount: 2 });
  const response = await request(app).put('/notifications/read-all').set('Authorization', authorization());

  expect(response.status).toBe(200);
  expect(update).toHaveBeenCalledWith(
    { readBy: { $ne: userId }, societyId },
    { $addToSet: { readBy: userId } }
  );
});

test('marking a notification outside the resident society returns not found', async () => {
  const update = jest.spyOn(Notification, 'findOneAndUpdate').mockResolvedValue(null);
  const response = await request(app).put(`/notifications/${notificationId}/read`)
    .set('Authorization', authorization());

  expect(response.status).toBe(404);
  expect(update.mock.calls[0][0]).toEqual({ _id: notificationId, societyId });
});

test('unauthenticated requests cannot update read status', async () => {
  const update = jest.spyOn(Notification, 'findOneAndUpdate');
  const response = await request(app).put(`/notifications/${notificationId}/read`);
  expect(response.status).toBe(401);
  expect(update).not.toHaveBeenCalled();
});
