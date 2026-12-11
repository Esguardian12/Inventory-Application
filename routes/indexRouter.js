const { Router } = require("express");
const db = require("../db/queries");

const indexRouter = Router();

indexRouter.get("/", async (req, res) => {
    const categories = await db.getAllCategories();
    const items = await db.getAllItems();
    res.render("index", {
        title: "Game Store Inventory",
        categories,
        items,
    });
});

module.exports = indexRouter;