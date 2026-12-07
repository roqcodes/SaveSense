import { KineticPage } from '@/components/kinetic/KineticPage';
import { KineticStackHome } from '@/components/kinetic/KineticStackHome';
import { useKineticNavigation } from '@/components/kinetic/KineticTabShell';
import { useKineticShell } from '@/contexts/kinetic-shell-context';
import { useSaves } from '@/contexts/saves-context';
import React from 'react';

export default function HomeScreen() {
  const { profile, saves, pendingLinks, analyzing, loading, error, handleAnalysePending } = useSaves();
  const { showToast } = useKineticShell();
  const { openDetail, openCategory, openLibrary, openSearch, openQuickSave } = useKineticNavigation();

  const onAnalysePending = async () => {
    if (pendingLinks.length === 0 || analyzing) return;
    const { ok, failed } = await handleAnalysePending();
    if (ok && !failed) showToast(`Sorted ${ok} ${ok === 1 ? 'link' : 'links'} into your stack`);
    else if (ok && failed) showToast(`Sorted ${ok}, ${failed} failed`);
    else showToast('Could not analyse those links');
  };

  return (
    <KineticPage>
    <KineticStackHome
      profile={profile}
      saves={saves}
      pendingLinks={pendingLinks}
      analyzing={analyzing}
      loading={loading}
      error={error}
      onAnalysePending={onAnalysePending}
      onOpenDetail={openDetail}
      onOpenLibrary={openLibrary}
      onOpenCategory={openCategory}
      onOpenSearch={openSearch}
      onOpenQuickSave={openQuickSave}
    />
    </KineticPage>
  );
}