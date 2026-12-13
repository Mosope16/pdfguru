'use client';

import {useState, useCallback, useEffect} from 'react';
import {ToolPageLayout} from '../components/ToolPageLayout';
import {deletePages, formatFileSize, getPDFInfo} from '../utils/pdf';
import {formatPageRanges, parsePageRanges} from '../utils/pageRanges';
import {usePdfThumbnails} from '../hooks/usePdfThumbnails';
import type {UploadedFile} from '../types';
import {
  ArrowDownTrayIcon,
  CheckCircleIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';
import {Icon} from '@astryxdesign/core/Icon';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Text, Heading} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {Button} from '@astryxdesign/core/Button';
import {Divider} from '@astryxdesign/core/Divider';
import {Badge} from '@astryxdesign/core/Badge';
import {Banner} from '@astryxdesign/core/Banner';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {TextInput} from '@astryxdesign/core/TextInput';
import {MetadataList, MetadataListItem} from '@astryxdesign/core/MetadataList';

export function DeletePage() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [mode, setMode] = useState<'pages' | 'range'>('pages');
  const [rangeInput, setRangeInput] = useState('');

  const activeFile = uploadedFiles[0]?.file ?? null;
  const {thumbnails} = usePdfThumbnails(activeFile, pageCount, 260);

  const handleFilesChange = useCallback(
    (files: UploadedFile[]) => {
      setUploadedFiles(files);
      setError(null);
      setResult(null);
      setSelectedPages(new Set());
      setPageCount(0);
      setRangeInput('');
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
        setDownloadUrl(null);
      }
    },
    [downloadUrl],
  );

  useEffect(() => {
    if (!activeFile) return;
    let cancelled = false;
    getPDFInfo(activeFile)
      .then(info => {
        if (!cancelled) setPageCount(info.pageCount);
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

  const handlePageToggle = useCallback((pageIndex: number) => {
    setSelectedPages(prev => {
      const next = new Set(prev);
      if (next.has(pageIndex)) {
        next.delete(pageIndex);
      } else {
        next.add(pageIndex);
      }
      setRangeInput(formatPageRanges(next));
      return next;
    });
  }, []);

  const handleRangeChange = useCallback(
    (value: string) => {
      setRangeInput(value);
      setSelectedPages(parsePageRanges(value, pageCount));
    },
    [pageCount],
  );

  const handleDelete = useCallback(async () => {
    if (!activeFile || selectedPages.size === 0) return;
    if (selectedPages.size >= pageCount) {
      setError('Keep at least 1 page in the output document.');
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      const pageIndices = Array.from(selectedPages).sort((a, b) => a - b);
      const deletedBlob = await deletePages(activeFile, pageIndices);
      setResult(deletedBlob);
      setDownloadUrl(URL.createObjectURL(deletedBlob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete pages');
    } finally {
      setProcessing(false);
    }
  }, [activeFile, selectedPages, pageCount]);

  const handleDownload = useCallback(() => {
    if (!downloadUrl) return;
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = 'deleted_pages.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [downloadUrl]);

  const remainingPages = Math.max(0, pageCount - selectedPages.size);
  const canProcess = Boolean(activeFile) && selectedPages.size > 0 && remainingPages > 0;

  return (
    <ToolPageLayout
      tool={{
        id: 'delete',
        name: 'Delete Pages',
        description: 'Click sheets to mark them for removal or type a page range.',
        icon: TrashIcon,
        category: 'Pages',
      }}
      showFileUpload={true}
      uploadAccept="application/pdf"
      uploadMultiple={false}
      maxFiles={1}
      uploadedFiles={uploadedFiles}
      onFilesChange={handleFilesChange}
      processing={processing}
      onProcess={handleDelete}
      onDownload={handleDownload}
      downloadLabel="Download Trimmed PDF"
      canProcess={canProcess}
      hasResult={Boolean(result)}
      processLabel="Delete Selected Pages"
      sidebar={
        <VStack gap={4}>
          <Card padding={4} className="paper-sheet">
            <VStack gap={4} align="start">
              <HStack justify="between" align="center" width="100%">
                <Heading level={2} type="display-3" weight="semibold">
                  Delete selection
                </Heading>
                <Badge label={String(selectedPages.size)} variant="error" />
              </HStack>

              <Divider />

              <SegmentedControl
                label="Page selection mode"
                value={mode}
                layout="fill"
                onChange={v => setMode(v as 'pages' | 'range')}
              >
                <SegmentedControlItem value="pages" label="Click sheets" />
                <SegmentedControlItem value="range" label="Page range" />
              </SegmentedControl>

              {mode === 'range' && (
                <TextInput
                  label="Pages to delete"
                  value={rangeInput}
                  onChange={handleRangeChange}
                  placeholder="1-3, 5, 7-9"
                  description="Type page numbers or ranges separated by commas."
                  width="100%"
                  hasClear
                />
              )}

              <MetadataList orientation="vertical" columns="single">
                <MetadataListItem label="Original pages">
                  <Text type="code" size="sm" hasTabularNumbers>
                    {pageCount}
                  </Text>
                </MetadataListItem>
                <MetadataListItem label="Marked to delete">
                  <Text type="code" size="sm" hasTabularNumbers>
                    {selectedPages.size}
                  </Text>
                </MetadataListItem>
                <MetadataListItem label="Remaining pages">
                  <Text type="code" size="sm" hasTabularNumbers>
                    {remainingPages}
                  </Text>
                </MetadataListItem>
              </MetadataList>

              {pageCount > 0 && remainingPages === 0 && (
                <Banner
                  status="warning"
                  title="Keep at least one page"
                  description="Deselect one or more pages so the output PDF is not empty."
                />
              )}

              {error && <Banner status="error" title="Delete failed" description={error} />}

              <Button
                label={processing ? 'Removing pages...' : 'Delete Selected Pages'}
                variant="primary"
                size="lg"
                width="100%"
                isDisabled={!canProcess || processing}
                isLoading={processing}
                onClick={handleDelete}
              />
            </VStack>
          </Card>

          {result && (
            <Card padding={4} className="paper-sheet paper-sheet-selected">
              <VStack gap={3} align="start">
                <HStack gap={2} align="center">
                  <Icon icon={CheckCircleIcon} size="md" color="success" />
                  <Heading level={3} weight="semibold">
                    Trimmed PDF ready
                  </Heading>
                </HStack>
                <MetadataList orientation="vertical" columns="single">
                  <MetadataListItem label="Output file">deleted_pages.pdf</MetadataListItem>
                  <MetadataListItem label="Output size">
                    <Text type="code" size="sm" hasTabularNumbers>
                      {formatFileSize(result.size)}
                    </Text>
                  </MetadataListItem>
                </MetadataList>
                <Button
                  label="Download Trimmed PDF"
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
      {pageCount > 0 && (
        <Card padding={4} className="paper-sheet">
          <VStack gap={4}>
            <HStack justify="between" align="center" wrap="wrap" gap={2}>
              <Heading level={2} type="display-3" weight="semibold">
                Click sheets to remove
              </Heading>
              {selectedPages.size > 0 && (
                <Button
                  label="Clear selection"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSelectedPages(new Set());
                    setRangeInput('');
                  }}
                />
              )}
            </HStack>

            <Divider />

            <Grid columns={{minWidth: 165, repeat: 'fit'}} gap={4}>
              {Array.from({length: pageCount}, (_, pageIndex) => {
                const isMarked = selectedPages.has(pageIndex);
                const thumb = thumbnails[pageIndex];

                return (
                  <ClickableCard
                    key={pageIndex}
                    label={`Toggle page ${pageIndex + 1} for deletion`}
                    padding={3}
                    onClick={() => handlePageToggle(pageIndex)}
                    className={
                      isMarked
                        ? 'paper-sheet paper-sheet-danger'
                        : 'paper-sheet paper-sheet-interactive'
                    }
                  >
                    <VStack gap={2}>
                      <HStack justify="between" align="center">
                        <Text type="code" size="sm" hasTabularNumbers>
                          Page {pageIndex + 1}
                        </Text>
                        <StatusDot
                          variant={isMarked ? 'error' : 'neutral'}
                          label={isMarked ? 'Marked for deletion' : 'Keep page'}
                        />
                      </HStack>
                      <VStack className="paper-thumb-viewport" padding={2}>
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={`Page ${pageIndex + 1}`}
                            className="paper-thumb-img"
                          />
                        ) : (
                          <Skeleton width="100%" height={160} />
                        )}
                      </VStack>
                    </VStack>
                  </ClickableCard>
                );
              })}
            </Grid>
          </VStack>
        </Card>
      )}
    </ToolPageLayout>
  );
}
