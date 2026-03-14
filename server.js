const express = require('express');
const path = require('path');
const { CosmosClient } = require("@azure/cosmos");
require('dotenv').config();

const app = express();
app.use(express.json());

// تحديد مسار الملفات العامة (CSS, JS, Images)
const publicPath = path.join(__dirname, 'public');
app.use(express.static(publicPath));

// إعداد Cosmos DB
const endpoint = process.env.COSMOS_ENDPOINT || "";
const key = process.env.COSMOS_KEY || "";
let container;

if (endpoint && key) {
    const client = new CosmosClient({ endpoint, key });
    container = client.database("QuizDB").container("Items");
}

// API: جلب البيانات
app.get('/api/quizzes', async (req, res) => {
    try {
        if (!container) return res.json([]);
        const { resources } = await container.items.readAll().fetchAll();
        res.json(resources);
    } catch (err) { res.status(500).send(err.message); }
});

// API: إضافة كويز
app.post('/api/quizzes', async (req, res) => {
    try {
        const { resource } = await container.items.create(req.body);
        res.status(201).json(resource);
    } catch (err) { res.status(500).send(err.message); }
});

// توجيه أي طلب لصفحة index.html (هذا هو الحل لـ ENOENT)
app.get('*', (req, res) => {
    res.sendFile(path.join(publicPath, 'index.html'));
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));