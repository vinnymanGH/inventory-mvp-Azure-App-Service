import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    MenuItem,
} from '@mui/material';
import { InventoryItem } from '../types/inventory';

interface InventoryFormProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (item: InventoryItem) => void;
    initialData?: InventoryItem | null;
}

const CATEGORIES = ['Electronics', 'Furniture', 'Office Supplies', 'Other'];

export const InventoryForm: React.FC<InventoryFormProps> = ({
    open,
    onClose,
    onSubmit,
    initialData,
}) => {
    const [formData, setFormData] = useState<InventoryItem>({
        name: '',
        quantity: 0,
        category: 'Other',
        description: '',
    });

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData({
                name: '',
                quantity: 0,
                category: 'Other',
                description: '',
            });
        }
    }, [initialData, open]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: name === 'quantity' ? parseInt(value) || 0 : value,
        }));
    };

    const handleSubmit = () => {
        onSubmit(formData);
        onClose();
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
            <DialogTitle>{initialData ? 'Edit Item' : 'Add New Item'}</DialogTitle>
            <DialogContent>
                <TextField
                    autoFocus
                    margin="dense"
                    name="name"
                    label="Item Name"
                    type="text"
                    fullWidth
                    variant="outlined"
                    value={formData.name}
                    onChange={handleChange}
                    required
                />
                <TextField
                    margin="dense"
                    name="quantity"
                    label="Quantity"
                    type="number"
                    fullWidth
                    variant="outlined"
                    value={formData.quantity}
                    onChange={handleChange}
                    required
                />
                <TextField
                    select
                    margin="dense"
                    name="category"
                    label="Category"
                    fullWidth
                    variant="outlined"
                    value={formData.category}
                    onChange={handleChange}
                >
                    {CATEGORIES.map((option) => (
                        <MenuItem key={option} value={option}>
                            {option}
                        </MenuItem>
                    ))}
                </TextField>
                <TextField
                    margin="dense"
                    name="description"
                    label="Description"
                    type="text"
                    fullWidth
                    variant="outlined"
                    multiline
                    rows={3}
                    value={formData.description || ''}
                    onChange={handleChange}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button onClick={handleSubmit} variant="contained" color="primary">
                    {initialData ? 'Update' : 'Create'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};
