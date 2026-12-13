'use client';

import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Section} from '@astryxdesign/core/Section';
import {Text, Heading} from '@astryxdesign/core/Text';
import {Icon} from '@astryxdesign/core/Icon';
import {Divider} from '@astryxdesign/core/Divider';
import {Link} from '@astryxdesign/core/Link';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {DocumentTextIcon} from '@heroicons/react/24/outline';
import {PDF_TOOLS} from '../data/tools';

export function Footer() {
  const organizeTools = PDF_TOOLS.slice(0, 3);
  const pageTools = PDF_TOOLS.slice(3);

  return (
    <Section variant="section" dividers={['top']} padding={6}>
      <VStack gap={6} className="paper-section-measure">
        <Grid columns={{minWidth: 210, repeat: 'fit'}} gap={6}>
          <VStack gap={3} align="start">
            <HStack gap={2} align="center">
              <Icon icon={DocumentTextIcon} size="md" color="accent" />
              <Heading level={2} type="display-3" weight="semibold">
                PDFGuru
              </Heading>
            </HStack>
            <Text type="body" color="secondary" className="paper-prose-measure">
              Local browser workbench for merging, splitting, organizing, rotating, deleting, and extracting PDF pages.
            </Text>
            <HStack gap={2} align="center">
              <StatusDot variant="success" label="Client-side processing" />
              <Text type="label" color="secondary">
                Files stay in browser memory
              </Text>
            </HStack>
          </VStack>

          <VStack gap={3} align="start">
            <Heading level={3} weight="semibold">
              Document tools
            </Heading>
            <VStack gap={2} align="start">
              {organizeTools.map(tool => (
                <Link key={tool.id} href={tool.route} type="body" color="secondary">
                  {tool.name}
                </Link>
              ))}
            </VStack>
          </VStack>

          <VStack gap={3} align="start">
            <Heading level={3} weight="semibold">
              Page operations
            </Heading>
            <VStack gap={2} align="start">
              {pageTools.map(tool => (
                <Link key={tool.id} href={tool.route} type="body" color="secondary">
                  {tool.name}
                </Link>
              ))}
            </VStack>
          </VStack>

          <VStack gap={3} align="start">
            <Heading level={3} weight="semibold">
              Overview
            </Heading>
            <VStack gap={2} align="start">
              <Link href="/" type="body" color="secondary">
                Workbench home
              </Link>
              <Link href="/#tools" type="body" color="secondary">
                Tool directory
              </Link>
              <Link href="/#architecture" type="body" color="secondary">
                Local architecture
              </Link>
            </VStack>
          </VStack>
        </Grid>

        <Divider />

        <HStack gap={4} justify="between" align="center" wrap="wrap">
          <Text type="supporting" color="secondary">
            PDFGuru runs locally in your browser with pdf-lib and PDF.js.
          </Text>
          <Text type="supporting" color="secondary">
            Zero uploads and zero accounts required.
          </Text>
        </HStack>
      </VStack>
    </Section>
  );
}
