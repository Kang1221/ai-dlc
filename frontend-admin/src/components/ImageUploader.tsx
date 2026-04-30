'use client';

import React, { useState, useRef } from 'react';
import { Box, Button, Avatar, Typography, CircularProgress, Alert } from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { apiClient } from '@/lib/api-client';
import { ImageUploadResponse } from '@/types';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_MB = 5;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

interface ImageUploaderProps {
  currentUrl?: string;
  onUpload: (url: string) => void;
}

export default function ImageUploader({ currentUrl, onUpload }: ImageUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [previewUrl, setPreviewUrl] = useState(currentUrl || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError('');

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('JPEG, PNG, WebP 형식만 지원됩니다');
      return;
    }

    if (file.size > MAX_SIZE_BYTES) {
      setError(`이미지 크기는 ${MAX_SIZE_MB}MB 이하여야 합니다`);
      return;
    }

    try {
      setIsUploading(true);
      const response = await apiClient.uploadFile<ImageUploadResponse>(
        '/api/admin/menus/upload-image',
        file,
      );
      setPreviewUrl(response.image_url);
      onUpload(response.image_url);
    } catch {
      setError('이미지 업로드에 실패했습니다');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Box data-testid="image-uploader">
      <Typography variant="subtitle2" gutterBottom>
        이미지 (선택)
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 1 }}>
          {error}
        </Alert>
      )}

      <Box display="flex" alignItems="center" gap={2}>
        {previewUrl ? (
          <Avatar
            src={previewUrl}
            variant="rounded"
            sx={{ width: 80, height: 80 }}
          />
        ) : (
          <Avatar variant="rounded" sx={{ width: 80, height: 80 }}>
            <CloudUploadIcon />
          </Avatar>
        )}

        <Button
          variant="outlined"
          component="label"
          disabled={isUploading}
          startIcon={isUploading ? <CircularProgress size={16} /> : <CloudUploadIcon />}
          data-testid="image-upload-button"
        >
          {isUploading ? '업로드 중...' : '이미지 선택'}
          <input
            ref={fileInputRef}
            type="file"
            hidden
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileSelect}
          />
        </Button>
      </Box>
    </Box>
  );
}
