import * as orderService from '../services/orderService.js';

export const createOrder = async (req, res, next) => {
  try {
    const order = await orderService.placeOrder(req.user.userId, req.body);
    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
};

export const myOrders = async (req, res, next) => {
  try {
    const orders = await orderService.getMyOrders(req.user);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
};

export const updateStatus = async (req, res, next) => {
  try {
    const order = await orderService.changeOrderStatus({
      orderId: req.params.id,
      user: req.user,
      status: req.body.status,
    });
    res.json({ order });
  } catch (err) {
    next(err);
  }
};

export const vendorLedger = async (req, res, next) => {
  try {
    const movements = await orderService.getVendorLedger(req.user.userId);
    res.json({ movements });
  } catch (err) {
    next(err);
  }
};