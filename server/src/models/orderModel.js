import prisma from '../utils/prisma.js';

export const placeOrderAtomic = async ({ buyerId, listingId, quantity }) => {
  return prisma.$transaction(async (tx) => {
    const listing = await tx.listing.findUnique({
      where: { id: listingId },
      include: { vendorProfile: true },
    });

    if (!listing) {
      const err = new Error('Listing not found');
      err.status = 404;
      throw err;
    }

    // Atomic conditional update: only succeeds if available stock >= quantity
    const updatedRows = await tx.$executeRaw`
      UPDATE listings
      SET quantity_reserved = quantity_reserved + ${quantity}
      WHERE id = ${listingId}
        AND (quantity_total - quantity_reserved) >= ${quantity}
    `;

    if (updatedRows === 0) {
      const err = new Error('Insufficient available stock');
      err.status = 409;
      throw err;
    }

    const order = await tx.order.create({
      data: {
        buyerId,
        listingId,
        quantity,
        status: 'PENDING',
        items: {
          create: {
            listingId,
            quantity,
            unitPrice: listing.price,
          },
        },
      },
      include: { items: true, listing: true },
    });

    await tx.inventoryMovement.create({
      data: {
        listingId,
        movementType: 'RESERVE',
        quantity,
        reason: `Order #${order.id} placed`,
        createdBy: buyerId,
      },
    });

    await tx.notification.create({
      data: {
        userId: listing.vendorProfile.userId,
        message: `New order #${order.id} for ${quantity} ${listing.unit} of ${listing.produceType}.`,
      },
    });

    return order;
  });
};

export const findOrdersForBuyer = (buyerId) => {
  return prisma.order.findMany({
    where: { buyerId },
    include: {
      listing: { include: { vendorProfile: { select: { farmName: true, area: true } } } },
      pickupSlot: true,
      notes: { orderBy: { createdAt: 'desc' } },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const findOrdersForVendor = (vendorUserId) => {
  return prisma.order.findMany({
    where: { listing: { vendorProfile: { userId: vendorUserId } } },
    include: {
      buyer: { select: { id: true, name: true, email: true } },
      listing: true,
      pickupSlot: true,
      notes: { orderBy: { createdAt: 'desc' } },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const updateOrderStatusAtomic = async ({ orderId, actorId, actorRole, nextStatus }) => {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { listing: { include: { vendorProfile: true } } },
    });

    if (!order) {
      const err = new Error('Order not found');
      err.status = 404;
      throw err;
    }

    const isVendorOwner = order.listing.vendorProfile.userId === actorId;
    const isBuyerOwner = order.buyerId === actorId;

    if (actorRole === 'VENDOR' && !isVendorOwner) {
      const err = new Error('Forbidden');
      err.status = 403;
      throw err;
    }
    if (actorRole === 'BUYER' && (!isBuyerOwner || nextStatus !== 'CANCELLED')) {
      const err = new Error('Buyers can only cancel their own orders');
      err.status = 403;
      throw err;
    }

    if (['COMPLETED', 'CANCELLED', 'REJECTED'].includes(order.status)) {
      const err = new Error(`Order is already ${order.status}`);
      err.status = 400;
      throw err;
    }

    // Stock release on REJECTED or CANCELLED
    if (nextStatus === 'REJECTED' || nextStatus === 'CANCELLED') {
      await tx.$executeRaw`
        UPDATE listings
        SET quantity_reserved = GREATEST(0, quantity_reserved - ${order.quantity})
        WHERE id = ${order.listingId}
      `;

      await tx.inventoryMovement.create({
        data: {
          listingId: order.listingId,
          movementType: 'RELEASE',
          quantity: order.quantity,
          reason: `Order #${order.id} ${nextStatus.toLowerCase()}`,
          createdBy: actorId,
        },
      });

      if (order.pickupSlotId) {
        await tx.$executeRaw`
          UPDATE pickup_slots
          SET booked_count = GREATEST(0, booked_count - 1)
          WHERE id = ${order.pickupSlotId}
        `;
      }
    }

    // Finalize sale on COMPLETED
    if (nextStatus === 'COMPLETED') {
      if (order.status !== 'ACCEPTED') {
        const err = new Error('Only accepted orders can be marked completed');
        err.status = 400;
        throw err;
      }

      await tx.$executeRaw`
        UPDATE listings
        SET quantity_total = GREATEST(0, quantity_total - ${order.quantity}),
            quantity_reserved = GREATEST(0, quantity_reserved - ${order.quantity})
        WHERE id = ${order.listingId}
      `;

      await tx.inventoryMovement.create({
        data: {
          listingId: order.listingId,
          movementType: 'SALE',
          quantity: order.quantity,
          reason: `Order #${order.id} completed`,
          createdBy: actorId,
        },
      });
    }

    const updated = await tx.order.update({
      where: { id: orderId },
      data: { status: nextStatus },
    });

    const notifyUserId = isVendorOwner ? order.buyerId : order.listing.vendorProfile.userId;
    await tx.notification.create({
      data: {
        userId: notifyUserId,
        message: `Order #${order.id} status changed to ${nextStatus}.`,
      },
    });

    return updated;
  });
};

export const getLedgerByVendor = (vendorUserId) => {
  return prisma.inventoryMovement.findMany({
    where: { listing: { vendorProfile: { userId: vendorUserId } } },
    include: {
      listing: { select: { id: true, produceType: true, unit: true } },
      user: { select: { id: true, name: true, role: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
};