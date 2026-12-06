import prisma from '../utils/prisma.js';

export const createListingWithLedger = async ({
  vendorProfileId,
  userId,
  produceType,
  grade,
  quantityTotal,
  unit,
  harvestDate,
  price,
  pickupArea,
}) => {
  return prisma.$transaction(async (tx) => {
    const listing = await tx.listing.create({
      data: {
        vendorProfileId,
        produceType,
        grade,
        quantityTotal,
        quantityReserved: 0,
        unit,
        harvestDate: new Date(harvestDate),
        price,
        pickupArea,
        imageUrl: imageUrl || null,
        
      },
    });

    await tx.inventoryMovement.create({
      data: {
        listingId: listing.id,
        movementType: 'INITIAL',
        quantity: quantityTotal,
        reason: 'Initial listing stock',
        createdBy: userId,
      },
    });

    return listing;
  });
};

export const searchListings = async ({
  produceType,
  grade,
  minPrice,
  maxPrice,
  pickupArea,
  minQty,
  page = 1,
  limit = 20,
}) => {
  const where = {};

  if (produceType) {
    where.produceType = { contains: produceType, mode: 'insensitive' };
  }
  if (grade) {
    where.grade = { equals: grade, mode: 'insensitive' };
  }
  if (pickupArea) {
    where.pickupArea = { contains: pickupArea, mode: 'insensitive' };
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) where.price.gte = Number(minPrice);
    if (maxPrice !== undefined) where.price.lte = Number(maxPrice);
  }

  const listings = await prisma.listing.findMany({
    where,
    include: {
      vendorProfile: {
        select: { id: true, farmName: true, area: true, verificationStatus: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    skip: (Number(page) - 1) * Number(limit),
    take: Number(limit),
  });

  // Filter by available quantity (quantityTotal - quantityReserved >= minQty)
  if (minQty !== undefined) {
    return listings.filter(
      (l) => l.quantityTotal - l.quantityReserved >= Number(minQty)
    );
  }
  return listings;
};

export const findListingById = (id) => {
  return prisma.listing.findUnique({
    where: { id },
    include: {
      vendorProfile: {
        select: { id: true, userId: true, farmName: true, area: true, verificationStatus: true },
      },
    },
  });
};

export const findListingsByVendor = (vendorProfileId) => {
  return prisma.listing.findMany({
    where: { vendorProfileId },
    orderBy: { createdAt: 'desc' },
  });
};