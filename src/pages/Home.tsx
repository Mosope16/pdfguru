'use client';

import {useState} from 'react';
import {AppShell} from '@astryxdesign/core/AppShell';
import {Section} from '@astryxdesign/core/Section';
import {Grid} from '@astryxdesign/core/Grid';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Heading, Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Card} from '@astryxdesign/core/Card';
import {List, ListItem} from '@astryxdesign/core/List';
import {Divider} from '@astryxdesign/core/Divider';
import {Link} from '@astryxdesign/core/Link';
import {Icon} from '@astryxdesign/core/Icon';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {MetadataList, MetadataListItem} from '@astryxdesign/core/MetadataList';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Navigation} from '../components/Navigation';
import {Footer} from '../components/Footer';
import {PDF_TOOLS, type ToolCategory, type ToolDefinition} from '../data/tools';
import {
  ArrowLeftIcon,
  ArrowPathIcon,
  ArrowRightIcon,
  DocumentTextIcon,
  LockClosedIcon,
} from '@heroicons/react/24/outline';

interface DemoSheet {
  id: string;
  folio: string;
  title: string;
  size: string;
  dimensions: string;
  rotation: number;
  included: boolean;
}

const INITIAL_DEMO_SHEETS: DemoSheet[] = [
  {
    id: 'sheet-1',
    folio: '01',
    title: 'Quarterly-report.pdf',
    size: '2.4 MB',
    dimensions: '612 × 792 pt',
    rotation: 0,
    included: true,
  },
  {
    id: 'sheet-2',
    folio: '02',
    title: 'Signed-contract.pdf',
    size: '840 KB',
    dimensions: '612 × 792 pt',
    rotation: 0,
    included: true,
  },
  {
    id: 'sheet-3',
    folio: '03',
    title: 'Appendix-B.pdf',
    size: '1.1 MB',
    dimensions: '792 × 612 pt',
    rotation: 90,
    included: true,
  },
];

const LOCAL_PIPELINE = [
  {
    stage: '01  File read',
    detail: 'Browser File.arrayBuffer() keeps document bytes in local tab memory.',
  },
  {
    stage: '02  Page render',
    detail: 'PDF.js draws page thumbnails directly onto local HTML canvas elements.',
  },
  {
    stage: '03  PDF assembly',
    detail: 'pdf-lib copies, rotates, splits, and reorders page trees without a server.',
  },
  {
    stage: '04  Save to disk',
    detail: 'Generated output exports via a temporary browser Blob object URL.',
  },
];

