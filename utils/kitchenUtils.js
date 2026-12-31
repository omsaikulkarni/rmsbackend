function getItemCount(order) {
  return order.items.reduce((sum, item) => sum + item.quantity, 0);
}

function sortOrders(orders) {
  return orders.sort((a, b) => {
    const aCount = getItemCount(a);
    const bCount = getItemCount(b);

    if (aCount !== bCount) {
      return aCount - bCount;
    }

    return new Date(a.createdAt) - new Date(b.createdAt);
  });
}

function groupItems(orders) {
  const grouped = {};

  orders.forEach(order => {
    order.items.forEach(item => {

      const key = item.name.toLowerCase().trim(); // 🔥 FIX

      if (!grouped[key]) {
        grouped[key] = {
          name: item.name,
          totalQty: 0,
          tables: new Set()
        };
      }

      grouped[key].totalQty += item.quantity; // 🔥 IMPORTANT
      grouped[key].tables.add(order.tableNumber);
    });
  });

  const result = Object.values(grouped).map(item => ({
    name: item.name,
    totalQty: item.totalQty,
    tables: Array.from(item.tables)
  }));

  console.log("🔥 GROUPED:", result); // DEBUG

  return result;
}

function getKitchenData(orders) {

  const activeOrders = orders.filter(o => o.status !== "DELIVERED");

  const sorted = sortOrders(activeOrders);
  const grouped = groupItems(sorted);

  return {
    priorityOrders: sorted,
    groupedItems: grouped
  };
}

module.exports = { getKitchenData };