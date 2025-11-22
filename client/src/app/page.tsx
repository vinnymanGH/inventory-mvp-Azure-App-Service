'use client';

import React, { useEffect, useState } from 'react';
import {
    Container,
    Typography,
    Box,
    Button,
    Card,
    CardContent,
    CardActions,
    Grid,
    IconButton,
    Chip,
    CircularProgress,
    Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';
import { InventoryItem } from '../types/inventory';
import { api } from '../services/api';
import { InventoryForm } from '../components/InventoryForm';

export default function Home() {
    const [items, setItems] = useState<InventoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

    const fetchItems = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await api.getItems();
            setItems(data);
        } catch (err) {
            console.error(err);
            setError('Failed to load inventory items. Ensure backend is running.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
    }, []);

    const handleCreate = async (newItem: InventoryItem) => {
        try {
            await api.createItem(newItem);
            fetchItems();
        } catch (err) {
            console.error(err);
            alert('Failed to create item');
        }
    };

    const handleUpdate = async (updatedItem: InventoryItem) => {
        if (!editingItem?.id) return;
        try {
            await api.updateItem(editingItem.id, updatedItem);
            fetchItems();
        } catch (err) {
            console.error(err);
            alert('Failed to update item');
        }
    };

    const handleDelete = async (id: string, category: string) => {
        if (!confirm('Are you sure you want to delete this item?')) return;
        try {
            await api.deleteItem(id, category);
            fetchItems();
        } catch (err) {
            console.error(err);
            alert('Failed to delete item');
        }
    };

    const openCreateForm = () => {
        setEditingItem(null);
        setIsFormOpen(true);
    };

    const openEditForm = (item: InventoryItem) => {
        setEditingItem(item);
        setIsFormOpen(true);
    };

    return (
        <Container maxWidth="md" sx={{ py: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Typography variant="h4" component="h1" fontWeight="bold">
                    Inventory System
                </Typography>
                <Box>
                    <IconButton onClick={fetchItems} sx={{ mr: 1 }}>
                        <RefreshIcon />
                    </IconButton>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={openCreateForm}
                    >
                        Add Item
                    </Button>
                </Box>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {loading ? (
                <Box display="flex" justifyContent="center" py={8}>
                    <CircularProgress />
                </Box>
            ) : (
                <Grid container spacing={3}>
                    {items.length === 0 && !error && (
                        <Grid item xs={12}>
                            <Typography variant="body1" color="text.secondary" align="center">
                                No items found. Click "Add Item" to start.
                            </Typography>
                        </Grid>
                    )}
                    {items.map((item) => (
                        <Grid item xs={12} sm={6} md={4} key={item.id}>
                            <Card elevation={2}>
                                <CardContent>
                                    <Box display="flex" justifyContent="space-between" mb={1}>
                                        <Typography variant="h6" component="div" noWrap>
                                            {item.name}
                                        </Typography>
                                        <Chip
                                            label={item.category}
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                        />
                                    </Box>
                                    <Typography color="text.secondary" gutterBottom>
                                        Quantity: <strong>{item.quantity}</strong>
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{
                                        display: '-webkit-box',
                                        WebkitLineClamp: 2,
                                        WebkitBoxOrient: 'vertical',
                                        overflow: 'hidden',
                                        height: '40px'
                                    }}>
                                        {item.description || 'No description'}
                                    </Typography>
                                </CardContent>
                                <CardActions>
                                    <IconButton
                                        size="small"
                                        color="primary"
                                        onClick={() => openEditForm(item)}
                                    >
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton
                                        size="small"
                                        color="error"
                                        onClick={() => item.id && handleDelete(item.id, item.category)}
                                    >
                                        <DeleteIcon />
                                    </IconButton>
                                </CardActions>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            <InventoryForm
                open={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                onSubmit={editingItem ? handleUpdate : handleCreate}
                initialData={editingItem}
            />
        </Container>
    );
}
