'use client';

import React, { memo } from 'react';
import {
  ListItem, ListItemText, ListItemAvatar, Avatar,
  IconButton, Typography, Box,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import RestaurantIcon from '@mui/icons-material/Restaurant';
import { Menu } from '@/types';

const categoryLabels: Record<string, string> = {
  BREAD: '빵',
  CAKE: '케이크',
  SANDWICH: '샌드위치',
  BEVERAGE: '음료',
  DESSERT: '디저트',
};

interface MenuListItemProps {
  menu: Menu;
  onEdit: () => void;
  onDelete: () => void;
}

function MenuListItem({ menu, onEdit, onDelete }: MenuListItemProps) {
  return (
    <ListItem
      data-testid={`menu-list-item-${menu.id}`}
      divider
      secondaryAction={
        <Box>
          <IconButton
            onClick={onEdit}
            data-testid={`menu-edit-${menu.id}`}
            aria-label="메뉴 수정"
          >
            <EditIcon />
          </IconButton>
          <IconButton
            onClick={onDelete}
            data-testid={`menu-delete-${menu.id}`}
            aria-label="메뉴 삭제"
          >
            <DeleteIcon />
          </IconButton>
        </Box>
      }
    >
      <ListItemAvatar>
        {menu.image_url ? (
          <Avatar src={menu.image_url} alt={menu.name} variant="rounded" />
        ) : (
          <Avatar variant="rounded">
            <RestaurantIcon />
          </Avatar>
        )}
      </ListItemAvatar>
      <ListItemText
        primary={
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="subtitle1">{menu.name}</Typography>
            <Typography variant="body2" color="text.secondary">
              ({categoryLabels[menu.category] || menu.category})
            </Typography>
          </Box>
        }
        secondary={
          <Box>
            <Typography variant="body1" color="primary">
              ₩{menu.price.toLocaleString()}
            </Typography>
            {menu.description && (
              <Typography variant="body2" color="text.secondary">
                {menu.description}
              </Typography>
            )}
          </Box>
        }
      />
    </ListItem>
  );
}

export default memo(MenuListItem);
