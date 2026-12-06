import {
  createListingWithLedger,
  searchListings,
  findListingById,
  findListingsByVendor,
} from '../models/listingModel.js';
import { findVendorByUserId } from '../models/verificationModel.js';
import { getAreaWeather } from './weatherService.js';

export const createListing = async (userId, payload) => {
  const vendorProfile = await findVendorByUserId(userId);
  if (!vendorProfile) {
    const err = new Error('Vendor profile not found');
    err.status = 404;
    throw err;
  }

  if (vendorProfile.verificationStatus !== 'APPROVED') {
    const err = new Error('Only verified vendors can create produce listings');
    err.status = 403;
    throw err;
  }

  return createListingWithLedger({
    vendorProfileId: vendorProfile.id,
    userId,
    ...payload,
  });
};

export const getListings = async (query) => {
  const listings = await searchListings(query);
  return listings.map((item) => ({
    ...item,
    availableQuantity: item.quantityTotal - item.quantityReserved,
    isVerified: item.vendorProfile.verificationStatus === 'APPROVED',
  }));
};

export const getListingDetails = async (id) => {
  const listing = await findListingById(Number(id));
  if (!listing) {
    const err = new Error('Listing not found');
    err.status = 404;
    throw err;
  }

  const weather = await getAreaWeather(listing.pickupArea);

  return {
    ...listing,
    availableQuantity: listing.quantityTotal - listing.quantityReserved,
    isVerified: listing.vendorProfile.verificationStatus === 'APPROVED',
    weather,
  };
};

export const getVendorListings = async (userId) => {
  const vendorProfile = await findVendorByUserId(userId);
  if (!vendorProfile) {
    const err = new Error('Vendor profile not found');
    err.status = 404;
    throw err;
  }
  return findListingsByVendor(vendorProfile.id);
};