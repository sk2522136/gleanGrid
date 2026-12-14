import * as listingService from '../services/listingService.js';

export const create = async (req, res, next) => {
  try {
    const listing = await listingService.createListing(req.user.userId, req.body, req.file);
    res.status(201).json({ listing });
  } catch (err) {
    next(err);
  }
};

export const adjustStock = async (req, res, next) => {
  try {
    const listing = await listingService.updateStock(req.user.userId, req.params.id, req.body);
    res.json({ listing });
  } catch (err) {
    next(err);
  }
};

export const list = async (req, res, next) => {
  try {
    const listings = await listingService.getListings(req.query);
    res.json({ listings });
  } catch (err) {
    next(err);
  }
};

export const getOne = async (req, res, next) => {
  try {
    const listing = await listingService.getListingDetails(req.params.id);
    res.json({ listing });
  } catch (err) {
    next(err);
  }
};

export const myListings = async (req, res, next) => {
  try {
    const listings = await listingService.getVendorListings(req.user.userId);
    res.json({ listings });
  } catch (err) {
    next(err);
  }
};