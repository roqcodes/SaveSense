import { KineticPage } from '@/components/kinetic/KineticPage';
import { LibraryProfileView } from '@/components/kinetic/LibraryProfileView';
import { useKineticNavigation } from '@/components/kinetic/KineticTabShell';
import { useKineticShell } from '@/contexts/kinetic-shell-context';
import { useSaves } from '@/contexts/saves-context';
import React from 'react';

export default function LibraryScreen() {
  const {
    profile,
    saves,
    pendingLinks,
    setProfile,
    handleDeleteSave,
    handleAnalyseSinglePending,
  } = useSaves();
  const { showToast } = useKineticShell();
  const { openDetail } = useKineticNavigation();

  return (
    <KineticPage>
    <LibraryProfileView
      profile={profile}
      saves={saves}
      pendingLinks={pendingLinks}
      onUpdateProfile={setProfile}
      onOpenDetail={openDetail}
      onDeleteSave={(id) => {
        handleDeleteSave(id);
        showToast('Removed from stack');
      }}
      onAnalyseSinglePending={async (id) => {
        const ok = await handleAnalyseSinglePending(id);
        showToast(ok ? 'Added to your stack' : 'Could not analyse that link');
        return ok;
      }}
    />
    </KineticPage>
  );
}