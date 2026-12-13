'use client';

import {useState, useCallback} from 'react';
import {FileInput} from '@astryxdesign/core/FileInput';
import {Button} from '@astryxdesign/core/Button';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Icon} from '@astryxdesign/core/Icon';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {Badge} from '@astryxdesign/core/Badge';
import {List, ListItem} from '@astryxdesign/core/List';
import {Banner} from '@astryxdesign/core/Banner';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {
  ArrowDownIcon,
  ArrowUpIcon,
  DocumentTextIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import {formatFileSize, validatePDFFile, validateImageFile} from '../utils/pdf';
import type {UploadedFile} from '../types';

interface FileUploadProps {
  accept?: string;
  isMultiple?: boolean;
  maxFiles?: number;
  maxSizeMB?: number;
  value: UploadedFile[];
  onChange: (files: UploadedFile[]) => void;
  onFilesReady?: (files: File[]) => void;
  label?: string;
  description?: string;
  showPreviews?: boolean;
  disabled?: boolean;
}

export function FileUpload({
  accept = 'application/pdf',
  isMultiple = true,
  maxFiles = 20,
  maxSizeMB = 100,
  value,
  onChange,
  onFilesReady,
  label = 'Select PDF files',
  description = 'Drop PDF files here or click to choose from disk',
  showPreviews = true,
  disabled = false,
}: FileUploadProps) {
  const [errors, setErrors] = useState<string[]>([]);
  const maxSizeBytes = maxSizeMB * 1024 * 1024;

  const validateFile = useCallback(
    (file: File): {valid: boolean; error?: string} => {
      if (accept.includes('pdf') && file.type === 'application/pdf') {
        return validatePDFFile(file, maxSizeMB);
      }
      if (accept.includes('image') && file.type.startsWith('image/')) {
        return validateImageFile(file, maxSizeMB);
      }
      if (accept.includes('pdf') && file.name.toLowerCase().endsWith('.pdf')) {
        return validatePDFFile(file, maxSizeMB);
      }
      if (file.size > maxSizeBytes) {
        return {valid: false, error: `File size must be under ${maxSizeMB} MB`};
      }
      return {valid: false, error: 'Unsupported file type'};
    },
    [accept, maxSizeMB, maxSizeBytes],
  );

  const processFiles = useCallback(
    (incoming: File | File[] | null) => {
      if (!incoming) return;
      const fileArray = Array.isArray(incoming) ? incoming : [incoming];
      const baseList = isMultiple ? value : [];
      const newFiles: UploadedFile[] = [];
      const nextErrors: string[] = [];

      for (const file of fileArray) {
        const validation = validateFile(file);
        if (!validation.valid) {
          nextErrors.push(`${file.name}: ${validation.error ?? 'Invalid file'}`);
          continue;
        }
        if (
          isMultiple &&
          baseList.some(f => f.file.name === file.name && f.file.size === file.size)
        ) {
          nextErrors.push(`${file.name}: Already added`);
          continue;
        }
        if (baseList.length + newFiles.length >= maxFiles) {
          nextErrors.push(`${file.name}: Maximum ${maxFiles} files allowed`);
          continue;
        }

        const id = `${file.name}-${file.size}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        newFiles.push({
          id,
          file,
          name: file.name,
          size: file.size,
          type: file.type || 'application/pdf',
          status: 'pending',
          preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
        });
      }

      setErrors(nextErrors);
      if (newFiles.length > 0) {
        const updatedFiles = [...baseList, ...newFiles];
        onChange(updatedFiles);
        onFilesReady?.(newFiles.map(f => f.file));
      }
    },
    [isMultiple, value, maxFiles, validateFile, onChange, onFilesReady],
  );

  const removeFile = useCallback(
    (id: string) => {
      const target = value.find(f => f.id === id);
      if (target?.preview) {
        URL.revokeObjectURL(target.preview);
      }
      onChange(value.filter(f => f.id !== id));
    },
    [value, onChange],
  );

  const clearAll = useCallback(() => {
    value.forEach(f => {
      if (f.preview) URL.revokeObjectURL(f.preview);
    });
    setErrors([]);
    onChange([]);
  }, [value, onChange]);

  const reorderFiles = useCallback(
    (fromIndex: number, toIndex: number) => {
      const next = [...value];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      onChange(next);
    },
    [value, onChange],
  );

  const totalSize = value.reduce((sum, f) => sum + f.size, 0);
  const atLimit = value.length >= maxFiles;

  return (
    <VStack gap={4}>
      <FileInput
        mode="dropzone"
        label={label}
        description={`${description} (${isMultiple ? `up to ${maxFiles} files` : 'single file'}, max ${maxSizeMB} MB)`}
        accept={accept}
        isMultiple={isMultiple}
        maxFiles={maxFiles}
        maxSize={maxSizeBytes}
        isDisabled={disabled || (isMultiple && atLimit)}
        disabledMessage={
          isMultiple && atLimit ? `Maximum of ${maxFiles} files reached.` : undefined
        }
        placeholder={isMultiple ? 'Drop PDF files here or browse' : 'Drop a PDF file here or browse'}
        value={showPreviews ? null : isMultiple ? value.map(v => v.file) : value[0]?.file ?? null}
        onChange={processFiles}
        status={errors.length > 0 ? {type: 'error', message: errors[0]} : undefined}
        width="100%"
      />

      {errors.length > 1 && (
        <Banner
          status="error"
          title="Some files could not be added"
          description={errors.join(' ')}
          isDismissable
          onDismiss={() => setErrors([])}
        />
      )}

      {value.length > 0 && showPreviews && (
        <VStack gap={3}>
          <HStack justify="between" align="center" wrap="wrap" gap={2}>
            <HStack gap={2} align="center">
              <StatusDot variant="success" label="Files loaded" />
              <Text type="label" weight="semibold">
                Loaded files
              </Text>
              <Badge label={String(value.length)} variant="neutral" />
              <Text type="code" size="sm" color="secondary" hasTabularNumbers>
                {formatFileSize(totalSize)}
              </Text>
            </HStack>
            <Button
              label="Clear files"
              variant="ghost"
              size="sm"
              icon={<Icon icon={TrashIcon} size="sm" />}
              onClick={clearAll}
              isDisabled={disabled}
            />
          </HStack>

          <List hasDividers density="balanced" edge="flush">
            {value.map((uploadedFile, index) => (
              <ListItem
                key={uploadedFile.id}
                label={uploadedFile.name}
                description={
                  <Text type="code" size="sm" color="secondary" hasTabularNumbers>
                    {formatFileSize(uploadedFile.size)}
                  </Text>
                }
                startContent={<Icon icon={DocumentTextIcon} size="md" color="accent" />}
                endContent={
                  <HStack gap={1} align="center">
                    {isMultiple && value.length > 1 && (
                      <>
                        <IconButton
                          label={`Move ${uploadedFile.name} up`}
                          icon={<Icon icon={ArrowUpIcon} size="sm" />}
                          size="sm"
                          variant="ghost"
                          isDisabled={index === 0 || disabled}
                          onClick={() => reorderFiles(index, index - 1)}
                        />
                        <IconButton
                          label={`Move ${uploadedFile.name} down`}
                          icon={<Icon icon={ArrowDownIcon} size="sm" />}
                          size="sm"
                          variant="ghost"
                          isDisabled={index === value.length - 1 || disabled}
                          onClick={() => reorderFiles(index, index + 1)}
                        />
                      </>
                    )}
                    <IconButton
                      label={`Remove ${uploadedFile.name}`}
                      icon={<Icon icon={TrashIcon} size="sm" color="error" />}
                      size="sm"
                      variant="ghost"
                      isDisabled={disabled}
                      onClick={() => removeFile(uploadedFile.id)}
                    />
                  </HStack>
                }
              />
            ))}
          </List>
        </VStack>
      )}
    </VStack>
  );
}
