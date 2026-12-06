import * as adminService from '../services/adminService.js';

export const createVerifier = async (req, res, next) => {
  try {
    const verifier = await adminService.createVerifier(req.body);
    res.status(201).json({ verifier });
  } catch (err) {
    next(err);
  }
};

export const listUsers = async (req, res, next) => {
  try {
    const users = await adminService.getAllUsers();
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

export const getActivity = async (req, res, next) => {
  try {
    const activity = await adminService.getSystemActivity();
    res.json(activity);
  } catch (err) {
    next(err);
  }
};