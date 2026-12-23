import { useParams } from 'react-router';
import { useAuth } from './useAuth';

export const useOrganization = () => {
  const { slug } = useParams();
  const { organizations } = useAuth();

  return organizations.find(org => org.slug === slug) ?? null;
};