function HeroWorkbench() {
  const [sheets, setSheets] = useState<DemoSheet[]>(INITIAL_DEMO_SHEETS);

  const rotateSheet = (id: string) => {
    setSheets(prev =>
      prev.map(sheet =>
        sheet.id === id ? {...sheet, rotation: (sheet.rotation + 90) % 360} : sheet,
      ),
    );
  };

  const moveSheet = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= sheets.length) return;
    setSheets(prev => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const toggleInclude = (id: string) => {
    setSheets(prev =>
      prev.map(sheet => (sheet.id === id ? {...sheet, included: !sheet.included} : sheet)),
    );
  };

  const resetDemo = () => setSheets(INITIAL_DEMO_SHEETS);
  const activeCount = sheets.filter(s => s.included).length;

  return (
    <Section variant="transparent" padding={6} className="paper-hero-section">
      <Grid columns={{minWidth: 340, repeat: 'fit'}} gap={8} align="center" className="paper-hero-grid">
        <VStack gap={5} align="start">
          <HStack gap={2} align="center">
            <StatusDot variant="success" label="Local processing active" />
            <Text type="label" color="secondary">
              6 browser PDF tools run offline in tab memory
            </Text>
          </HStack>

          <Heading level={1} type="display-1" textWrap="balance" className="paper-hero-title">
            Edit PDFs in your browser.
          </Heading>

          <Text type="large" color="secondary" className="paper-hero-lead">
            Merge, split, organize, rotate, delete, and extract PDF pages on your own device with zero file uploads.
          </Text>

          <HStack gap={3} wrap="wrap" align="center">
            <Button
              label="Open Merge PDF"
              variant="primary"
              size="lg"
              href="/tools/merge"
              endContent={<Icon icon={ArrowRightIcon} size="sm" />}
            />
            <Button
              label="Browse all 6 tools"
              variant="secondary"
              size="lg"
              href="#tools"
            />
          </HStack>
        </VStack>

        <Section variant="transparent" padding={5} className="paper-workbench-surface">
          <VStack gap={4}>
            <HStack justify="between" align="center" wrap="wrap" gap={2}>
              <HStack gap={2} align="center">
                <Icon icon={LockClosedIcon} size="sm" color="accent" />
                <Text type="label" weight="semibold">
                  Interactive sheet deck
                </Text>
              </HStack>
              <HStack gap={3} align="center">
                <Text type="supporting" color="secondary" hasTabularNumbers className="paper-mono-num">
                  {activeCount} of {sheets.length} selected
                </Text>
                <Button label="Reset deck" variant="ghost" size="sm" onClick={resetDemo} />
              </HStack>
            </HStack>

            <Divider />

            <Grid columns={{minWidth: 160, repeat: 'fit'}} gap={3}>
              {sheets.map((sheet, index) => (
                <Card
                  key={sheet.id}
                  padding={3}
                  variant={sheet.included ? 'default' : 'muted'}
                  className={sheet.included ? 'paper-sheet paper-sheet-interactive' : 'paper-sheet'}
                >
                  <VStack gap={3}>
                    <HStack justify="between" align="center">
                      <Text type="code" size="sm" color="secondary" hasTabularNumbers>
                        {sheet.folio}
                      </Text>
                      <Text type="code" size="sm" color="accent" hasTabularNumbers>
                        {sheet.rotation}°
                      </Text>
                    </HStack>

                    <VStack
                      padding={3}
                      gap={1.5}
                      align="center"
                      className="paper-thumb-viewport"
                    >
                      <Icon
                        icon={DocumentTextIcon}
                        size="lg"
                        color={sheet.included ? 'primary' : 'disabled'}
                        style={{transform: `rotate(${sheet.rotation}deg)`}}
                      />
                      <Text type="supporting" color="secondary" hasTabularNumbers className="paper-mono-num">
                        {sheet.dimensions}
                      </Text>
                    </VStack>

                    <VStack gap={0.5} align="start">
                      <Text type="label" weight="medium" maxLines={1}>
                        {sheet.title}
                      </Text>
                      <Text type="supporting" color="secondary" hasTabularNumbers className="paper-mono-num">
                        {sheet.size}
                      </Text>
                    </VStack>

                    <HStack justify="between" align="center" gap={1}>
                      <HStack gap={1}>
                        <IconButton
                          label={`Move ${sheet.title} earlier`}
                          icon={<Icon icon={ArrowLeftIcon} size="sm" />}
                          size="sm"
                          variant="ghost"
                          isDisabled={index === 0}
                          onClick={() => moveSheet(index, -1)}
                        />
                        <IconButton
                          label={`Move ${sheet.title} later`}
                          icon={<Icon icon={ArrowRightIcon} size="sm" />}
                          size="sm"
                          variant="ghost"
                          isDisabled={index === sheets.length - 1}
                          onClick={() => moveSheet(index, 1)}
                        />
                      </HStack>
                      <IconButton
                        label={`Rotate ${sheet.title} 90 degrees`}
                        icon={<Icon icon={ArrowPathIcon} size="sm" />}
                        size="sm"
                        variant="secondary"
                        onClick={() => rotateSheet(sheet.id)}
                      />
                    </HStack>

                    <Button
                      label={sheet.included ? 'Included' : 'Excluded'}
                      variant={sheet.included ? 'secondary' : 'ghost'}
                      size="sm"
                      width="100%"
                      onClick={() => toggleInclude(sheet.id)}
                    />
                  </VStack>
                </Card>
              ))}
            </Grid>

            <Divider />

            <HStack justify="between" align="center" wrap="wrap" gap={2}>
              <Text type="supporting" color="secondary">
                Try reordering or rotating sheets above, or launch the full workspace.
              </Text>
              <Button
                label="Open Organize Pages"
                variant="secondary"
                size="sm"
                href="/tools/organize"
                endContent={<Icon icon={ArrowRightIcon} size="sm" />}
              />
            </HStack>
          </VStack>
        </Section>
      </Grid>
    </Section>
  );
}

