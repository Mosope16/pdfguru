'use client';

import {useState, useCallback, useEffect} from 'react';
import {ToolPageLayout} from '../components/ToolPageLayout';
import {formatFileSize, splitPDF, getPDFInfo} from '../utils/pdf';
import {formatPageRanges, parsePageRanges} from '../utils/pageRanges';
import {usePdfThumbnails} from '../hooks/usePdfThumbnails';
import type {UploadedFile} from '../types';
import {
  ArrowDownTrayIcon,
  CheckCircleIcon,
  DocumentIcon,
  ScissorsIcon,
} from '@heroicons/react/24/outline';
import {Icon} from '@astryxdesign/core/Icon';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Text, Heading} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {Button} from '@astryxdesign/core/Button';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Divider} from '@astryxdesign/core/Divider';
import {Badge} from '@astryxdesign/core/Badge';
import {Banner} from '@astryxdesign/core/Banner';
import {List, ListItem} from '@astryxdesign/core/List';
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {RadioList, RadioListItem} from '@astryxdesign/core/RadioList';
import {TextInput} from '@astryxdesign/core/TextInput';
import {MetadataList, MetadataListItem} from '@astryxdesign/core/MetadataList';

export function SplitPage() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<Blob[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloadUrls, setDownloadUrls] = useState<string[]>([]);
  const [splitMode, setSplitMode] = useState<'pages' | 'range'>('pages');
  const [pageRange, setPageRange] = useState('');
  const [totalPages, setTotalPages] = useState(0);

  const activeFile = uploadedFiles[0]?.file ?? null;
  const {thumbnails} = usePdfThumbnails(activeFile, totalPages, 260);
  const selectedIndices = parsePageRanges(pageRange, totalPages);

  const handleFilesChange = useCallback(
    (files: UploadedFile[]) => {
      setUploadedFiles(files);
      setError(null);
      setResult(null);
      downloadUrls.forEach(url => URL.revokeObjectURL(url));
      setDownloadUrls([]);
      setTotalPages(0);
      setPageRange('');
    },
    [downloadUrls],
  );

  useEffect(() => {
    if (!activeFile) return;
    let cancelled = false;
    getPDFInfo(activeFile)
      .then(info => {
        if (!cancelled) {
          setTotalPages(info.pageCount);
        }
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

  const toggleRangePage = useCallback(
    (pageIndex: number) => {
      setSplitMode('range');
      const next = new Set(selectedIndices);
      if (next.has(pageIndex)) {
        next.delete(pageIndex);
      } else {
        next.add(pageIndex);
      }
      setPageRange(formatPageRanges(next));
    },
    [selectedIndices],
  );

  const handleSplit = useCallback(async () => {
    if (!activeFile) {
      setError('Add 1 PDF file to split.');
      return;
    }
    if (splitMode === 'range' && !pageRange.trim()) {
      setError('Enter a page range such as 1-3, 5, 7-9.');
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      const ranges =
        splitMode === 'pages'
          ? Array.from({length: totalPages}, (_, i) => `${i + 1}`).join(',')
          : pageRange;
      const blobs = await splitPDF(activeFile, ranges);
      setResult(blobs);
      setDownloadUrls(blobs.map(blob => URL.createObjectURL(blob)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to split PDF');
    } finally {
      setProcessing(false);
    }
  }, [activeFile, splitMode, pageRange, totalPages]);

  const handleDownload = useCallback(
    (index: number) => {
      if (!downloadUrls[index]) return;
      const a = document.createElement('a');
      a.href = downloadUrls[index];
      a.download = `split-${index + 1}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    },
    [downloadUrls],
  );

  const handleDownloadAll = useCallback(() => {
    downloadUrls.forEach((url, i) => {
      const a = document.createElement('a');
      a.href = url;
      a.download = `split-${i + 1}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  }, [downloadUrls]);

  const canProcess =
    Boolean(activeFile) &&
    totalPages > 0 &&
    (splitMode === 'pages' || pageRange.trim().length > 0);

  return (
    <ToolPageLayout
      tool={{
        id: 'split',
        name: 'Split PDF',
        description: 'Separate every page into its own PDF or split out specific page ranges.',
        icon: ScissorsIcon,
        category: 'Pages',
      }}
      showFileUpload={true}
      uploadAccept="application/pdf"
      uploadMultiple={false}
      maxFiles={1}
      uploadedFiles={uploadedFiles}
      onFilesChange={handleFilesChange}
      processing={processing}
      onProcess={handleSplit}
      onDownload={handleDownloadAll}
      downloadLabel="Download All"
      canProcess={canProcess}
      hasResult={Boolean(result && result.length > 0)}
      processLabel="Split PDF"
      sidebar={
        <VStack gap={4}>
          <Card padding={4} className="paper-sheet">
            <VStack gap={4} align="start">
              <HStack justify="between" align="center" width="100%">
                <Heading level={2} type="display-3" weight="semibold">
                  Split options
                </Heading>
                <Badge label={String(totalPages)} variant="neutral" />
              </HStack>

              <Divider />

              <RadioList
                label="Split mode"
                value={splitMode}
                onChange={v => setSplitMode(v as 'pages' | 'range')}
                orientation="vertical"
              >
                <RadioListItem
                  value="pages"
                  label="Split every page"
                  description="Each page becomes an individual PDF"
                  startContent={<Icon icon={DocumentIcon} size="sm" color="secondary" />}
                />
                <RadioListItem
                  value="range"
                  label="Split by page range"
                  description="Each comma-separated range becomes a PDF"
                  startContent={<Icon icon={ScissorsIcon} size="sm" color="secondary" />}
                />
              </RadioList>

              {splitMode === 'range' && (
                <TextInput
                  label="Page ranges"
                  value={pageRange}
                  onChange={setPageRange}
                  placeholder="1-3, 5, 7-9"
                  description="Comma-separated ranges create separate output files."
                  width="100%"
                  hasClear
                />
              )}

              <MetadataList orientation="vertical" columns="single">
                <MetadataListItem label="Total pages">
                  <Text type="code" size="sm" hasTabularNumbers>
                    {totalPages}
                  </Text>
                </MetadataListItem>
              </MetadataList>

              {error && <Banner status="error" title="Split failed" description={error} />}

              <Button
                label={processing ? 'Splitting PDF...' : 'Split PDF'}
                variant="primary"
                size="lg"
                width="100%"
                isDisabled={!canProcess || processing}
                isLoading={processing}
                onClick={handleSplit}
              />
            </VStack>
          </Card>

          {result && result.length > 0 && (
            <Card padding={4} className="paper-sheet paper-sheet-selected">
              <VStack gap={3} align="start">
                <HStack justify="between" align="center" width="100%">
                  <HStack gap={2} align="center">
                    <Icon icon={CheckCircleIcon} size="md" color="success" />
                    <Heading level={3} weight="semibold">
                      Split files ready
                    </Heading>
                  </HStack>
                  <Badge label={String(result.length)} variant="success" />
                </HStack>

                <List hasDividers density="compact" edge="flush">
                  {result.map((blob, i) => (
                    <ListItem
                      key={i}
                      label={`split-${i + 1}.pdf`}
                      description={
                        <Text type="code" size="sm" color="secondary" hasTabularNumbers>
                          {formatFileSize(blob.size)}
                        </Text>
                      }
                      endContent={
                        <IconButton
                          label={`Download split-${i + 1}.pdf`}
                          icon={<Icon icon={ArrowDownTrayIcon} size="sm" />}
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDownload(i)}
                        />
                      }
                    />
                  ))}
                </List>

                <Button
                  label="Download All"
                  variant="primary"
                  size="md"
                  width="100%"
                  icon={<Icon icon={ArrowDownTrayIcon} size="sm" />}
                  onClick={handleDownloadAll}
                />
              </VStack>
            </Card>
          )}
        </VStack>
      }
    >
      {totalPages > 0 && (
        <Card padding={4} className="paper-sheet">
          <VStack gap={4}>
            <HStack justify="between" align="center" wrap="wrap" gap={2}>
              <Heading level={2} type="display-3" weight="semibold">
                Page sheets
              </Heading>
              <Text type="supporting" color="secondary">
                {splitMode === 'pages'
                  ? 'Every sheet exports as an individual file'
                  : 'Click sheets to add or remove them from the range'}
              </Text>
            </HStack>

            <Divider />

            <Grid columns={{minWidth: 165, repeat: 'fit'}} gap={4}>
              {Array.from({length: totalPages}, (_, pageIndex) => {
                const isSelected = splitMode === 'pages' || selectedIndices.has(pageIndex);
                const thumb = thumbnails[pageIndex];

                return (
                  <ClickableCard
                    key={pageIndex}
                    label={`Toggle page ${pageIndex + 1} in split selection`}
                    padding={3}
                    onClick={() => toggleRangePage(pageIndex)}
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
                          label={isSelected ? 'Included' : 'Not selected'}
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
