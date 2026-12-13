'use client';

import {useState, useCallback, useEffect} from 'react';
import {ToolPageLayout} from '../components/ToolPageLayout';
import {extractPages, formatFileSize, getPDFInfo} from '../utils/pdf';
import {formatPageRanges, parsePageRanges} from '../utils/pageRanges';
import {usePdfThumbnails} from '../hooks/usePdfThumbnails';
import type {UploadedFile} from '../types';
import {
  ArrowDownTrayIcon,
  CheckCircleIcon,
  DocumentDuplicateIcon,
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

export function ExtractPage() {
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

  const handleExtract = useCallback(async () => {
    if (!activeFile || selectedPages.size === 0) return;

    setProcessing(true);
    setError(null);

    try {
      const pageIndices = Array.from(selectedPages).sort((a, b) => a - b);
      const extractedBlob = await extractPages(activeFile, pageIndices);
      setResult(extractedBlob);
      setDownloadUrl(URL.createObjectURL(extractedBlob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract pages');
    } finally {
      setProcessing(false);
    }
  }, [activeFile, selectedPages]);

  const handleDownload = useCallback(() => {
    if (!downloadUrl) return;
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = 'extracted_pages.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [downloadUrl]);

  const canProcess = Boolean(activeFile) && selectedPages.size > 0;

  return (
    <ToolPageLayout
      tool={{
        id: 'extract',
        name: 'Extract Pages',
        description: 'Pick individual sheets or enter a range to export as a standalone PDF.',
        icon: DocumentDuplicateIcon,
        category: 'Pages',
      }}
      showFileUpload={true}
      uploadAccept="application/pdf"
      uploadMultiple={false}
      maxFiles={1}
      uploadedFiles={uploadedFiles}
      onFilesChange={handleFilesChange}
      processing={processing}
      onProcess={handleExtract}
      onDownload={handleDownload}
      downloadLabel="Download Extracted PDF"
      canProcess={canProcess}
      hasResult={Boolean(result)}
      processLabel="Extract Selected Pages"
      sidebar={
        <VStack gap={4}>
          <Card padding={4} className="paper-sheet">
            <VStack gap={4} align="start">
              <HStack justify="between" align="center" width="100%">
                <Heading level={2} type="display-3" weight="semibold">
                  Extract selection
                </Heading>
                <Badge label={String(selectedPages.size)} variant="info" />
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
                  label="Pages to extract"
                  value={rangeInput}
                  onChange={handleRangeChange}
                  placeholder="1-3, 5, 7-9"
                  description="Type page numbers or ranges separated by commas."
                  width="100%"
                  hasClear
                />
              )}

              <MetadataList orientation="vertical" columns="single">
                <MetadataListItem label="Total pages">
                  <Text type="code" size="sm" hasTabularNumbers>
                    {pageCount}
                  </Text>
                </MetadataListItem>
                <MetadataListItem label="Selected pages">
                  <Text type="code" size="sm" hasTabularNumbers>
                    {selectedPages.size}
                  </Text>
                </MetadataListItem>
              </MetadataList>

              {error && <Banner status="error" title="Extract failed" description={error} />}

              <Button
                label={processing ? 'Extracting pages...' : 'Extract Selected Pages'}
                variant="primary"
                size="lg"
                width="100%"
                isDisabled={!canProcess || processing}
                isLoading={processing}
                onClick={handleExtract}
              />
            </VStack>
          </Card>

          {result && (
            <Card padding={4} className="paper-sheet paper-sheet-selected">
              <VStack gap={3} align="start">
                <HStack gap={2} align="center">
                  <Icon icon={CheckCircleIcon} size="md" color="success" />
                  <Heading level={3} weight="semibold">
                    Extracted PDF ready
                  </Heading>
                </HStack>
                <MetadataList orientation="vertical" columns="single">
                  <MetadataListItem label="Output file">extracted_pages.pdf</MetadataListItem>
                  <MetadataListItem label="Output size">
                    <Text type="code" size="sm" hasTabularNumbers>
                      {formatFileSize(result.size)}
                    </Text>
                  </MetadataListItem>
                </MetadataList>
                <Button
                  label="Download Extracted PDF"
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
                Click sheets to extract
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
                const isSelected = selectedPages.has(pageIndex);
                const thumb = thumbnails[pageIndex];

                return (
                  <ClickableCard
                    key={pageIndex}
                    label={`Toggle page ${pageIndex + 1} for extraction`}
                    padding={3}
                    onClick={() => handlePageToggle(pageIndex)}
                    className={
                      isSelected
                        ? 'paper-sheet paper-sheet-selected'
                        : 'paper-sheet paper-sheet-interactive'
                    }
                  >
                    <VStack gap={2}>
                      <HStack justify="between" align="center">
                        <Text type="code" size="sm" hasTabularNumbers>
                          Page {pageIndex + 1}
                        </Text>
                        <StatusDot
                          variant={isSelected ? 'accent' : 'neutral'}
                          label={isSelected ? 'Selected for extraction' : 'Not selected'}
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
