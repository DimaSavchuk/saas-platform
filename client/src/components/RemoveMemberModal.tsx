import { getErrorMessage } from '@/helpers/apiError';
import { useRemoveMemberMutation } from '@/redux/api/organizationApi';
import type { Member } from '@/types/api';
import ConfirmModal from './ConfirmModal';

interface Props {
  slug: string;
  member: Member;
  onClose: () => void;
}

const RemoveMemberModal = ({ slug, member, onClose }: Props) => {
  const [removeMember, { isLoading, error }] = useRemoveMemberMutation();

  const handleConfirm = async () => {
    const result = await removeMember({ slug, memberId: member.id });

    if (!result.error) {
      onClose();
    }
  };

  return (
    <ConfirmModal
      title="Видалити учасника?"
      text={`${member.name} втратить доступ до організації.`}
      confirmLabel="Видалити"
      isOpen
      isLoading={isLoading}
      error={
        error
          ? getErrorMessage(error, {
              403: 'У вас немає прав видалити цього учасника',
              404: 'Учасника вже немає в організації',
            })
          : null
      }
      onConfirm={handleConfirm}
      onClose={onClose}
    />
  );
};

export default RemoveMemberModal;
