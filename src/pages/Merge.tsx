'use client';

import {useState, useCallback, useEffect} from 'react';
import {ToolPageLayout} from '../components/ToolPageLayout';
import {formatFileSize, getPDFInfo, mergePDFs} from '../utils/pdf';
import type {UploadedFile} from '../types';
import {
  ArrowDownTrayIcon,
  CheckCircleIcon,
  DocumentPlusIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';
import {Icon} from '@astryxdesign/core/Icon';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Text, Heading} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {Button} from '@astryxdesign/core/Button';
import {Divider} from '@astryxdesign/core/Divider';
import {Badge} from '@astryxdesign/core/Badge';
import {Banner} from '@astryxdesign/core/Banner';
import {List, ListItem} from '@astryxdesign/core/List';
import {MetadataList, MetadataListItem} from '@astryxdesign/core/MetadataList';

export function MergePage() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [pageCounts, setPageCounts] = useState<Record<string, number>>({});
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const missing = uploadedFiles.filter(f => pageCounts[f.id] === undefined);
    if (missing.length === 0) return;

    Promise.all(
      missing.map(async item => {
        try {
          const info = await getPDFInfo(item.file);
          return [item.id, info.pageCount] as const;
        } catch {
          return [item.id, 0] as const;
        }
      }),
    ).then(entries => {
      if (cancelled) return;
      setPageCounts(prev => {
        const next = {...prev};
        for (const [id, count] of entries) {
          next[id] = count;
        }
        return next;
      });
    });

    return () => {
      cancelled = true;
    };
  }, [uploadedFiles, pageCounts]);

  const handleFilesChange = useCallback(
    (files: UploadedFile[]) => {
      setUploadedFiles(files);
      setError(null);
      setResult(null);
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
        setDownloadUrl(null);
      }
    },
    [downloadUrl],
  );

  const handleMerge = useCallback(async () => {
    if (uploadedFiles.length < 2) {
      setError('Add at least 2 PDF files to combine.');
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      const mergedBlob = await mergePDFs(uploadedFiles.map(f => f.file));
      setResult(mergedBlob);
      setDownloadUrl(URL.createObjectURL(mergedBlob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDFs');
    } finally {
      setProcessing(false);
    }
  }, [uploadedFiles]);

  const handleDownload = useCallback(() => {
    if (!downloadUrl) return;
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = 'merged.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [downloadUrl]);

  const canProcess = uploadedFiles.length >= 2;
  const totalBytes = uploadedFiles.reduce((sum, f) => sum + f.size, 0);
  const totalPages = uploadedFiles.reduce((sum, f) => sum + (pageCounts[f.id] ?? 0), 0);

  return (
    <ToolPageLayout
      tool={{
        id: 'merge',
        name: 'Merge PDF',
        description: 'Combine multiple PDF documents in the exact order shown below.',
        icon: PlusIcon,
        category: 'Multi-file',
      }}
      showFileUpload={true}
      uploadAccept="application/pdf"
      uploadMultiple={true}
      maxFiles={20}
      uploadedFiles={uploadedFiles}
      onFilesChange={handleFilesChange}
      processing={processing}
      onProcess={handleMerge}
      onDownload={handleDownload}
      downloadLabel="Download Merged PDF"
      canProcess={canProcess}
      hasResult={Boolean(result)}
      processLabel="Merge PDFs"
      sidebar={
        <VStack gap={4}>
          <Card padding={4} className="paper-sheet">
            <VStack gap={4} align="start">
              <HStack justify="between" align="center" width="100%">
                <Heading level={2} type="display-3" weight="semibold">
                  Merge summary
                </Heading>
                <Badge label={String(uploadedFiles.length)} variant="neutral" />
              </HStack>

              <Divider />

              <MetadataList orientation="vertical" columns="single">
                <MetadataListItem label="Files">
                  <Text type="code" size="sm" hasTabularNumbers>
                    {uploadedFiles.length}
                  </Text>
                </MetadataListItem>
                <MetadataListItem label="Total pages">
                  <Text type="code" size="sm" hasTabularNumbers>
                    {totalPages}
                  </Text>
                </MetadataListItem>
                <MetadataListItem label="Total size">
                  <Text type="code" size="sm" hasTabularNumbers>
                    {formatFileSize(totalBytes)}
                  </Text>
                </MetadataListItem>
              </MetadataList>

              {error && <Banner status="error" title="Merge failed" description={error} />}

              <Button
                label={processing ? 'Merging PDFs...' : 'Merge PDFs'}
                variant="primary"
                size="lg"
                width="100%"
                isDisabled={!canProcess || processing}
                isLoading={processing}
                onClick={handleMerge}
              />
            </VStack>
          </Card>

          {result && (
            <Card padding={4} className="paper-sheet paper-sheet-selected">
              <VStack gap={3} align="start">
                <HStack gap={2} align="center">
                  <Icon icon={CheckCircleIcon} size="md" color="success" />
                  <Heading level={3} weight="semibold">
                    Merged PDF ready
                  </Heading>
                </HStack>
                <MetadataList orientation="vertical" columns="single">
                  <MetadataListItem label="Output file">merged.pdf</MetadataListItem>
                  <MetadataListItem label="Output size">
                    <Text type="code" size="sm" hasTabularNumbers>
                      {formatFileSize(result.size)}
                    </Text>
                  </MetadataListItem>
                </MetadataList>
                <Button
                  label="Download Merged PDF"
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
      {uploadedFiles.length > 0 ? (
        <Card padding={4} className="paper-sheet">
          <VStack gap={3} align="start">
            <HStack justify="between" align="center" width="100%">
              <Heading level={2} type="display-3" weight="semibold">
                Output sequence
              </Heading>
              <Text type="supporting" color="secondary">
                Use the arrow buttons in the file queue above to change merge order.
              </Text>
            </HStack>
            <Divider />
            <List hasDividers density="balanced" edge="flush">
              {uploadedFiles.map((file, index) => (
                <ListItem
                  key={file.id}
                  label={file.name}
                  description={
                    <Text type="code" size="sm" color="secondary" hasTabularNumbers>
                      {pageCounts[file.id] ? `${pageCounts[file.id]} pages` : 'Reading pages...'}
                    </Text>
                  }
                  startContent={
                    <Text type="code" size="sm" color="accent" hasTabularNumbers>
                      {String(index + 1).padStart(2, '0')}
                    </Text>
                  }
                  endContent={
                    <Text type="code" size="sm" color="secondary" hasTabularNumbers>
                      {formatFileSize(file.size)}
                    </Text>
                  }
                />
              ))}
            </List>
          </VStack>
        </Card>
      ) : (
        <Card padding={5} variant="muted">
          <HStack gap={3} align="center">
            <Icon icon={DocumentPlusIcon} size="lg" color="secondary" />
            <VStack gap={1} align="start">
              <Heading level={2} type="display-3" weight="medium">
                Add at least two PDF files
              </Heading>
              <Text type="body" color="secondary">
                Upload two or more PDFs above, confirm their sequence, and combine them into a single file.
              </Text>
            </VStack>
          </HStack>
        </Card>
      )}
    </ToolPageLayout>
  );
}
