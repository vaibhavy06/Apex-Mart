import { Router } from 'express';
import { addressController } from '../controllers/address.controller';
import { authenticate } from '../middleware/auth.middleware';

export const addressRouter = Router();

/**
 * @openapi
 * /addresses:
 *   get:
 *     summary: List customer delivery addresses
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of saved addresses
 */
addressRouter.get('/', authenticate, addressController.getAddresses.bind(addressController));

/**
 * @openapi
 * /addresses:
 *   post:
 *     summary: Create new delivery address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Address created
 */
addressRouter.post('/', authenticate, addressController.createAddress.bind(addressController));

/**
 * @openapi
 * /addresses/{id}:
 *   put:
 *     summary: Update delivery address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Address updated
 */
addressRouter.put('/:id', authenticate, addressController.updateAddress.bind(addressController));

/**
 * @openapi
 * /addresses/{id}/default:
 *   put:
 *     summary: Set address as default shipping address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Default address set
 */
addressRouter.put('/:id/default', authenticate, addressController.setDefaultAddress.bind(addressController));

/**
 * @openapi
 * /addresses/{id}:
 *   delete:
 *     summary: Delete delivery address
 *     tags: [Addresses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Address deleted
 */
addressRouter.delete('/:id', authenticate, addressController.deleteAddress.bind(addressController));
