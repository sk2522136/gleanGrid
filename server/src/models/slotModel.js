import prisma from '../utils/prisma.js';

export const createPickupSlot = ({ vendorProfileId, slotStart, slotEnd, capacity }) => {
  return prisma.pickupSlot.create({
    data: {
      vendorProfileId,
      slotStart: new Date(slotStart),
      slotEnd: new Date(slotEnd),
      capacity,
    },
  });
};

export const listSlotsByVendor = (vendorProfileId) => {
  return prisma.pickupSlot.findMany({
    where: { vendorProfileId },
    orderBy: { slotStart: 'asc' },
  });
};

export const bookSlotForOrderAtomic = async ({ buyerId, orderId, slotId }) => {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { listing: true },
    });

    if (!order || order.buyerId !== buyerId) {
      const err = new Error('Order not found');
      err.status = 404;
      throw err;
    }
    if (order.status !== 'ACCEPTED') {
      const err = new Error('Pickup slot can only be booked for an accepted order');
      err.status = 400;
      throw err;
    }
    if (order.pickupSlotId) {
      const err = new Error('Order already has a booked pickup slot');
      err.status = 400;
      throw err;
    }

    const updatedSlots = await tx.$executeRaw`
      UPDATE pickup_slots
      SET booked_count = booked_count + 1
      WHERE id = ${slotId}
        AND vendor_profile_id = ${order.listing.vendorProfileId}
        AND booked_count < capacity
    `;

    if (updatedSlots === 0) {
      const err = new Error('Pickup slot is full or invalid');
      err.status = 409;
      throw err;
    }

    return tx.order.update({
      where: { id: orderId },
      data: { pickupSlotId: slotId },
      include: { pickupSlot: true },
    });
  });
};