import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initDatabase, getContainer } from './db';
import { InventoryItem } from './models/inventoryItem';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize Database
initDatabase().catch(err => {
    console.error('Failed to connect to database on startup:', err);
});

// Root Endpoint
app.get('/', (req: Request, res: Response) => {
    res.send('Inventory MVP Backend is Running');
});

// GET /api/items - List all items
app.get('/api/items', async (req: Request, res: Response) => {
    try {
        const container = getContainer();
        const { resources: items } = await container.items
            .query('SELECT * FROM c')
            .fetchAll();
        res.json(items);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error fetching items');
    }
});

// POST /api/items - Create new item
app.post('/api/items', async (req: Request, res: Response) => {
    try {
        const newItem: InventoryItem = {
            id: uuidv4(),
            ...req.body
        };

        // Basic validation
        if (!newItem.name || !newItem.category || newItem.quantity === undefined) {
            return res.status(400).send('Missing required fields (name, category, quantity)');
        }

        const container = getContainer();
        const { resource: createdItem } = await container.items.create(newItem);
        res.status(201).json(createdItem);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error creating item');
    }
});

// PUT /api/items/:id - Update item
app.put('/api/items/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const updatedItem: InventoryItem = { ...req.body, id };

        if (!updatedItem.category) {
            return res.status(400).send('Category is required for updates (Partition Key)');
        }

        const container = getContainer();
        const { resource: result } = await container
            .item(id, updatedItem.category)
            .replace(updatedItem);

        res.json(result);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error updating item');
    }
});

// DELETE /api/items/:id - Delete item
app.delete('/api/items/:id', async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        // In a real app, we might need to look up the category first if not provided
        // For simplicity, we'll expect category in query param or body, or try to look it up
        // But for this MVP, let's assume the client sends the category in the query string?
        // Or simpler: The delete request body or query param MUST contain the partition key (category).

        const category = req.query.category as string;

        if (!category) {
            return res.status(400).send('Category (partition key) is required in query params to delete');
        }

        const container = getContainer();
        await container.item(id, category).delete();
        res.status(204).send();
    } catch (error) {
        console.error(error);
        res.status(500).send('Error deleting item');
    }
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
