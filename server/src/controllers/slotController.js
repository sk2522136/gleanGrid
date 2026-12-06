import * as slotModel from '../models/slotModel.js';
import { findVendorByUserId } from '../models/verificationModel.js';

export const createSlot = async (req, res, next) => {
  try {
    const vendorProfile = await findVendorByUserId(req.user.userId);
    if (!vendorProfile) {
      return res.status(404).json({ error: 'Vendor profile not found' });
    }
    const slot = await slotModel.createPickupSlot({
      vendorProfileId: vendorProfile.id,
      ...req.body,
    });
    res.status(201).json({ slot });
  } catch (err) {
    next(err);
  }
};

export const getVendorSlots = async (req, res, next) => {
  try {
    const slots = await slotModel.listSlotsByVendor(Number(req.params.vendorProfileId));
    res.json({ slots });
  } catch (err) {
    next(err);
  }
};

export const bookSlot = async (req, res, next) => {
  try {
    const order = await slotModel.bookSlotForOrderAtomic({
      buyerId: req.user.userId,
      orderId: Number(req.body.orderId),
      slotId: Number(req.body.slotId),
    });
    res.json({ order });
  } catch (err) {
    next(err);
  }
};