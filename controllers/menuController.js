const Menu = require("../models/Menu");

// @desc    Get all menu items
// @route   GET /api/menu
// @access  Public or Protected depending on requirement
exports.getMenu = async (req, res) => {
  try {
    const menuItems = await Menu.find();
    res.json(menuItems);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// @desc    Create a menu item
// @route   POST /api/menu
// @access  Protected/Admin
exports.createMenuItem = async (req, res) => {
  try {
    const { name, price, category } = req.body;

    const menuItem = new Menu({
      name,
      price,
      category
    });

    await menuItem.save();
    res.status(201).json(menuItem);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// @desc    Update a menu item
// @route   PUT /api/menu/:id
// @access  Protected/Admin
exports.updateMenuItem = async (req, res) => {
  try {
    const { name, price, category } = req.body;

    let menuItem = await Menu.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ error: "Menu item not found" });
    }

    menuItem.name = name || menuItem.name;
    menuItem.price = price || menuItem.price;
    menuItem.category = category || menuItem.category;

    await menuItem.save();
    res.json(menuItem);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

// @desc    Delete a menu item
// @route   DELETE /api/menu/:id
// @access  Protected/Admin
exports.deleteMenuItem = async (req, res) => {
  try {
    const menuItem = await Menu.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ error: "Menu item not found" });
    }

    await menuItem.deleteOne();
    res.json({ message: "Menu item removed" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};
