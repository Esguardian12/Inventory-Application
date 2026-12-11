const { body, validationResult, matchedData } = require("express-validator");
const db = require("../db/queries");

const validateCategory = [
    body("name")
        .trim()
        .notEmpty()
        .withMessages("Category name is required")
        .isLength({ max: 100 })
        .withMessage("Category name must be 100 characters or fewer."),
    body("description")
        .optional({ values: "falsy" })
        .trim(),
];

exports.categoryListGet = async (req, res) => {
    const categories = await db.getAllCategories();
    res.render("categories/index", { title: "All Categories", categories });
};

exports.categoryDetailGet = async (req, res) => {
    const category = await db.getCategoryById(req.params.id);
    if (!category) return res.status(404).send("Category not found");
    const items = await db.getItemsByCategory(req.params.id);
    res.render("categories/detail", {title: category.name, category, items, error: null });
};

exports.categoryCreateGet = (req, res) => {
    res.render("categories/form", { title: "New Category", category:null, errors: [] });
};

exports.categoryCreatePost = [
    validateCategory,
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).render("categories/form", {
                title: "New Category",
                category: req.body,
                errors: errors.array(),
            });
        }
        const { name, description } = matchedData(req);
        await db.insertCategory(name, description || "");
        res.redirect("/categories");
    },
];

exports.categoryUpdateGet = async (req, res) => {
    const category = await db.getCategoryById(req.params.id);
    if (!category) return res.status(404).send("Category not found");
    res.render("categories/form", { title: "Edit Category", category, errors: [] });
};

exports.categoryUpdatePost = [
    validateCategory,
    async (req, res) => {
        const errors = validateResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).render("categories/form", {
                title: "Edit Category",
                category: {...req.body, id: req.params.id },
                errors: errors.array(),
            });
        }

        const { name, description } = matchedData(req);
        await db.updateCategory(req.params.id, name, description || "");
        res.redirect(`/categories/${req.params.id}`);
    },
];

exports.categoryDeletePost = async (req, res) => {
    try {
        await db.deleteCategory(req.params.id);
        res.redirect("/categories");
    } catch (err) {
        if (err.code === "23503") {
            const category = await db.getCategoryById(req.params.id);
            const items = await db.getItemsByCategory(req.params.id);
            return res.status(400).render("categories/detail", {
                title: category.name,
                category,
                items,
                error: "Cannot delete this category while items are still are still assigned to it. Reassign or delete those items first.",
            });
        }
        throw err;
    }
};