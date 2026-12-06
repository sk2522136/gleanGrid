import * as orderModel from '../models/orderModel.js';

export const placeOrder = (buyerId, { listingId, quantity }) => {
  return orderModel.placeOrderAtomic({
    buyerId,
    listingId: Number(listingId),
    quantity: Number(quantity),
  });
};

export const getMyOrders = (user) => {
  if (user.role === 'VENDOR') {
    return orderModel.findOrdersForVendor(user.userId);
  }
  return orderModel.findOrdersForBuyer(user.userId);
};

export const changeOrderStatus = ({ orderId, user, status }) => {
  return orderModel.updateOrderStatusAtomic({
    orderId: Number(orderId),
    actorId: user.userId,
    actorRole: user.role,
    nextStatus: status,
  });
};

export const getVendorLedger = (vendorUserId) => {
  return orderModel.getLedgerByVendor(vendorUserId);
};