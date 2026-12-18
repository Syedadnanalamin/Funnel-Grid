import { notImplemented } from "../../utils/notImplemented";

// TODO: Upsert an incomplete lead (name/phone captured before submit) for abandoned-cart follow-up.
export const captureIncompleteOrder = notImplemented("orders.captureIncompleteOrder");

// TODO: Validate BD phone, check `blocked_entities`, compute total from page pricing + delivery zone,
// insert order with status "pending". Fire Meta CAPI Purchase event here later.
export const createPublicOrder = notImplemented("orders.createPublicOrder");

// TODO: List orders for pages owned by req.authUser.id with status filter, search & pagination.
export const listClientOrders = notImplemented("orders.listClientOrders");

// TODO: Verify ownership, transition status (pending -> confirmed -> shipped | cancelled).
export const updateOrderStatus = notImplemented("orders.updateOrderStatus");

// TODO: Insert phone number / IP into `blocked_entities` for the current client.
export const blockEntity = notImplemented("orders.blockEntity");
