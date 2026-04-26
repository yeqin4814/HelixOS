import { usePathname } from 'next/navigation';

export const useDossierTabs = () => {
  const pathname = usePathname();
  
  return [
    { name: 'Dashboard', href: '/dossier', isActive: pathname === '/dossier' },
    { name: 'Surveillance', href: '/dossier/surveillance', isActive: pathname === '/dossier/surveillance' },
    { name: 'Appraisal Canvas', href: '/dossier/synthesis', isActive: pathname === '/dossier/synthesis' },
    { name: 'Authoring Studio', href: '/dossier/authoring', isActive: pathname === '/dossier/authoring' },
    { name: 'Data Room', href: '/dossier/data-room', isActive: pathname === '/dossier/data-room' },
  ];
};
