'use client';

import {useState, useCallback, useEffect} from 'react';
import {ToolPageLayout} from '../components/ToolPageLayout';
import {formatFileSize, getPDFInfo, organizePDF} from '../utils/pdf';
import {usePdfThumbnails} from '../hooks/usePdfThumbnails';
import type {UploadedFile} from '../types';
import type {PDFPageInfo} from '../utils/pdf';
import {
  ArrowDownTrayIcon,
  ArrowLeftIcon,
  ArrowPathIcon,
  ArrowRightIcon,
  ArrowsRightLeftIcon,
  CheckCircleIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import {Icon} from '@astryxdesign/core/Icon';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Text, Heading} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Button} from '@astryxdesign/core/Button';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Divider} from '@astryxdesign/core/Divider';
import {Badge} from '@astryxdesign/core/Badge';
import {Banner} from '@astryxdesign/core/Banner';
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {MetadataList, MetadataListItem} from '@astryxdesign/core/MetadataList';

interface OrganizedPage {
  id: string;
  pageIndex: number;
  rotation: number;
}

export function OrganizePage() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [pages, setPages] = useState<OrganizedPage[]>([]);
  const [pageInfo, setPageInfo] = useState<PDFPageInfo[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const activeFile = uploadedFiles[0]?.file ?? null;
  const {thumbnails} = usePdfThumbnails(activeFile, pageInfo.length, 280);

  const handleFilesChange = useCallback(
    (files: UploadedFile[]) => {
      setUploadedFiles(files);
      setError(null);
      setResult(null);
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
        setDownloadUrl(null);
      }
      setPages([]);
      setPageInfo([]);
      setSelectedIds(new Set());
    },
    [downloadUrl],
  );

  useEffect(() => {
    if (!activeFile) return;
    let cancelled = false;
    getPDFInfo(activeFile)
      .then(info => {
        if (cancelled) return;
        setPageInfo(info.pages);
        setPages(
          info.pages.map(page => ({
            id: `page-${page.index}`,
            pageIndex: page.index,
            rotation: page.rotation,
          })),
        );
      })
      .catch(err => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to read PDF pages');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeFile]);

  const toggleSelection = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const selectAllPages = useCallback(() => {
    if (selectedIds.size === pages.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(pages.map(p => p.id)));
    }
  }, [pages, selectedIds.size]);

  const deleteSelectedPages = useCallback(() => {
    if (selectedIds.size === 0) return;
    setPages(prev => prev.filter(p => !selectedIds.has(p.id)));
    setSelectedIds(new Set());
  }, [selectedIds]);

  const rotatePage = useCallback((id: string, delta: number) => {
    setPages(prev =>
      prev.map(p => (p.id === id ? {...p, rotation: (p.rotation + delta + 360) % 360} : p)),
    );
  }, []);

  const movePage = useCallback((index: number, delta: -1 | 1) => {
    const target = index + delta;
    setPages(prev => {
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  }, []);

  const removeSinglePage = useCallback((id: string) => {
    setPages(prev => prev.filter(p => p.id !== id));
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const resetPages = useCallback(() => {
    setPages(
      pageInfo.map(page => ({
        id: `page-${page.index}`,
        pageIndex: page.index,
        rotation: page.rotation,
      })),
    );
    setSelectedIds(new Set());
  }, [pageInfo]);

  const handleOrganize = useCallback(async () => {
    if (!activeFile) {
      setError('Add 1 PDF file to organize.');
      return;
    }
    if (pages.length === 0) {
      setError('Keep at least 1 page before saving.');
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      const pageOrder = pages.map(p => p.pageIndex);
      const rotations = new Map(pages.map(p => [p.pageIndex, p.rotation]));
      const blob = await organizePDF(activeFile, pageOrder, rotations);
      setResult(blob);
      setDownloadUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to organize PDF');
    } finally {
      setProcessing(false);
    }
  }, [activeFile, pages]);

  const handleDownload = useCallback(() => {
    if (!downloadUrl) return;
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = 'organized.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [downloadUrl]);

  const canProcess = Boolean(activeFile) && pages.length > 0;

  return (
    <ToolPageLayout
      tool={{
        id: 'organize',
        name: 'Organize Pages',
        description: 'Reorder, rotate, or remove individual PDF sheets on a visual page grid.',
        icon: ArrowsRightLeftIcon,
        category: 'Pages',
      }}
      showFileUpload={true}
      uploadAccept="application/pdf"
      uploadMultiple={false}
      maxFiles={1}
      uploadedFiles={uploadedFiles}
      onFilesChange={handleFilesChange}
      processing={processing}
      onProcess={handleOrganize}
      onDownload={handleDownload}
      downloadLabel="Download Organized PDF"
      canProcess={canProcess}
      hasResult={Boolean(result)}
      processLabel="Save Organized PDF"
      sidebar={
        <VStack gap={4}>
          <Card padding={4} className="paper-sheet">
            <VStack gap={4} align="start">
              <HStack justify="between" align="center" width="100%">
                <Heading level={2} type="display-3" weight="semibold">
                  Page summary
                </Heading>
                <Badge label={String(pages.length)} variant="neutral" />
              </HStack>

              <Divider />

              <MetadataList orientation="vertical" columns="single">
                <MetadataListItem label="Original pages">
                  <Text type="code" size="sm" hasTabularNumbers>
                    {pageInfo.length}
                  </Text>
                </MetadataListItem>
                <MetadataListItem label="Kept pages">
                  <Text type="code" size="sm" hasTabularNumbers>
                    {pages.length}
                  </Text>
                </MetadataListItem>
                <MetadataListItem label="Selected">
                  <Text type="code" size="sm" hasTabularNumbers>
                    {selectedIds.size}
                  </Text>
                </MetadataListItem>
              </MetadataList>

              {error && <Banner status="error" title="Organization failed" description={error} />}

              <Button
                label={processing ? 'Saving PDF...' : 'Save Organized PDF'}
                variant="primary"
                size="lg"
                width="100%"
                isDisabled={!canProcess || processing}
                isLoading={processing}
                onClick={handleOrganize}
              />

              {pageInfo.length > 0 && (
                <Button
                  label="Reset all changes"
                  variant="ghost"
                  size="sm"
                  width="100%"
                  onClick={resetPages}
                />
              )}
            </VStack>
          </Card>

          {result && (
            <Card padding={4} className="paper-sheet paper-sheet-selected">
              <VStack gap={3} align="start">
                <HStack gap={2} align="center">
                  <Icon icon={CheckCircleIcon} size="md" color="success" />
                  <Heading level={3} weight="semibold">
                    Organized PDF ready
                  </Heading>
                </HStack>
                <MetadataList orientation="vertical" columns="single">
                  <MetadataListItem label="Output file">organized.pdf</MetadataListItem>
                  <MetadataListItem label="Output size">
                    <Text type="code" size="sm" hasTabularNumbers>
                      {formatFileSize(result.size)}
                    </Text>
                  </MetadataListItem>
                </MetadataList>
                <Button
                  label="Download Organized PDF"
                  variant="primary"
                  size="md"
                  width="100%"
                  icon={<Icon icon={ArrowDownTrayIcon} size="sm" />}
                  onClick={handleDownload}
                />
              </VStack>
            </Card>
          )}
        </VStack>
      }
    >
      {pages.length > 0 && (
        <Card padding={4} className="paper-sheet">
          <VStack gap={4}>
            <HStack justify="between" align="center" wrap="wrap" gap={3}>
              <HStack gap={2} align="center">
                <Heading level={2} type="display-3" weight="semibold">
                  Page sheets
                </Heading>
                <Badge label={String(pages.length)} variant="neutral" />
              </HStack>

              <HStack gap={2} wrap="wrap">
                <Button
                  label={selectedIds.size === pages.length ? 'Deselect all' : 'Select all'}
                  variant="secondary"
                  size="sm"
                  onClick={selectAllPages}
                />
                {selectedIds.size > 0 && (
                  <Button
                    label={`Delete selected (${selectedIds.size})`}
                    variant="destructive"
                    size="sm"
                    icon={<Icon icon={TrashIcon} size="sm" />}
                    onClick={deleteSelectedPages}
                  />
                )}
              </HStack>
            </HStack>

            <Divider />

            <Grid columns={{minWidth: 185, repeat: 'fit'}} gap={4}>
              {pages.map((page, index) => {
                const isSelected = selectedIds.has(page.id);
                const thumb = thumbnails[page.pageIndex];

                return (
                  <Card
                    key={page.id}
                    padding={3}
                    className={
                      isSelected
                        ? 'paper-sheet paper-sheet-selected'
                        : 'paper-sheet paper-sheet-interactive'
                    }
                  >
                    <VStack gap={3}>
                      <HStack justify="between" align="center">
                        <CheckboxInput
                          value={isSelected}
                          onChange={() => toggleSelection(page.id)}
                          label={`Page ${page.pageIndex + 1}`}
                        />
                        <Text type="code" size="sm" color="secondary" hasTabularNumbers>
                          {page.rotation}°
                        </Text>
                      </HStack>

                      <VStack className="paper-thumb-viewport" padding={2}>
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={`Page ${page.pageIndex + 1}`}
                            className="paper-thumb-img"
                            style={{transform: `rotate(${page.rotation}deg)`}}
                          />
                        ) : (
                          <Skeleton width="100%" height={180} />
                        )}
                      </VStack>

                      <HStack justify="between" align="center" gap={1}>
                        <HStack gap={1}>
                          <IconButton
                            label={`Move page ${page.pageIndex + 1} earlier`}
                            icon={<Icon icon={ArrowLeftIcon} size="sm" />}
                            size="sm"
                            variant="ghost"
                            isDisabled={index === 0}
                            onClick={() => movePage(index, -1)}
                          />
                          <IconButton
                            label={`Move page ${page.pageIndex + 1} later`}
                            icon={<Icon icon={ArrowRightIcon} size="sm" />}
                            size="sm"
                            variant="ghost"
                            isDisabled={index === pages.length - 1}
                            onClick={() => movePage(index, 1)}
                          />
                        </HStack>
                        <HStack gap={1}>
                          <IconButton
                            label={`Rotate page ${page.pageIndex + 1} 90 degrees`}
                            icon={<Icon icon={ArrowPathIcon} size="sm" />}
                            size="sm"
                            variant="secondary"
                            onClick={() => rotatePage(page.id, 90)}
                          />
                          <IconButton
                            label={`Remove page ${page.pageIndex + 1}`}
                            icon={<Icon icon={TrashIcon} size="sm" color="error" />}
                            size="sm"
                            variant="ghost"
                            onClick={() => removeSinglePage(page.id)}
                          />
                        </HStack>
                      </HStack>
                    </VStack>
                  </Card>
                );
              })}
            </Grid>
          </VStack>
        </Card>
      )}
    </ToolPageLayout>
  );
}
