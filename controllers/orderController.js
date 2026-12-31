const Order = require("../models/Order");
const Menu = require("../models/Menu");
const { getKitchenData } = require("../utils/kitchenUtils");

// ===============================
// CREATE ORDER
// ===============================
exports.createOrder = async (req, res) => {
  try {

    const { tableNumber, items } = req.body;

    let totalAmount = 0;

    const orderItems = await Promise.all(
      items.map(async (item) => {

        const menuItem = await Menu.findById(item.menuItemId);

        if (!menuItem) {
          throw new Error(`Menu item not found`);
        }

        const itemTotal = menuItem.price * item.quantity;
        totalAmount += itemTotal;

        return {
          menuItemId: menuItem._id,
          name: menuItem.name,
          price: menuItem.price,
          quantity: item.quantity,
          itemTotal
        };
      })
    );

    // 🔥 ALWAYS NEW ORDER
    const order = new Order({
      tableNumber,
      staffId: req.user.userId,
      items: orderItems,
      totalAmount,
      status: "PENDING"
    });

    await order.save();

    const populatedOrder = await Order.findById(order._id);

    if (req.io) {
      req.io.emit("new_order", populatedOrder);
      await emitKitchenAndDashboard(req.io);
    }

    res.status(201).json(populatedOrder);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ===============================
// GET ALL ORDERS
// ===============================
exports.getOrders = async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 });
  res.json(orders);
};

// ===============================
// 🔥 NEW: GET ALL ORDERS BY TABLE
// ===============================
exports.getOrdersByTable = async (req, res) => {
  try {

    const tableNumber = parseInt(req.params.tableNumber);

    const orders = await Order.find({
      tableNumber,
      status: { $ne: "DELIVERED" }
    }).sort({ createdAt: 1 });

    res.json(orders);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// ===============================
// UPDATE STATUS
// ===============================
exports.updateOrderStatus = async (req, res) => {
  try {

    const { status } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    order.status = status;
    await order.save();

    if (req.io) {
      req.io.emit("order_status_updated", order);
      await emitKitchenAndDashboard(req.io);
    }

    res.json(order);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// ===============================
// COMMON EMIT
// ===============================
async function emitKitchenAndDashboard(io) {

  const allOrders = await Order.find({
    status: { $ne: "DELIVERED" }
  });

  const kitchenData = getKitchenData(allOrders);

  io.emit("kitchen_update", kitchenData);

  console.log("🔥 LIVE SYNC DONE");
}