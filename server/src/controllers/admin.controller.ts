import { Response, NextFunction } from 'express';
import { adminService } from '../services/admin.service';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { updateUserRoleSchema, createCouponSchema } from '../validations/admin.validation';

export class AdminController {
  async getMetrics(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const metrics = await adminService.getAdminMetrics();

      res.status(200).json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      next(error);
    }
  }

  async getSalesAnalytics(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const days = req.query.days ? parseInt(req.query.days as string, 10) : 7;
      const analytics = await adminService.getSalesAnalytics(days);

      res.status(200).json({
        success: true,
        data: analytics,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllUsers(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const users = await adminService.getAllUsers();

      res.status(200).json({
        success: true,
        data: users,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateUserRole(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const validatedData = updateUserRoleSchema.parse(req.body);
      const user = await adminService.updateUserRole(id, validatedData.role);

      res.status(200).json({
        success: true,
        message: `User role updated to ${validatedData.role}`,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllCoupons(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const coupons = await adminService.getAllCoupons();

      res.status(200).json({
        success: true,
        data: coupons,
      });
    } catch (error) {
      next(error);
    }
  }

  async createCoupon(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const validatedData = createCouponSchema.parse(req.body);
      const coupon = await adminService.createCoupon(validatedData);

      res.status(201).json({
        success: true,
        message: `Coupon "${coupon.code}" created successfully!`,
        data: coupon,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const adminController = new AdminController();
