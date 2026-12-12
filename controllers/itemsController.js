const { body, validationResult, matchedData } = require("express-validator");
const db = require("../db/queries");

const validateItem = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Game title is required.")
    .isLength({ max: 150 })
    .withMessage("Title must be 150 characters or fewer."),
  body("price")
    .isFloat({ min: 0 })
    .withMessage("Price must be a valid number of 0 or higher."),
  body("stock_quantity")
    .isInt({ min: 0 })
    .withMessage("Stock quantity must be a whole number of 0 or higher."),
  body("category_id")
    .isInt({ min: 1 })
    .withMessage("Please select a valid category."),
];

exports.itemsListGet = async (req, res) => {
  const items = await db.getAllItems();
  res.render("items/index", { title: "All Games", items });
};

exports.itemDetailGet = async (req, res) => {
  const item = await db.getItemById(req.params.id);
  if (!item) return res.status(404).send("Item not found");
  const developers = await db.getItemDevelopers(req.params.id);
  res.render("items/detail", { title: item.title, item, developers });
};

exports.itemCreateGet = async (req, res) => {
  const categories = await db.getAllCategories();
  const developers = await db.getAllDevelopers();
  res.render("items/form", {
    title: "Add New Game",
    item: null,
    categories,
    developers,
    selectedDeveloperIds: [],
    errors: [],
  });
};

exports.itemCreatePost = [
  validateItem,
  async (req, res) => {
    const rawDevs = req.body.developerIds || [];
    const developerIds = (Array.isArray(rawDevs) ? rawDevs : [rawDevs]).map(Number);

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const categories = await db.getAllCategories();
      const developers = await db.getAllDevelopers();
      return res.status(400).render("items/form", {
        title: "Add New Game",
        item: req.body,
        categories,
        developers,
        selectedDeveloperIds: developerIds,
        errors: errors.array(),
      });
    }

    const { title, price, stock_quantity, category_id } = matchedData(req);
    await db.insertItem({ title, price, stock_quantity, category_id, developerIds });
    res.redirect("/items");
  },
];

exports.itemUpdateGet = async (req, res) => {
  const item = await db.getItemById(req.params.id);
  if (!item) return res.status(404).send("Item not found");
  const categories = await db.getAllCategories();
  const developers = await db.getAllDevelopers();
  const itemDevs = await db.getItemDevelopers(req.params.id);
  const selectedDeveloperIds = itemDevs.map((d) => d.id);

  res.render("items/form", {
    title: "Edit Game",
    item,
    categories,
    developers,
    selectedDeveloperIds,
    errors: [],
  });
};

exports.itemUpdatePost = [
  validateItem,
  async (req, res) => {
    const rawDevs = req.body.developerIds || [];
    const developerIds = (Array.isArray(rawDevs) ? rawDevs : [rawDevs]).map(Number);

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const categories = await db.getAllCategories();
      const developers = await db.getAllDevelopers();
      return res.status(400).render("items/form", {
        title: "Edit Game",
        item: { ...req.body, id: req.params.id },
        categories,
        developers,
        selectedDeveloperIds: developerIds,
        errors: errors.array(),
      });
    }

    const { title, price, stock_quantity, category_id } = matchedData(req);
    await db.updateItem(req.params.id, { title, price, stock_quantity, category_id, developerIds });
    res.redirect(`/items/${req.params.id}`);
  },
];

exports.itemDeletePost = async (req, res) => {
  await db.deleteItem(req.params.id);
  res.redirect("/items");
};
