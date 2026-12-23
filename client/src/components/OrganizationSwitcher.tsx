import { useState } from 'react';
import { Box, Button, Menu, Portal, Text } from '@chakra-ui/react';
import { useNavigate } from 'react-router';
import { ROLE_LABELS } from '@/constants/roles';
import { orgPath } from '@/constants/routes';
import { useAuth } from '@/hooks';
import CreateOrganizationModal from './CreateOrganizationModal';

const OrganizationSwitcher = () => {
  const navigate = useNavigate();
  const { user, organizations } = useAuth();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const active = organizations.find(org => org.id === user?.lastOrganizationId);

  return (
    <>
      <Menu.Root positioning={{ placement: 'bottom-start' }}>
        <Menu.Trigger asChild>
          <Button
            size="xs"
            variant="outline"
            bg="ui.surface"
            maxW={{ base: '36', md: '56' }}
            aria-label="Перемкнути організацію"
          >
            <Text truncate>{active?.name ?? 'Організації'}</Text>
            <Box as="span" aria-hidden>
              ▾
            </Box>
          </Button>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content minW="56" borderRadius="control">
              <Menu.RadioItemGroup
                value={active?.slug ?? ''}
                onValueChange={({ value }) => navigate(orgPath(value))}
              >
                {organizations.map(({ id, name, slug, role }) => (
                  <Menu.RadioItem key={id} value={slug}>
                    <Menu.ItemIndicator />
                    <Box minW={0}>
                      <Text truncate>{name}</Text>
                      <Text fontSize="xs" color="ui.secondary">
                        {ROLE_LABELS[role]}
                      </Text>
                    </Box>
                  </Menu.RadioItem>
                ))}
              </Menu.RadioItemGroup>
              {organizations.length > 0 && <Menu.Separator />}
              <Menu.Item value="create" onClick={() => setIsCreateOpen(true)}>
                Створити організацію
              </Menu.Item>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
      <CreateOrganizationModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />
    </>
  );
};

export default OrganizationSwitcher;
