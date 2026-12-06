import bcrypt from 'bcrypt';
import prisma from '../utils/prisma.js';
import { findUserByEmail, createVerifierUser, listAllUsers } from '../models/userModel.js';

export const createVerifier = async ({ name, email, password }) => {
  const existing = await findUserByEmail(email);
  if (existing) {
    const err = new Error('Email already registered');
    err.status = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  return createVerifierUser({ name, email, passwordHash });
};

export const getAllUsers = () => listAllUsers();

export const getSystemActivity = async () => {
  const [recentOrders, recentMovements] = await Promise.all([
    prisma.order.findMany({
      take: 20,
      orderBy: { createdAt: 'desc' },
      include: {
        buyer: { select: { id: true, name: true, email: true } },
        listing: { select: { id: true, produceType: true } },
      },
    }),
    prisma.inventoryMovement.findMany({
      take: 20,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, role: true } },
        listing: { select: { id: true, produceType: true } },
      },
    }),
  ]);

  return { recentOrders, recentMovements };
};