function ToolDirectorySection() {
  const [filter, setFilter] = useState<'All' | ToolCategory>('All');
  const [selectedId, setSelectedId] = useState<ToolDefinition['id']>('merge');

  const visibleTools =
    filter === 'All' ? PDF_TOOLS : PDF_TOOLS.filter(tool => tool.category === filter);

  const selectedTool =
    visibleTools.find(tool => tool.id === selectedId) ?? visibleTools[0] ?? PDF_TOOLS[0];

  return (
    <Section variant="section" dividers={['top']} padding={6} id="tools">
      <VStack gap={6} className="paper-section-measure">
        <HStack justify="between" align="end" wrap="wrap" gap={4}>
          <VStack gap={2} align="start">
            <Heading level={2} type="display-2" textWrap="balance">
              Six browser PDF tools
            </Heading>
            <Text type="body" color="secondary" className="paper-prose-measure">
              Select a tool to inspect its local inputs and open its workspace.
            </Text>
          </VStack>

          <SegmentedControl
            label="Filter PDF tools by task"
            value={filter}
            onChange={value => setFilter(value as 'All' | ToolCategory)}
          >
            <SegmentedControlItem value="All" label="All" />
            <SegmentedControlItem value="Multi-file" label="Multi-file" />
            <SegmentedControlItem value="Pages" label="Pages" />
            <SegmentedControlItem value="Orientation" label="Orientation" />
          </SegmentedControl>
        </HStack>

        <Grid columns={{minWidth: 320, repeat: 'fit'}} gap={6} align="start">
          <List hasDividers density="spacious" edge="flush">
            {visibleTools.map(tool => (
              <ListItem
                key={tool.id}
                label={tool.name}
                description={tool.description}
                startContent={<Icon icon={tool.icon} size="md" color="accent" />}
                endContent={
                  <Link href={tool.route} type="label" weight="medium">
                    Open
                  </Link>
                }
                isSelected={selectedTool.id === tool.id}
                onClick={() => setSelectedId(tool.id)}
              />
            ))}
          </List>

          <Card padding={5} className="paper-sheet">
            <VStack gap={5} align="start">
              <HStack gap={3} align="center">
                <Icon icon={selectedTool.icon} size="lg" color="accent" />
                <VStack gap={0.5} align="start">
                  <Heading level={3} type="display-3" weight="semibold">
                    {selectedTool.name}
                  </Heading>
                  <Text type="label" color="secondary">
                    {selectedTool.category}
                  </Text>
                </VStack>
              </HStack>

              <Text type="body" color="secondary">
                {selectedTool.description}
              </Text>

              <Divider />

              <MetadataList orientation="vertical" columns="single">
                <MetadataListItem label="Input">{selectedTool.inputSummary}</MetadataListItem>
                <MetadataListItem label="Output">{selectedTool.outputSummary}</MetadataListItem>
                <MetadataListItem label="Engine">{selectedTool.engineSummary}</MetadataListItem>
                <MetadataListItem label="Network">Zero bytes uploaded</MetadataListItem>
              </MetadataList>

              <Button
                label={`Launch ${selectedTool.name}`}
                variant="primary"
                size="lg"
                width="100%"
                href={selectedTool.route}
                endContent={<Icon icon={ArrowRightIcon} size="sm" />}
              />
            </VStack>
          </Card>
        </Grid>
      </VStack>
    </Section>
  );
}

function ArchitectureSection() {
  return (
    <Section variant="muted" dividers={['top']} padding={6} id="architecture">
      <Grid columns={{minWidth: 320, repeat: 'fit'}} gap={8} align="start" className="paper-section-measure">
        <VStack gap={4} align="start">
          <Heading level={2} type="display-2" textWrap="balance">
            Your documents never leave this tab.
          </Heading>
          <Text type="body" color="secondary" className="paper-prose-measure">
            Every PDF byte array is decoded, previewed, and re-serialized inside browser memory. No files touch an external server and no account is required.
          </Text>
          <Button
            label="Inspect Split PDF"
            variant="secondary"
            size="md"
            href="/tools/split"
            endContent={<Icon icon={ArrowRightIcon} size="sm" />}
          />
        </VStack>

        <Card padding={5} className="paper-sheet">
          <VStack gap={3} align="start">
            <Heading level={3} type="display-3" weight="semibold">
              Local execution pipeline
            </Heading>
            <Divider />
            <List hasDividers density="balanced" edge="flush">
              {LOCAL_PIPELINE.map(item => (
                <ListItem
                  key={item.stage}
                  label={item.stage}
                  description={<Text type="supporting" color="secondary">{item.detail}</Text>}
                />
              ))}
            </List>
          </VStack>
        </Card>
      </Grid>
    </Section>
  );
}

export default function Home() {
  return (
    <AppShell height="auto" variant="surface" topNav={<Navigation />}>
      <VStack gap={0} id="top">
        <HeroWorkbench />
        <ToolDirectorySection />
        <ArchitectureSection />
        <Footer />
      </VStack>
    </AppShell>
  );
}
