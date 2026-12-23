import { useNavigate } from 'react-router';
import { ROUTER } from '@/constants/routes';
import { getErrorMessage } from '@/helpers/apiError';
import { useLeaveOrganizationMutation } from '@/redux/api/organizationApi';
import type { OrganizationSummary } from '@/types/api';
import ConfirmModal from './ConfirmModal';

interface Props {
  organization: OrganizationSummary;
  onClose: () => void;
}

const LeaveOrganizationModal = ({ organization, onClose }: Props) => {
  const navigate = useNavigate();
  const [leaveOrganization, { isLoading, error }] =
    useLeaveOrganizationMutation();

  const handleConfirm = async () => {
    const result = await leaveOrganization(organization.slug);

    if (!result.error) {
      navigate(ROUTER.HOME, { replace: true });
    }
  };

  return (
    <ConfirmModal
      title="Вийти з організації?"
      text={`Ви втратите доступ до «${organization.name}». Повернутися можна лише за запрошенням.`}
      confirmLabel="Вийти"
      isOpen
      isLoading={isLoading}
      error={
        error
          ? getErrorMessage(error, {
              409: 'Ви єдиний власник. Спершу призначте власником когось іншого',
            })
          : null
      }
      onConfirm={handleConfirm}
      onClose={onClose}
    />
  );
};

export default LeaveOrganizationModal;
