import prisma from '../utils/prisma.js';

export const findUserByEmail = (email) => {
  return prisma.user.findUnique({
    where: { email },
    include: { vendorProfile: true },
  });
};

export const findUserById = (id) => {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      vendorProfile: true,
    },
  });
};

export const createUserWithOptionalVendor = async ({ name, email, passwordHash, role, farmName, area }) => {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { name, email, passwordHash, role },
    });

    if (role === 'VENDOR') {
      await tx.vendorProfile.create({
        data: {
          userId: user.id,
          farmName,
          area,
          verificationStatus: 'UNVERIFIED',
        },
      });
    }

    return tx.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        vendorProfile: true,
      },
    });
  });
};

export const createVerifierUser = ({ name, email, passwordHash }) => {
  return prisma.user.create({
    data: { name, email, passwordHash, role: 'VERIFIER' },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
};

export const listAllUsers = () => {
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      vendorProfile: {
        select: { id: true, farmName: true, area: true, verificationStatus: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

