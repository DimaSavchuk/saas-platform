import type { RequestHandler } from 'express';
import { HttpError } from '../helpers/HttpError.js';
import { MembershipModel, OrganizationModel } from '../models/index.js';

export const tenantMiddleware: RequestHandler = async (req, res, next) => {
  const { slug } = req.params;

  if (!req.user || typeof slug !== 'string') {
    throw new HttpError(401, 'Not authorized');
  }

  const organization = await OrganizationModel.findOne({
    slug: slug.toLowerCase(),
    deletedAt: null,
  })
    .select('_id slug')
    .lean();

  const membership = organization
    ? await MembershipModel.findOne({
        organizationId: organization._id,
        userId: req.user.id,
      })
        .select('_id role')
        .lean()
    : null;

  if (!organization || !membership) {
    throw new HttpError(404, 'Organization not found');
  }

  req.tenant = {
    organizationId: organization._id,
    slug: organization.slug,
    membershipId: membership._id,
    role: membership.role,
  };

  next();
};
