export interface InventoryItem {
    id?: string; // Optional for new items
    name: string;
    quantity: number;
    category: string;
    description?: string;
}
