import * as verificationService from '../services/verificationService.js';

export const uploadDocument = async (req, res, next) => {
  try {
    const doc = await verificationService.uploadVendorDocument({
      userId: req.user.userId,
      documentType: req.body.documentType,
      file: req.file,
    });
    res.status(201).json({ document: doc });
  } catch (err) {
    next(err);
  }
};

export const myStatus = async (req, res, next) => {
  try {
    const profile = await verificationService.getMyVerificationStatus(req.user.userId);
    res.json({ profile });
  } catch (err) {
    next(err);
  }
};

export const reviewQueue = async (req, res, next) => {
  try {
    const vendors = await verificationService.getReviewQueue(req.query.status);
    res.json({ vendors });
  } catch (err) {
    next(err);
  }
};

export const reviewVendor = async (req, res, next) => {
  try {
    const updated = await verificationService.submitReview({
      vendorProfileId: req.params.vendorProfileId,
      verifierId: req.user.userId,
      status: req.body.status,
      note: req.body.note,
    });
    res.json({ vendorProfile: updated });
  } catch (err) {
    next(err);
  }
};