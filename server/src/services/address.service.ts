import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { CreateAddressInput, UpdateAddressInput } from '../validations/address.validation';

export class AddressService {
  async getAddresses(userId: string) {
    return prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async getAddressById(userId: string, addressId: string) {
    const address = await prisma.address.findFirst({
      where: { id: addressId, userId },
    });

    if (!address) {
      throw new AppError('Address not found', 404);
    }

    return address;
  }

  async createAddress(userId: string, data: CreateAddressInput) {
    const count = await prisma.address.count({ where: { userId } });
    const isDefault = data.isDefault || count === 0;

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    return prisma.address.create({
      data: {
        userId,
        fullName: data.fullName,
        phone: data.phone,
        streetAddress: data.streetAddress,
        apartment: data.apartment || null,
        city: data.city,
        state: data.state,
        postalCode: data.postalCode,
        country: data.country || 'India',
        addressType: data.addressType,
        isDefault,
      },
    });
  }

  async updateAddress(userId: string, addressId: string, data: UpdateAddressInput) {
    const existing = await prisma.address.findFirst({
      where: { id: addressId, userId },
    });

    if (!existing) {
      throw new AppError('Address not found', 404);
    }

    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId, id: { not: addressId } },
        data: { isDefault: false },
      });
    }

    return prisma.address.update({
      where: { id: addressId },
      data,
    });
  }

  async setDefaultAddress(userId: string, addressId: string) {
    const existing = await prisma.address.findFirst({
      where: { id: addressId, userId },
    });

    if (!existing) {
      throw new AppError('Address not found', 404);
    }

    await prisma.address.updateMany({
      where: { userId },
      data: { isDefault: false },
    });

    return prisma.address.update({
      where: { id: addressId },
      data: { isDefault: true },
    });
  }

  async deleteAddress(userId: string, addressId: string) {
    const existing = await prisma.address.findFirst({
      where: { id: addressId, userId },
    });

    if (!existing) {
      throw new AppError('Address not found', 404);
    }

    await prisma.address.delete({
      where: { id: addressId },
    });

    // If deleted address was default, set the latest remaining address as default
    if (existing.isDefault) {
      const latest = await prisma.address.findFirst({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });

      if (latest) {
        await prisma.address.update({
          where: { id: latest.id },
          data: { isDefault: true },
        });
      }
    }

    return { message: 'Address deleted successfully' };
  }
}

export const addressService = new AddressService();
