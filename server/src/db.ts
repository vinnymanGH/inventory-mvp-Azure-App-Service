import { CosmosClient, Database, Container } from '@azure/cosmos';
import dotenv from 'dotenv';

dotenv.config();

const endpoint = process.env.COSMOS_DB_ENDPOINT;
const key = process.env.COSMOS_DB_KEY;
const databaseName = 'InventoryDB';
const containerName = 'Items';

let database: Database;
let container: Container;

export const initDatabase = async () => {
    if (!endpoint || !key) {
        console.warn('Cosmos DB credentials not found in environment variables.');
        return;
    }

    try {
        const client = new CosmosClient({ endpoint, key });

        // Create Database if not exists
        const { database: db } = await client.databases.createIfNotExists({ id: databaseName });
        database = db;
        console.log(`Database '${databaseName}' initialized.`);

        // Create Container if not exists
        const { container: c } = await db.containers.createIfNotExists({
            id: containerName,
            partitionKey: '/category'
        });
        container = c;
        console.log(`Container '${containerName}' initialized.`);
    } catch (error) {
        console.error('Error initializing Cosmos DB:', error);
        throw error;
    }
};

export const getContainer = () => {
    if (!container) {
        throw new Error('Database not initialized. Call initDatabase() first.');
    }
    return container;
};
