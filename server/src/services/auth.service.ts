import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  invalidateRefreshToken,
} from '../utils/token.utils';
import {
  RegisterInput,
  LoginInput,
  UpdateProfileInput,
  ChangePasswordInput,
  ForgotPasswordInput,
  ResetPasswordInput,
  GoogleAuthInput,
} from '../validations/auth.validation';
import { Role } from '../types/enums';

export class AuthService {
  async register(input: RegisterInput) {
    const existingUser = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });

    if (existingUser) {
      throw new AppError('An account with this email already exists', 409);
    }

    if (input.role === Role.SELLER && !input.storeName) {
      throw new AppError('Store name is required for seller accounts', 400);
    }

    if (input.role === Role.SELLER && input.storeName) {
      const existingStore = await prisma.sellerProfile.findUnique({
        where: { storeName: input.storeName },
      });
      if (existingStore) {
        throw new AppError('This store name is already taken. Please choose another.', 409);
      }
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          name: input.name,
          email: input.email.toLowerCase(),
          passwordHash,
          role: input.role,
          phoneNumber: input.phoneNumber,
          isEmailVerified: true, // Default verified for demo convenience
        },
      });

      // If registered as Seller, create SellerProfile
      if (input.role === Role.SELLER && input.storeName) {
        await tx.sellerProfile.create({
          data: {
            userId: newUser.id,
            storeName: input.storeName,
            isVerified: true,
          },
        });
      }

      // Initialize empty cart & wishlist
      await tx.cart.create({
        data: { userId: newUser.id },
      });

      await tx.wishlist.create({
        data: { userId: newUser.id },
      });

      return newUser;
    });

    const userWithProfile = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phoneNumber: true,
        avatarUrl: true,
        isEmailVerified: true,
        createdAt: true,
        sellerProfile: {
          select: {
            id: true,
            storeName: true,
            isVerified: true,
          },
        },
      },
    });

    if (!userWithProfile) {
      throw new AppError('Failed to create and retrieve user account', 500);
    }

    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role as Role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = await generateRefreshToken(tokenPayload);

    return {
      user: userWithProfile,
      accessToken,
      refreshToken,
    };
  }

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
      include: {
        sellerProfile: {
          select: {
            id: true,
            storeName: true,
            isVerified: true,
            rating: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role as Role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = await generateRefreshToken(tokenPayload);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, resetPasswordToken, resetPasswordExpires, ...safeUser } = user;

    return {
      user: safeUser,
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(token: string) {
    if (!token) {
      throw new AppError('Refresh token required', 401);
    }

    const payload = await verifyRefreshToken(token);
    if (!payload) {
      throw new AppError('Invalid or expired refresh token. Please sign in again.', 401);
    }

    let user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        avatarUrl: true,
        sellerProfile: {
          select: {
            id: true,
            storeName: true,
            isVerified: true,
          },
        },
      },
    });

    if (!user && payload.email) {
      user = await prisma.user.findUnique({
        where: { email: payload.email },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          avatarUrl: true,
          sellerProfile: {
            select: {
              id: true,
              storeName: true,
              isVerified: true,
            },
          },
        },
      });
    }

    if (!user) {
      throw new AppError('User not found. Please log in again.', 401);
    }

    // Invalidate previous refresh token and issue rotated new pair
    await invalidateRefreshToken(user.id, token);

    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role as Role,
    };

    const newAccessToken = generateAccessToken(tokenPayload);
    const newRefreshToken = await generateRefreshToken(tokenPayload);

    return {
      user,
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(userId: string, refreshToken?: string) {
    if (refreshToken) {
      await invalidateRefreshToken(userId, refreshToken);
    }
    return { message: 'Logged out successfully' };
  }

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phoneNumber: true,
        avatarUrl: true,
        isEmailVerified: true,
        createdAt: true,
        sellerProfile: {
          select: {
            id: true,
            storeName: true,
            storeDescription: true,
            storeLogo: true,
            storeBanner: true,
            gstin: true,
            isVerified: true,
            rating: true,
            totalSales: true,
          },
        },
        addresses: {
          orderBy: { isDefault: 'desc' },
        },
        _count: {
          select: {
            orders: true,
            reviews: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }

  async updateProfile(userId: string, input: UpdateProfileInput) {
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(input.name && { name: input.name }),
        ...(input.phoneNumber !== undefined && { phoneNumber: input.phoneNumber }),
        ...(input.avatarUrl !== undefined && { avatarUrl: input.avatarUrl || null }),
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phoneNumber: true,
        avatarUrl: true,
        isEmailVerified: true,
        createdAt: true,
        sellerProfile: {
          select: {
            id: true,
            storeName: true,
            isVerified: true,
          },
        },
      },
    });

    return updatedUser;
  }

  async changePassword(userId: string, input: ChangePasswordInput) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isMatch = await bcrypt.compare(input.currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Current password does not match', 400);
    }

    const newHash = await bcrypt.hash(input.newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newHash },
    });

    return { message: 'Password updated successfully' };
  }

  async forgotPassword(input: ForgotPasswordInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email.toLowerCase() },
    });

    if (!user) {
      // Return success even if not found to prevent user enumeration attacks
      return { message: 'If an account exists with this email, a password reset link has been dispatched.' };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: resetTokenHash,
        resetPasswordExpires: expires,
      },
    });

    return {
      message: 'Password reset link dispatched to email',
      // For local development convenience, return demo token:
      ...(process.env.NODE_ENV === 'development' && { demoResetToken: resetToken }),
    };
  }

  async resetPassword(input: ResetPasswordInput) {
    const resetTokenHash = crypto.createHash('sha256').update(input.token).digest('hex');

    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: resetTokenHash,
        resetPasswordExpires: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      throw new AppError('Password reset token is invalid or has expired', 400);
    }

    const passwordHash = await bcrypt.hash(input.newPassword, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
    });

    return { message: 'Password has been reset successfully. You can now log in.' };
  }

  async googleAuth(input: GoogleAuthInput) {
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { googleId: input.googleId },
          { email: input.email.toLowerCase() },
        ],
      },
      include: {
        sellerProfile: {
          select: {
            id: true,
            storeName: true,
            isVerified: true,
          },
        },
      },
    });

    if (!user) {
      const randomPassword = crypto.randomBytes(16).toString('hex');
      const passwordHash = await bcrypt.hash(randomPassword, 10);

      user = await prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
          data: {
            email: input.email.toLowerCase(),
            name: input.name,
            googleId: input.googleId,
            passwordHash,
            avatarUrl: input.avatarUrl,
            isEmailVerified: true,
            role: Role.CUSTOMER,
          },
          include: {
            sellerProfile: {
              select: {
                id: true,
                storeName: true,
                isVerified: true,
              },
            },
          },
        });

        await tx.cart.create({ data: { userId: newUser.id } });
        await tx.wishlist.create({ data: { userId: newUser.id } });

        return newUser;
      });
    } else if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: input.googleId,
          avatarUrl: user.avatarUrl || input.avatarUrl,
        },
        include: {
          sellerProfile: {
            select: {
              id: true,
              storeName: true,
              isVerified: true,
            },
          },
        },
      });
    }

    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role as Role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = await generateRefreshToken(tokenPayload);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash, resetPasswordToken, resetPasswordExpires, ...safeUser } = user;

    return {
      user: safeUser,
      accessToken,
      refreshToken,
    };
  }
}

export const authService = new AuthService();
