'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box, Typography, Button, List, Select, MenuItem,
  FormControl, InputLabel, Dialog, DialogTitle, DialogContent,
  Alert, CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Menu, Category, MenuCreateRequest, MenuUpdateRequest } from '@/types';
import { apiClient, getApiErrorMessage } from '@/lib/api-client';
import MenuForm from '@/components/MenuForm';
import MenuListItem from '@/components/MenuListItem';
import ConfirmDialog from '@/components/ConfirmDialog';

const categories = Object.values(Category);
const categoryLabels: Record<string, string> = {
  BREAD: '빵', CAKE: '케이크', SANDWICH: '샌드위치',
  BEVERAGE: '음료', DESSERT: '디저트',
};

export default function MenuManagementPage() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingMenu, setEditingMenu] = useState<Menu | undefined>();
  const [deleteTarget, setDeleteTarget] = useState<Menu | null>(null);

  const loadMenus = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await apiClient.get<Menu[]>('/api/admin/menus');
      setMenus(data);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenus();
  }, [loadMenus]);

  const filteredMenus = selectedCategory === 'ALL'
    ? menus
    : menus.filter((m) => m.category === selectedCategory);

  const handleCreate = useCallback(async (data: MenuCreateRequest | MenuUpdateRequest) => {
    try {
      setError('');
      const newMenu = await apiClient.post<Menu>('/api/admin/menus', data);
      setMenus((prev) => [...prev, newMenu]);
      setFormOpen(false);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }, []);

  const handleUpdate = useCallback(async (data: MenuCreateRequest | MenuUpdateRequest) => {
    if (!editingMenu) return;
    try {
      setError('');
      const updated = await apiClient.put<Menu>(
        `/api/admin/menus/${editingMenu.id}`,
        data,
      );
      setMenus((prev) => prev.map((m) => (m.id === editingMenu.id ? updated : m)));
      setEditingMenu(undefined);
      setFormOpen(false);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }, [editingMenu]);

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;
    try {
      setError('');
      await apiClient.delete(`/api/admin/menus/${deleteTarget.id}`);
      setMenus((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  }, [deleteTarget]);

  const openCreateForm = () => {
    setEditingMenu(undefined);
    setFormOpen(true);
  };

  const openEditForm = (menu: Menu) => {
    setEditingMenu(menu);
    setFormOpen(true);
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={8}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" component="h1">
          메뉴 관리
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={openCreateForm}
          data-testid="add-menu-button"
        >
          메뉴 등록
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <FormControl sx={{ mb: 2, minWidth: 150 }}>
        <InputLabel>카테고리</InputLabel>
        <Select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          label="카테고리"
          size="small"
          data-testid="menu-category-filter"
        >
          <MenuItem value="ALL">전체</MenuItem>
          {categories.map((cat) => (
            <MenuItem key={cat} value={cat}>
              {categoryLabels[cat]}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {filteredMenus.length === 0 ? (
        <Typography color="text.secondary" textAlign="center" py={4}>
          등록된 메뉴가 없습니다
        </Typography>
      ) : (
        <List>
          {filteredMenus.map((menu) => (
            <MenuListItem
              key={menu.id}
              menu={menu}
              onEdit={() => openEditForm(menu)}
              onDelete={() => setDeleteTarget(menu)}
            />
          ))}
        </List>
      )}

      {/* 메뉴 등록/수정 다이얼로그 */}
      <Dialog open={formOpen} onClose={() => setFormOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingMenu ? '메뉴 수정' : '메뉴 등록'}</DialogTitle>
        <DialogContent>
          <MenuForm
            menu={editingMenu}
            onSubmit={editingMenu ? handleUpdate : handleCreate}
            onCancel={() => setFormOpen(false)}
          />
        </DialogContent>
      </Dialog>

      {/* 삭제 확인 다이얼로그 */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="메뉴 삭제"
        message={`"${deleteTarget?.name}" 메뉴를 삭제하시겠습니까?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        confirmLabel="삭제"
        confirmColor="error"
      />
    </Box>
  );
}
