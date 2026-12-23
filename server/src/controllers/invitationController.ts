import type { Request, Response } from 'express';
import { ENV } from '../config/env.js';
import * as invitationService from '../services/invitationService.js';

class InvitationController {
  create = async (req: Request, res: Response) => {
    const { invitation, inviteUrl, token, emailSent } =
      await invitationService.createInvitation(
        req.tenant!,
        req.user!.id,
        req.body
      );

    res.status(201).json({
      code: 201,
      message: 'success',
      data: {
        invitation,
        emailSent,
        ...(emailSent && ENV.NODE_ENV === 'production'
          ? {}
          : { inviteUrl, token }),
      },
    });
  };

  getAll = async (req: Request, res: Response) => {
    const invitations = await invitationService.listInvitations(req.tenant!);

    res.status(200).json({
      code: 200,
      message: 'success',
      data: invitations,
      qty: invitations.length,
    });
  };

  revoke = async (req: Request, res: Response) => {
    await invitationService.revokeInvitation(
      req.tenant!,
      req.params.invitationId as string
    );

    res.status(204).send();
  };

  preview = async (req: Request, res: Response) => {
    const data = await invitationService.getInvitationPreview(
      req.params.token as string
    );

    res.status(200).json({ code: 200, message: 'success', data });
  };

  accept = async (req: Request, res: Response) => {
    const data = await invitationService.acceptInvitation(
      req.params.token as string,
      req.user!.id
    );

    res.status(200).json({ code: 200, message: 'success', data });
  };
}

export default new InvitationController();
