import { InventoryItem } from '../types/inventory';

// In production, this should be set to the Container App URL.
// For local dev, it defaults to localhost:3001.
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export const api = {
    getItems: async (): Promise<InventoryItem[]> => {
        const response = await fetch(`${API_URL}/items`);
        if (!response.ok) throw new Error('Failed to fetch items');
        return response.json();
    },

    createItem: async (item: InventoryItem): Promise<InventoryItem> => {
        const response = await fetch(`${API_URL}/items`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item),
        });
        if (!response.ok) throw new Error('Failed to create item');
        return response.json();
    },

    updateItem: async (id: string, item: InventoryItem): Promise<InventoryItem> => {
        const response = await fetch(`${API_URL}/items/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(item),
        });
        if (!response.ok) throw new Error('Failed to update item');
        return response.json();
    },

    deleteItem: async (id: string, category: string): Promise<void> => {
        const response = await fetch(`${API_URL}/items/${id}?category=${encodeURIComponent(category)}`, {
            method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to delete item');
    },
};
