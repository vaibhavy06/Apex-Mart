import { Response, NextFunction } from 'express';
import { addressService } from '../services/address.service';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { createAddressSchema, updateAddressSchema } from '../validations/address.validation';

export class AddressController {
  async getAddresses(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const addresses = await addressService.getAddresses(userId);

      res.status(200).json({
        success: true,
        data: addresses,
      });
    } catch (error) {
      next(error);
    }
  }

  async createAddress(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const validatedData = createAddressSchema.parse(req.body);
      const address = await addressService.createAddress(userId, validatedData);

      res.status(201).json({
        success: true,
        message: 'Address created successfully',
        data: address,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateAddress(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const { id } = req.params;
      const validatedData = updateAddressSchema.parse(req.body);
      const address = await addressService.updateAddress(userId, id, validatedData);

      res.status(200).json({
        success: true,
        message: 'Address updated successfully',
        data: address,
      });
    } catch (error) {
      next(error);
    }
  }

  async setDefaultAddress(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const { id } = req.params;
      const address = await addressService.setDefaultAddress(userId, id);

      res.status(200).json({
        success: true,
        message: 'Default address updated',
        data: address,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteAddress(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const { id } = req.params;
      const result = await addressService.deleteAddress(userId, id);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const addressController = new AddressController();
