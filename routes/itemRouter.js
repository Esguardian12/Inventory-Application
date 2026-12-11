const { Router } = require("express");
const itemsController = require("../controllers/itemController");

const itemRouter = Router();

itemsRouter.get("/", itemsController.itemsListGet);
itemsRouter.get("/new", itemsController.itemCreateGet);
itemsRouter.post("/new", itemsController.itemCreatePost);
itemsRouter.get("/:id", itemsController.itemDetailGet);
itemsRouter.get("/:id/edit", itemsController.itemUpdateGet);
itemsRouter.post("/:id/edit", itemsController.itemUpdatePost);
itemsRouter.post("/:id/delete", itemsController.itemDeletePost);

module.exports = itemsRouter;