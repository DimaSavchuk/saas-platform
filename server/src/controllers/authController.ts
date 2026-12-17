import type { CookieOptions, Request, Response } from 'express';
import { ENV } from '../config/env.js';
import { HttpError } from '../helpers/HttpError.js';
import * as authService from '../services/authService.js';

const REFRESH_COOKIE = 'refreshToken';

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: ENV.NODE_ENV === 'production',
  sameSite: 'strict',
  path: '/api/auth',
};

const getClientInfo = (req: Request) => ({
  userAgent: req.get('user-agent'),
  ip: req.ip,
});

const setRefreshCookie = (res: Response, token: string, expires: Date) => {
  res.cookie(REFRESH_COOKIE, token, { ...cookieOptions, expires });
};

const getRefreshCookie = (req: Request): string | undefined =>
  req.cookies?.[REFRESH_COOKIE];

class AuthController {
  register = async (req: Request, res: Response) => {
    const { user, organization, accessToken, refreshToken, refreshExpiresAt } =
      await authService.register(req.body, getClientInfo(req));

    setRefreshCookie(res, refreshToken, refreshExpiresAt);
    res.status(201).json({
      code: 201,
      message: 'success',
      data: { user, organization, accessToken },
    });
  };

  login = async (req: Request, res: Response) => {
    const { user, accessToken, refreshToken, refreshExpiresAt } =
      await authService.login(req.body, getClientInfo(req));

    setRefreshCookie(res, refreshToken, refreshExpiresAt);
    res.status(200).json({
      code: 200,
      message: 'success',
      data: { user, accessToken },
    });
  };

  refresh = async (req: Request, res: Response) => {
    const token = getRefreshCookie(req);

    if (!token) {
      throw new HttpError(401, 'Not authorized');
    }

    try {
      const { accessToken, refreshToken, refreshExpiresAt } =
        await authService.refresh(token, getClientInfo(req));

      setRefreshCookie(res, refreshToken, refreshExpiresAt);
      res.status(200).json({
        code: 200,
        message: 'success',
        data: { accessToken },
      });
    } catch (error) {
      res.clearCookie(REFRESH_COOKIE, cookieOptions);
      throw error;
    }
  };

  logout = async (req: Request, res: Response) => {
    const token = getRefreshCookie(req);

    if (token) {
      await authService.logout(token);
    }

    res.clearCookie(REFRESH_COOKIE, cookieOptions);
    res.status(204).send();
  };

  current = async (req: Request, res: Response) => {
    const data = await authService.getCurrentUser(req.user!.id);

    res.status(200).json({ code: 200, message: 'success', data });
  };
}

export default new AuthController();
