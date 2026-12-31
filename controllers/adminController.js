const Order = require("../models/Order");

// ===============================
// DASHBOARD
// ===============================
exports.getDashboardMetrics = async (req, res) => {
  try {

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const orders = await Order.find();

    const todayOrders = orders.filter(o => new Date(o.createdAt) >= today);

    const totalOrders = orders.length;
    const totalSales = orders.reduce((sum, o) => sum + o.totalAmount, 0);

    const deliveredOrders = orders.filter(o => o.status === "DELIVERED").length;
    const pendingOrders = orders.filter(o => o.status === "PENDING").length;
    const preparingOrders = orders.filter(o => o.status === "PREPARING").length;
    const readyOrders = orders.filter(o => o.status === "READY").length;

    const data = {
      totalOrders,
      todayOrders: todayOrders.length,
      totalSales,
      deliveredOrders,
      pendingOrders,
      preparingOrders,
      readyOrders
    };

    // 🔥 SOCKET LIVE UPDATE
    if (req.io) {
      req.io.emit("dashboard_update", data);
    }

    res.json(data);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};


// ===============================
// MONTHLY REPORT
// ===============================
exports.getMonthlyReport = async (req, res) => {
  try {

    const year = new Date().getFullYear();

    const orders = await Order.find({
      createdAt: {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31`)
      }
    });

    const monthlyData = Array(12).fill(0);

    orders.forEach(order => {
      const month = new Date(order.createdAt).getMonth();
      monthlyData[month] += order.totalAmount;
    });

    res.json({
      months: [
        "Jan","Feb","Mar","Apr","May","Jun",
        "Jul","Aug","Sep","Oct","Nov","Dec"
      ],
      sales: monthlyData
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};