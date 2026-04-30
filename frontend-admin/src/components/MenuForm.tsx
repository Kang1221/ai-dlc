'use client';

import React, { useState, FormEvent } from 'react';
import {
  Box, TextField, Button, Select, MenuItem, FormControl,
  InputLabel, FormHelperText,
} from '@mui/material';
import { Menu, Category, MenuCreateRequest, MenuUpdateRequest } from '@/types';
import ImageUploader from './ImageUploader';

interface MenuFormProps {
  menu?: Menu;
  onSubmit: (data: MenuCreateRequest | MenuUpdateRequest) => void;
  onCancel: () => void;
}

const categories = Object.values(Category);
const categoryLabels: Record<Category, string> = {
  [Category.BREAD]: '빵',
  [Category.CAKE]: '케이크',
  [Category.SANDWICH]: '샌드위치',
  [Category.BEVERAGE]: '음료',
  [Category.DESSERT]: '디저트',
};

export default function MenuForm({ menu, onSubmit, onCancel }: MenuFormProps) {
  const [name, setName] = useState(menu?.name || '');
  const [price, setPrice] = useState(menu?.price?.toString() || '');
  const [description, setDescription] = useState(menu?.description || '');
  const [category, setCategory] = useState<Category | ''>(menu?.category || '');
  const [imageUrl, setImageUrl] = useState(menu?.image_url || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = '메뉴명을 입력해 주세요';
    if (!price.trim()) {
      newErrors.price = '가격을 입력해 주세요';
    } else {
      const priceNum = parseInt(price);
      if (isNaN(priceNum) || priceNum < 1 || priceNum > 1000000) {
        newErrors.price = '가격은 1원 이상 1,000,000원 이하여야 합니다';
      }
    }
    if (!category) newErrors.category = '카테고리를 선택해 주세요';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const data: MenuCreateRequest = {
      name: name.trim(),
      price: parseInt(price),
      description: description.trim() || undefined,
      category: category as Category,
      image_url: imageUrl || undefined,
    };
    onSubmit(data);
  };

  return (
    <Box component="form" onSubmit={handleSubmit} data-testid="menu-form">
      <TextField
        fullWidth
        label="메뉴명"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={!!errors.name}
        helperText={errors.name}
        margin="normal"
        required
        inputProps={{ 'data-testid': 'menu-form-name', maxLength: 100 }}
      />
      <TextField
        fullWidth
        label="가격"
        type="number"
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        error={!!errors.price}
        helperText={errors.price}
        margin="normal"
        required
        inputProps={{ 'data-testid': 'menu-form-price', min: 1, max: 1000000 }}
      />
      <TextField
        fullWidth
        label="설명"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        margin="normal"
        multiline
        rows={2}
        inputProps={{ 'data-testid': 'menu-form-description', maxLength: 500 }}
      />
      <FormControl fullWidth margin="normal" error={!!errors.category} required>
        <InputLabel>카테고리</InputLabel>
        <Select
          value={category}
          onChange={(e) => setCategory(e.target.value as Category)}
          label="카테고리"
          data-testid="menu-form-category"
        >
          {categories.map((cat) => (
            <MenuItem key={cat} value={cat}>
              {categoryLabels[cat]}
            </MenuItem>
          ))}
        </Select>
        {errors.category && <FormHelperText>{errors.category}</FormHelperText>}
      </FormControl>

      <Box my={2}>
        <ImageUploader
          currentUrl={imageUrl || undefined}
          onUpload={(url) => setImageUrl(url)}
        />
      </Box>

      <Box display="flex" gap={1} justifyContent="flex-end" mt={2}>
        <Button onClick={onCancel} data-testid="menu-form-cancel">
          취소
        </Button>
        <Button
          type="submit"
          variant="contained"
          data-testid="menu-form-submit"
        >
          저장
        </Button>
      </Box>
    </Box>
  );
}
