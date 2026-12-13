'use client';

import {useState, useCallback, useEffect} from 'react';
import {ToolPageLayout} from '../components/ToolPageLayout';
import {formatFileSize, rotatePDF, getPDFInfo} from '../utils/pdf';
import {usePdfThumbnails} from '../hooks/usePdfThumbnails';
import type {UploadedFile} from '../types';
import type {PDFPageInfo} from '../utils/pdf';
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  CheckCircleIcon,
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
import {Skeleton} from '@astryxdesign/core/Skeleton';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {MetadataList, MetadataListItem} from '@astryxdesign/core/MetadataList';

interface PageRotation {
  pageIndex: number;
  rotation: number;
}

export function RotatePage() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [pageRotations, setPageRotations] = useState<PageRotation[]>([]);
  const [rotateAll, setRotateAll] = useState(false);
  const [allRotation, setAllRotation] = useState(0);
  const [pageInfo, setPageInfo] = useState<PDFPageInfo[]>([]);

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
      setPageRotations([]);
      setRotateAll(false);
      setAllRotation(0);
      setPageInfo([]);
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
        setPageRotations(
          info.pages.map(page => ({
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

  const updatePageRotation = useCallback((pageIndex: number, delta: number) => {
    setPageRotations(prev =>
      prev.map(p =>
        p.pageIndex === pageIndex ? {...p, rotation: (p.rotation + delta + 360) % 360} : p,
      ),
    );
  }, []);

  const resetPageRotation = useCallback((pageIndex: number, initial: number) => {
    setPageRotations(prev =>
      prev.map(p => (p.pageIndex === pageIndex ? {...p, rotation: initial} : p)),
    );
  }, []);

  const resetAllRotations = useCallback(() => {
    setPageRotations(
      pageInfo.map(page => ({
        pageIndex: page.index,
        rotation: page.rotation,
      })),
    );
    setAllRotation(0);
  }, [pageInfo]);

  const handleRotate = useCallback(async () => {
    if (!activeFile) {
      setError('Add 1 PDF file to rotate.');
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      const rotations = rotateAll
        ? new Map<number, number>()
        : new Map(pageRotations.map(p => [p.pageIndex, p.rotation]));
      const blob = await rotatePDF(activeFile, rotations, rotateAll, allRotation);
      setResult(blob);
      setDownloadUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to rotate PDF');
    } finally {
      setProcessing(false);
    }
  }, [activeFile, pageRotations, rotateAll, allRotation]);

  const handleDownload = useCallback(() => {
    if (!downloadUrl) return;
    const a = document.createElement('a');
    a.href = downloadUrl;
    a.download = 'rotated.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [downloadUrl]);

  const canProcess = Boolean(activeFile);

  return (
    <ToolPageLayout
      tool={{
        id: 'rotate',
        name: 'Rotate PDF',
        description: 'Rotate individual pages or turn the entire document permanently.',
        icon: ArrowPathIcon,
        category: 'Orientation',
      }}
      showFileUpload={true}
      uploadAccept="application/pdf"
      uploadMultiple={false}
      maxFiles={1}
      uploadedFiles={uploadedFiles}
      onFilesChange={handleFilesChange}
      processing={processing}
      onProcess={handleRotate}
      onDownload={handleDownload}
      downloadLabel="Download Rotated PDF"
      canProcess={canProcess}
      hasResult={Boolean(result)}
      processLabel="Apply Rotation"
      sidebar={
        <VStack gap={4}>
          <Card padding={4} className="paper-sheet">
            <VStack gap={4} align="start">
              <HStack justify="between" align="center" width="100%">
                <Heading level={2} type="display-3" weight="semibold">
                  Rotation controls
                </Heading>
                <Badge label={String(pageInfo.length)} variant="neutral" />
              </HStack>

              <Divider />

              <SegmentedControl
                label="Rotation scope"
                value={rotateAll ? 'all' : 'individual'}
                layout="fill"
                onChange={value => setRotateAll(value === 'all')}
              >
                <SegmentedControlItem value="individual" label="Individual" />
                <SegmentedControlItem value="all" label="All pages" />
              </SegmentedControl>

              {rotateAll && (
                <VStack gap={3} width="100%">
                  <HStack gap={2} wrap="wrap">
                    <Button
                      label="-90°"
                      variant="secondary"
                      size="sm"
                      icon={<Icon icon={ArrowUturnLeftIcon} size="sm" />}
                      onClick={() => setAllRotation(prev => (prev - 90 + 360) % 360)}
                    />
                    <Button
                      label="+90°"
                      variant="secondary"
                      size="sm"
                      icon={<Icon icon={ArrowUturnRightIcon} size="sm" />}
                      onClick={() => setAllRotation(prev => (prev + 90) % 360)}
                    />
                    <Button
                      label="180°"
                      variant="secondary"
                      size="sm"
                      onClick={() => setAllRotation(prev => (prev + 180) % 360)}
                    />
                  </HStack>
                  <MetadataList orientation="vertical" columns="single">
                    <MetadataListItem label="Document turn">
                      <Text type="code" size="sm" hasTabularNumbers>
                        {allRotation}°
                      </Text>
                    </MetadataListItem>
                  </MetadataList>
                </VStack>
              )}

              {!rotateAll && (
                <MetadataList orientation="vertical" columns="single">
                  <MetadataListItem label="Pages">
                    <Text type="code" size="sm" hasTabularNumbers>
                      {pageInfo.length}
                    </Text>
                  </MetadataListItem>
                </MetadataList>
              )}

              {error && <Banner status="error" title="Rotation failed" description={error} />}

              <Button
                label={processing ? 'Applying rotation...' : 'Apply Rotation'}
                variant="primary"
                size="lg"
                width="100%"
                isDisabled={!canProcess || processing}
                isLoading={processing}
                onClick={handleRotate}
              />

              {pageInfo.length > 0 && (
                <Button
                  label="Reset rotations"
                  variant="ghost"
                  size="sm"
                  width="100%"
                  onClick={resetAllRotations}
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
                    Rotated PDF ready
                  </Heading>
                </HStack>
                <MetadataList orientation="vertical" columns="single">
                  <MetadataListItem label="Output file">rotated.pdf</MetadataListItem>
                  <MetadataListItem label="Output size">
                    <Text type="code" size="sm" hasTabularNumbers>
                      {formatFileSize(result.size)}
                    </Text>
                  </MetadataListItem>
                </MetadataList>
                <Button
                  label="Download Rotated PDF"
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
      {pageInfo.length > 0 && (
        <Card padding={4} className="paper-sheet">
          <VStack gap={4}>
            <HStack justify="between" align="center" wrap="wrap" gap={2}>
              <Heading level={2} type="display-3" weight="semibold">
                Page orientation preview
              </Heading>
              <Text type="supporting" color="secondary">
                {rotateAll
                  ? `Rotating all pages by ${allRotation}°`
                  : 'Turn individual sheets left or right'}
              </Text>
            </HStack>

            <Divider />

            <Grid columns={{minWidth: 185, repeat: 'fit'}} gap={4}>
              {pageInfo.map(page => {
                const currentRotation = rotateAll
                  ? (page.rotation + allRotation) % 360
                  : pageRotations.find(p => p.pageIndex === page.index)?.rotation ?? page.rotation;
                const thumb = thumbnails[page.index];

                return (
                  <Card key={page.index} padding={3} className="paper-sheet paper-sheet-interactive">
                    <VStack gap={3}>
                      <HStack justify="between" align="center">
                        <Text type="label" weight="medium">
                          Page {page.index + 1}
                        </Text>
                        <Text type="code" size="sm" color="accent" hasTabularNumbers>
                          {currentRotation}°
                        </Text>
                      </HStack>

                      <VStack className="paper-thumb-viewport" padding={2}>
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={`Page ${page.index + 1}`}
                            className="paper-thumb-img"
                            style={{transform: `rotate(${currentRotation}deg)`}}
                          />
                        ) : (
                          <Skeleton width="100%" height={180} />
                        )}
                      </VStack>

                      {!rotateAll && (
                        <HStack justify="between" align="center" gap={1}>
                          <IconButton
                            label={`Rotate page ${page.index + 1} left 90 degrees`}
                            icon={<Icon icon={ArrowUturnLeftIcon} size="sm" />}
                            size="sm"
                            variant="secondary"
                            onClick={() => updatePageRotation(page.index, -90)}
                          />
                          <Button
                            label="Reset"
                            variant="ghost"
                            size="sm"
                            onClick={() => resetPageRotation(page.index, page.rotation)}
                          />
                          <IconButton
                            label={`Rotate page ${page.index + 1} right 90 degrees`}
                            icon={<Icon icon={ArrowUturnRightIcon} size="sm" />}
                            size="sm"
                            variant="secondary"
                            onClick={() => updatePageRotation(page.index, 90)}
                          />
                        </HStack>
                      )}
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
