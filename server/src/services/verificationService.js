import {
  findVendorByUserId,
  addVerificationDocument,
  listVendorsForReview,
  reviewVendorProfile,
} from '../models/verificationModel.js';
import { uploadToCloudinary } from './uploadService.js';
import { sanitizeText } from '../utils/sanitize.js';

export const uploadVendorDocument = async ({ userId, documentType, file }) => {
  if (!file) {
    const err = new Error('Document file is required');
    err.status = 400;
    throw err;
  }

  const vendorProfile = await findVendorByUserId(userId);
  if (!vendorProfile) {
    const err = new Error('Vendor profile not found');
    err.status = 404;
    throw err;
  }

  const filePath = await uploadToCloudinary(file.buffer);
  return addVerificationDocument({
    vendorProfileId: vendorProfile.id,
    documentType,
    filePath,
  });
};

export const getMyVerificationStatus = async (userId) => {
  const profile = await findVendorByUserId(userId);
  if (!profile) {
    const err = new Error('Vendor profile not found');
    err.status = 404;
    throw err;
  }
  return profile;
};

export const getReviewQueue = (status) => listVendorsForReview(status);

export const submitReview = async ({ vendorProfileId, verifierId, status, note }) => {
  const cleanNote = note ? sanitizeText(note) : '';
  return reviewVendorProfile({
    vendorProfileId: Number(vendorProfileId),
    verifierId,
    status,
    noteContent: cleanNote,
  });
};