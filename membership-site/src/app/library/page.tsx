import AppShell from '@/components/ui/AppShell';
import LibraryCatalog from '@/components/library/LibraryCatalog';
import { THEMES } from '@/lib/catalog';

const ALL = 'All';

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: Promise<{ theme?: string }>;
}) {
  const themeParam = (await searchParams).theme;
  const initialTheme = themeParam && THEMES.includes(themeParam) ? themeParam : ALL;

  return (
    <AppShell active="library">
      <LibraryCatalog initialTheme={initialTheme} />
    </AppShell>
  );
}
