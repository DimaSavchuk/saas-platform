import type { Request, Response } from 'express';
import * as organizationService from '../services/organizationService.js';

class OrganizationController {
  create = async (req: Request, res: Response) => {
    const organization = await organizationService.createOrganization(
      req.user!.id,
      req.body.name
    );

    res.status(201).json({
      code: 201,
      message: 'success',
      data: { organization, role: 'OWNER' },
    });
  };

  getOne = async (req: Request, res: Response) => {
    const data = await organizationService.getOrganization(req.tenant!);

    res.status(200).json({ code: 200, message: 'success', data });
  };

  update = async (req: Request, res: Response) => {
    const data = await organizationService.updateOrganization(
      req.tenant!,
      req.body
    );

    res.status(200).json({ code: 200, message: 'success', data });
  };

  transferOwnership = async (req: Request, res: Response) => {
    await organizationService.transferOwnership(req.tenant!, req.body.memberId);

    res.status(204).send();
  };

  delete = async (req: Request, res: Response) => {
    await organizationService.deleteOrganization(req.tenant!);

    res.status(204).send();
  };

  switch = async (req: Request, res: Response) => {
    const data = await organizationService.switchOrganization(
      req.user!.id,
      req.tenant!
    );

    res.status(200).json({ code: 200, message: 'success', data });
  };

  leave = async (req: Request, res: Response) => {
    await organizationService.leaveOrganization(req.tenant!);

    res.status(204).send();
  };

  getMembers = async (req: Request, res: Response) => {
    const members = await organizationService.listMembers(req.tenant!);

    res.status(200).json({
      code: 200,
      message: 'success',
      data: members,
      qty: members.length,
    });
  };

  updateMemberRole = async (req: Request, res: Response) => {
    const member = await organizationService.updateMemberRole(
      req.tenant!,
      req.params.memberId as string,
      req.body.role
    );

    res.status(200).json({ code: 200, message: 'success', data: member });
  };

  removeMember = async (req: Request, res: Response) => {
    await organizationService.removeMember(
      req.tenant!,
      req.params.memberId as string
    );

    res.status(204).send();
  };
}

export default new OrganizationController();
