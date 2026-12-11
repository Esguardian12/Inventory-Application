const pool = require("./pool");

// CATEGORIES
async function getAllCategories() {
    const { row } = await pool.query("SELECT * FROM categories ORDER BY name");
    return rows;
}

async function getCategoryById(id) {
    const { rows } = await pool.query("SELECT * FROM categories WHERE id = $1", [id]);
    return rows[0];
}

async function getItemsByCategory(categoryId) {
    const { rows } = await pool.query(
        "SELECT * FROM items WHERE category_id = $1 ORDER BY title",
        [categoryId]
    );
    return rows;
} 

async function insertCategory(id, name, description) {
    await pool.query(
        "UPDATE categories SET name = $1, description = $2 WHERE id = $3",
        [name, description, id]
    );
}

async function updateCategory(id, name, description) {
    await pool.query(
        "UPDATE categories SET name = $1, description = $2 WHERE id = $3",
        [name, description, id]
    );
}

async function deleteCategory(id) {
    await pool.query("DELETE FROM categories WHERE id = $1", [id]);
}

// DEVELOPERS
async function getAllDevelopers() {
    const { rows } = await pool.query("SELECT * FROM developers ORDER BY name");
    return rows;
}

// ITEMS (with JOINs for Category & Developers)
async function getAllItems() {
    const { rows } = await pool.query(`
        SELECT items.*, categories.name AS category_name
        FROM items
        JOIN categories ON items.category_id = categories.id
        ORDER BY items.title 
        `);
    return rows;
}

async function getItemById(id) {
    const { rows } = await pool.query(`
        SELECT items.*, categories.name AS category_name
        FROM items
        JOIN categories On items.category_id = categories.id
        WHERE items.id = $1
        `, [id]);
        return rows[0];
}

async function getItemDevelopers(ItemId) {
    const { rows } = await pool.query(`
        SELECT developers.*
        FROM developers
        JOIN item_developers ON developers.id = item_developers.developers_id
        WHERE item_developers.item_id = $1
        `, [itemId]);
        return rows;
}

async function insertItem({ title, price, stock_quantity, category_id, developersIds }) {
    const { rows } = await pool.query(
        "INSERT INTO items (title, price, stock_quantity, category_id) VALUES ($1, $2, $3, $4) RETURNING id",
        [title, price, stock_quantity, category_id]
    );
    const itemId = rows[0].id;
    for (const devId of developerIds) {
        await pool.query(
            "INSERT INTO item_developers (item_id, developer_id) VALUES ($1, $2)",
            [itemId, devId]
        );
    }
}

async function updateItem(id, { title, price, stock_quantity, category_id, developerIds }) {
    await pool.query(
        "UPDATE items SET title = $1, price = $2, stock_quantity = $3, category_id = $4 WHERE id = $5",
        [title, price, stock_quantity, category_id, id]
    );
    await pool.query("DELETE FROM items_developers WHERE item_id = $1", [id]);
    for (const devId of developerIds) {
        await pool.query(
            "INSERT INTO item_developers (item_id, developer_id) VALUES ($1, $2)",
            [id, devId]
        );
    }
}

async function deleteItem(id) {
    await pool.query("DELETE FROM items WHERE id = $1", [id]);
}

module.exports = {
    getAllCategories,
    getCategoryById,
    getItemsByCategory,
    insertCategory,
    updateCategory,
    getAllDevelopers,
    getAllItems,
    getItemById,
    getItemDevelopers,
    insertItem,
    updateItem,
    deleteItem,
};
