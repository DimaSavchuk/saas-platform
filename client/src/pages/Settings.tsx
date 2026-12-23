import { Stack } from '@chakra-ui/react';
import { Navigate } from 'react-router';
import DeleteOrganizationCard from '@/components/DeleteOrganizationCard';
import OrganizationForm from '@/components/OrganizationForm';
import TransferOwnershipCard from '@/components/TransferOwnershipCard';
import { canManageOrganization } from '@/constants/roles';
import { orgProjectsPath } from '@/constants/routes';
import { useOrganization, usePageTitle } from '@/hooks';

const Settings = () => {
  const organization = useOrganization();

  usePageTitle('Налаштування', organization?.name);

  if (!organization) {
    return null;
  }

  if (!canManageOrganization(organization.role)) {
    return <Navigate to={orgProjectsPath(organization.slug)} replace />;
  }

  return (
    <Stack key={organization.id} gap={5}>
      <OrganizationForm organization={organization} />
      {organization.role === 'OWNER' && (
        <>
          <TransferOwnershipCard organization={organization} />
          <DeleteOrganizationCard organization={organization} />
        </>
      )}
    </Stack>
  );
};

export default Settings;
