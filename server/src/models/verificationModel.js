import prisma from '../utils/prisma.js';

export const findVendorByUserId = (userId) => {
  return prisma.vendorProfile.findUnique({
    where: { userId },
    include: {
      documents: { orderBy: { uploadedAt: 'desc' } },
      notes: {
        orderBy: { createdAt: 'desc' },
        include: { author: { select: { id: true, name: true, role: true } } },
      },
    },
  });
};

export const addVerificationDocument = async ({ vendorProfileId, documentType, filePath }) => {
  return prisma.$transaction(async (tx) => {
    const doc = await tx.verificationDocument.create({
      data: { vendorProfileId, documentType, filePath },
    });

    await tx.vendorProfile.update({
      where: { id: vendorProfileId },
      data: { verificationStatus: 'PENDING' },
    });

    return doc;
  });
};

export const listVendorsForReview = (status) => {
  return prisma.vendorProfile.findMany({
    where: status ? { verificationStatus: status } : undefined,
    include: {
      user: { select: { id: true, name: true, email: true } },
      documents: { orderBy: { uploadedAt: 'desc' } },
      notes: {
        orderBy: { createdAt: 'desc' },
        include: { author: { select: { id: true, name: true, role: true } } },
      },
    },
    orderBy: { id: 'desc' },
  });
};

export const reviewVendorProfile = async ({ vendorProfileId, verifierId, status, noteContent }) => {
  return prisma.$transaction(async (tx) => {
    const updated = await tx.vendorProfile.update({
      where: { id: vendorProfileId },
      data: {
        verificationStatus: status,
        reviewedBy: verifierId,
      },
    });

    if (noteContent) {
      await tx.note.create({
        data: {
          authorId: verifierId,
          vendorProfileId,
          content: noteContent,
        },
      });
    }

    await tx.notification.create({
      data: {
        userId: updated.userId,
        message: `Your vendor verification was ${status.toLowerCase()}${noteContent ? `: ${noteContent}` : '.'}`,
      },
    });

    return updated;
  });
};