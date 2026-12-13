'use client';

import {useLocation} from 'react-router-dom';
import {
  TopNav,
  TopNavHeading,
  TopNavItem,
  TopNavMegaMenu,
  TopNavMegaMenuItem,
} from '@astryxdesign/core/TopNav';
import {NavIcon} from '@astryxdesign/core/NavIcon';
import {Icon} from '@astryxdesign/core/Icon';
import {Button} from '@astryxdesign/core/Button';
import {IconButton} from '@astryxdesign/core/IconButton';
import {VStack} from '@astryxdesign/core/Stack';
import {Grid} from '@astryxdesign/core/Grid';
import {Text} from '@astryxdesign/core/Text';
import {DocumentTextIcon, SunIcon, MoonIcon} from '@heroicons/react/24/outline';
import {PDF_TOOLS} from '../data/tools';
import {useThemeMode} from '../context/themeMode';

function ToolsMegaMenu() {
  return (
    <VStack gap={3}>
      <Text type="label" color="secondary" weight="medium">
        Browser PDF tools
      </Text>
      <Grid columns={{minWidth: 210, repeat: 'fit'}} gap={2}>
        {PDF_TOOLS.map(tool => (
          <TopNavMegaMenuItem
            key={tool.id}
            title={tool.name}
            description={tool.description}
            icon={<Icon icon={tool.icon} size="sm" color="secondary" />}
            href={tool.route}
          />
        ))}
      </Grid>
    </VStack>
  );
}

export function Navigation() {
  const {pathname} = useLocation();
  const {mode, toggleMode} = useThemeMode();

  return (
    <TopNav
      label="PDFGuru navigation"
      heading={
        <TopNavHeading
          heading="PDFGuru"
          logo={
            <NavIcon icon={<Icon icon={DocumentTextIcon} size="md" color="accent" />} />
          }
          headingHref="/"
        />
      }
      startContent={
        <>
          <TopNavMegaMenu label="Tools" items={<ToolsMegaMenu />} />
          <TopNavItem
            label="Merge"
            href="/tools/merge"
            isSelected={pathname === '/tools/merge'}
          />
          <TopNavItem
            label="Organize"
            href="/tools/organize"
            isSelected={pathname === '/tools/organize'}
          />
          <TopNavItem
            label="Split"
            href="/tools/split"
            isSelected={pathname === '/tools/split'}
          />
        </>
      }
      endContent={
        <>
          <IconButton
            label={mode === 'dark' ? 'Switch to light paper mode' : 'Switch to dark mode'}
            variant="ghost"
            tooltip={mode === 'dark' ? 'Light paper mode' : 'Dark mode'}
            icon={<Icon icon={mode === 'dark' ? SunIcon : MoonIcon} size="sm" />}
            onClick={toggleMode}
          />
          <Button label="Open Merge PDF" variant="primary" size="sm" href="/tools/merge" />
        </>
      }
    />
  );
}
