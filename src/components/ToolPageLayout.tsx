'use client';

import type {ComponentType, ReactNode} from 'react';
import {useNavigate} from 'react-router-dom';
import {AppShell} from '@astryxdesign/core/AppShell';
import {Layout, LayoutContent, LayoutPanel} from '@astryxdesign/core/Layout';
import {Section} from '@astryxdesign/core/Section';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Text, Heading} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Icon} from '@astryxdesign/core/Icon';
import {Card} from '@astryxdesign/core/Card';
import {Breadcrumbs, BreadcrumbItem} from '@astryxdesign/core/Breadcrumbs';
import {TabList, Tab} from '@astryxdesign/core/TabList';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {useMediaQuery} from '@astryxdesign/core/hooks';
import {Navigation} from './Navigation';
import {Footer} from './Footer';
import {FileUpload} from './FileUpload';
import {PDF_TOOLS} from '../data/tools';
import type {UploadedFile} from '../types';
import {ArrowDownTrayIcon, ArrowRightIcon, CpuChipIcon} from '@heroicons/react/24/outline';

interface ToolPageLayoutProps {
  tool: {
    id: string;
    name: string;
    description: string;
    icon: ComponentType<{className?: string}>;
    color?: string;
    category: string;
  };
  children: ReactNode;
  sidebar?: ReactNode;
  footerActions?: ReactNode;
  showFileUpload?: boolean;
  uploadAccept?: string;
  uploadMultiple?: boolean;
  maxFiles?: number;
  uploadedFiles?: UploadedFile[];
  onFilesChange?: (files: UploadedFile[]) => void;
  onFilesReady?: (files: File[]) => void;
  processing?: boolean;
  onProcess?: () => void;
  onDownload?: () => void;
  downloadLabel?: string;
  canProcess?: boolean;
  hasResult?: boolean;
  processLabel?: string;
  steps?: {label: string; description: string; icon: ReactNode}[];
}

export function ToolPageLayout({
  tool,
  children,
  sidebar,
  footerActions,
  showFileUpload = true,
  uploadAccept = 'application/pdf',
  uploadMultiple = true,
  maxFiles = 20,
  uploadedFiles = [],
  onFilesChange,
  onFilesReady,
  processing = false,
  onProcess,
  onDownload,
  downloadLabel = 'Download Result',
  canProcess = false,
  hasResult = false,
  processLabel = 'Process PDF',
}: ToolPageLayoutProps) {
  const navigate = useNavigate();
  const isWide = useMediaQuery('(min-width: 960px)');

  const handleTabChange = (nextToolId: string) => {
    const target = PDF_TOOLS.find(item => item.id === nextToolId);
    if (target) {
      navigate(target.route);
    }
  };

  return (
    <AppShell height="auto" variant="surface" topNav={<Navigation />}>
      <VStack gap={0}>
        <Section variant="section" dividers={['bottom']} padding={5}>
          <VStack gap={4} className="paper-section-measure">
            <HStack justify="between" align="center" wrap="wrap" gap={3}>
              <Breadcrumbs variant="supporting">
                <BreadcrumbItem href="/">Workbench</BreadcrumbItem>
                <BreadcrumbItem isCurrent>{tool.name}</BreadcrumbItem>
              </Breadcrumbs>

              <HStack gap={2} align="center">
                <StatusDot variant="success" label="Browser memory processing" />
                <Text type="supporting" color="secondary">
                  Local browser session
                </Text>
              </HStack>
            </HStack>

            <HStack justify="between" align="end" wrap="wrap" gap={4}>
              <HStack gap={3} align="center">
                <Icon icon={tool.icon} size="lg" color="accent" />
                <VStack gap={0.5} align="start">
                  <Heading level={1} type="display-2" weight="semibold">
                    {tool.name}
                  </Heading>
                  <Text type="body" color="secondary" className="paper-prose-measure">
                    {tool.description}
                  </Text>
                </VStack>
              </HStack>

              <HStack gap={2} wrap="wrap" align="center">
                {footerActions}
                {onProcess && uploadedFiles.length > 0 && (
                  <Button
                    label={processing ? 'Processing...' : processLabel}
                    variant="primary"
                    size="md"
                    icon={
                      processing ? (
                        <Icon icon={CpuChipIcon} size="sm" />
                      ) : (
                        <Icon icon={ArrowRightIcon} size="sm" />
                      )
                    }
                    onClick={onProcess}
                    isDisabled={processing || !canProcess}
                    isLoading={processing}
                  />
                )}
                {onDownload && hasResult && (
                  <Button
                    label={downloadLabel}
                    variant="secondary"
                    size="md"
                    icon={<Icon icon={ArrowDownTrayIcon} size="sm" />}
                    onClick={onDownload}
                  />
                )}
              </HStack>
            </HStack>

            <TabList value={tool.id} onChange={handleTabChange} size="sm" hasDivider={false}>
              {PDF_TOOLS.map(item => (
                <Tab
                  key={item.id}
                  value={item.id}
                  label={item.shortName}
                  icon={<Icon icon={item.icon} size="sm" />}
                />
              ))}
            </TabList>
          </VStack>
        </Section>

        <Layout
          height="auto"
          contentWidth={1320}
          padding={6}
          content={
            <LayoutContent>
              <VStack gap={5}>
                {showFileUpload && (
                  <Card padding={4} className="paper-sheet">
                    <FileUpload
                      accept={uploadAccept}
                      isMultiple={uploadMultiple}
                      maxFiles={maxFiles}
                      value={uploadedFiles}
                      onChange={onFilesChange ?? (() => {})}
                      onFilesReady={onFilesReady}
                      label={uploadMultiple ? 'Upload PDF files' : 'Upload PDF file'}
                      description="Drag and drop or click to choose files"
                      showPreviews={true}
                      disabled={processing}
                    />
                  </Card>
                )}

                {children}

                {!isWide && sidebar && (
                  <VStack gap={4}>{sidebar}</VStack>
                )}
              </VStack>
            </LayoutContent>
          }
          end={
            isWide && sidebar ? (
              <LayoutPanel width={340} hasDivider role="complementary" label={`${tool.name} inspector`}>
                <VStack gap={4}>{sidebar}</VStack>
              </LayoutPanel>
            ) : undefined
          }
        />

        <Footer />
      </VStack>
    </AppShell>
  );
}
