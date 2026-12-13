import type {ComponentPropsWithoutRef} from 'react';
import {BrowserRouter, Routes, Route, Link as RouterLinkBase} from 'react-router-dom';
import {Theme} from '@astryxdesign/core/theme';
import {LinkProvider} from '@astryxdesign/core/Link';
import {themes, defaultThemeSlug} from './astryx-themes';
import {ThemeModeProvider} from './context/ThemeModeContext';
import {useThemeMode} from './context/themeMode';
import Home from './pages/Home';
import {MergePage} from './pages/Merge';
import {SplitPage} from './pages/Split';
import {RotatePage} from './pages/Rotate';
import {OrganizePage} from './pages/Organize';
import {DeletePage} from './pages/Delete';
import {ExtractPage} from './pages/Extract';

function RouterLink({
  href = '',
  target,
  rel,
  ...rest
}: Omit<ComponentPropsWithoutRef<'a'>, 'href'> & {href?: string}) {
  const isExternal =
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:') ||
    href.startsWith('#');

  if (isExternal || target === '_blank') {
    return <a href={href} target={target} rel={rel} {...rest} />;
  }
  return <RouterLinkBase to={href} {...rest} />;
}

function AppRoutes() {
  const {mode} = useThemeMode();

  return (
    <Theme theme={themes[defaultThemeSlug]} mode={mode}>
      <LinkProvider component={RouterLink}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tools/merge" element={<MergePage />} />
          <Route path="/tools/split" element={<SplitPage />} />
          <Route path="/tools/rotate" element={<RotatePage />} />
          <Route path="/tools/organize" element={<OrganizePage />} />
          <Route path="/tools/delete" element={<DeletePage />} />
          <Route path="/tools/extract" element={<ExtractPage />} />
        </Routes>
      </LinkProvider>
    </Theme>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ThemeModeProvider>
        <AppRoutes />
      </ThemeModeProvider>
    </BrowserRouter>
  );
}
