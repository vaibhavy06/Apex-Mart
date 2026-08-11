import { PrismaClient } from '@prisma/client';
import {
  Role,
  AddressType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PaymentProvider,
  DiscountType,
  ReviewStatus,
  NotificationType,
} from '../src/types/enums';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed for SQLite dev.db...');

  // Clean existing tables
  await prisma.auditLog.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.reviewImage.deleteMany({});
  await prisma.review.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.orderStatusHistory.deleteMany({});
  await prisma.orderItem.deleteMany({});
  await prisma.order.deleteMany({});
  await prisma.cartItem.deleteMany({});
  await prisma.cart.deleteMany({});
  await prisma.wishlistItem.deleteMany({});
  await prisma.wishlist.deleteMany({});
  await prisma.inventory.deleteMany({});
  await prisma.productImage.deleteMany({});
  await prisma.productVariant.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.coupon.deleteMany({});
  await prisma.address.deleteMany({});
  await prisma.sellerProfile.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('🧹 Cleaned previous database records.');

  // -------------------------------------------------------------
  // 1. CREATE USERS
  // -------------------------------------------------------------
  const adminPassword = await bcrypt.hash('Admin@123456', 10);
  const sellerPassword = await bcrypt.hash('Seller@123456', 10);
  const customerPassword = await bcrypt.hash('Customer@123456', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@shop.com',
      passwordHash: adminPassword,
      name: 'Apex Admin',
      role: Role.ADMIN,
      phoneNumber: '+919876543210',
      isEmailVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  });

  const seller1User = await prisma.user.create({
    data: {
      email: 'seller@shop.com',
      passwordHash: sellerPassword,
      name: 'Vikram Electronics',
      role: Role.SELLER,
      phoneNumber: '+919811223344',
      isEmailVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    },
  });

  const seller2User = await prisma.user.create({
    data: {
      email: 'fashion_seller@shop.com',
      passwordHash: sellerPassword,
      name: 'Ananya Fashion Hub',
      role: Role.SELLER,
      phoneNumber: '+919833445566',
      isEmailVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    },
  });

  const customer1 = await prisma.user.create({
    data: {
      email: 'customer@shop.com',
      passwordHash: customerPassword,
      name: 'Rahul Verma',
      role: Role.CUSTOMER,
      phoneNumber: '+919711002233',
      isEmailVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      email: 'sneha@shop.com',
      passwordHash: customerPassword,
      name: 'Sneha Patel',
      role: Role.CUSTOMER,
      phoneNumber: '+919655443322',
      isEmailVerified: true,
      avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    },
  });

  console.log('✅ Created 5 Demo Users (Admin, 2 Sellers, 2 Customers)');

  // -------------------------------------------------------------
  // 2. CREATE SELLER PROFILES
  // -------------------------------------------------------------
  const seller1Profile = await prisma.sellerProfile.create({
    data: {
      userId: seller1User.id,
      storeName: 'Apex Electronics Hub',
      storeDescription: 'Authorized distributor for premium flagship audio, smartphones, and laptops.',
      storeLogo: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=150&auto=format&fit=crop&q=80',
      gstin: '29ABCDE1234F1Z5',
      pan: 'ABCDE1234F',
      bankAccountNumber: '918273645019',
      ifscCode: 'HDFC0001234',
      isVerified: true,
      rating: 4.9,
      totalSales: 1250000.0,
    },
  });

  const seller2Profile = await prisma.sellerProfile.create({
    data: {
      userId: seller2User.id,
      storeName: 'Urban Trendz & Apparel',
      storeDescription: 'Direct-to-consumer trending streetwear, luxury sneakers, and accessories.',
      storeLogo: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=150&auto=format&fit=crop&q=80',
      gstin: '29WXYZ9876E2Z9',
      pan: 'WXYZ9876E',
      bankAccountNumber: '102938475601',
      ifscCode: 'SBIN0004321',
      isVerified: true,
      rating: 4.7,
      totalSales: 450000.0,
    },
  });

  console.log('✅ Created 2 Seller Profiles');

  // -------------------------------------------------------------
  // 3. CREATE CUSTOMER ADDRESSES
  // -------------------------------------------------------------
  const customerAddress1 = await prisma.address.create({
    data: {
      userId: customer1.id,
      fullName: 'Rahul Verma',
      phone: '+919711002233',
      streetAddress: 'Flat 402, Sunshine Heights, Indiranagar',
      apartment: '100 Feet Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560038',
      country: 'India',
      isDefault: true,
      addressType: AddressType.HOME,
    },
  });

  await prisma.address.create({
    data: {
      userId: customer1.id,
      fullName: 'Rahul Verma (Work)',
      phone: '+919711002233',
      streetAddress: 'Tower B, 7th Floor, RMZ Infinity Tech Park',
      apartment: 'Old Madras Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560016',
      country: 'India',
      isDefault: false,
      addressType: AddressType.WORK,
    },
  });

  console.log('✅ Created Customer Saved Addresses');

  // -------------------------------------------------------------
  // 4. CREATE CATEGORIES
  // -------------------------------------------------------------
  const catElectronics = await prisma.category.create({
    data: {
      name: 'Electronics & Gadgets',
      slug: 'electronics',
      description: 'Cutting-edge smartphones, premium audio, computers, and wearables.',
      imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=500&auto=format&fit=crop&q=80',
      iconName: 'Laptop',
    },
  });

  const catSmartphones = await prisma.category.create({
    data: {
      name: 'Smartphones',
      slug: 'smartphones',
      description: 'Flagship 5G devices from Apple, Samsung, Google & OnePlus.',
      imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&auto=format&fit=crop&q=80',
      iconName: 'Smartphone',
      parentId: catElectronics.id,
    },
  });

  const catAudio = await prisma.category.create({
    data: {
      name: 'Headphones & Audio',
      slug: 'audio',
      description: 'Noise-canceling headphones, TWS earbuds, and studio monitors.',
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80',
      iconName: 'Headphones',
      parentId: catElectronics.id,
    },
  });

  const catLaptops = await prisma.category.create({
    data: {
      name: 'Laptops & Workstations',
      slug: 'laptops',
      description: 'MacBooks, gaming laptops, and ultra-thin professional notebooks.',
      imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=80',
      iconName: 'Cpu',
      parentId: catElectronics.id,
    },
  });

  const catFashion = await prisma.category.create({
    data: {
      name: 'Fashion & Apparel',
      slug: 'fashion',
      description: 'Contemporary streetwear, everyday essentials, and designer collections.',
      imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=500&auto=format&fit=crop&q=80',
      iconName: 'Shirt',
    },
  });

  const catSneakers = await prisma.category.create({
    data: {
      name: 'Sneakers & Footwear',
      slug: 'sneakers',
      description: 'Performance running shoes and limited-edition sneakers.',
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&auto=format&fit=crop&q=80',
      iconName: 'Footprints',
      parentId: catFashion.id,
    },
  });

  const catHome = await prisma.category.create({
    data: {
      name: 'Home & Kitchen',
      slug: 'home-kitchen',
      description: 'Smart appliances, ergonomic furniture, and premium kitchenware.',
      imageUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&auto=format&fit=crop&q=80',
      iconName: 'Home',
    },
  });

  console.log('✅ Created Category Tree Hierarchy');

  // -------------------------------------------------------------
  // 5. CREATE REALISTIC PRODUCTS
  // -------------------------------------------------------------

  // Product 1: Apple iPhone 15 Pro Max
  const p1 = await prisma.product.create({
    data: {
      title: 'Apple iPhone 15 Pro Max (256 GB) - Natural Titanium',
      slug: 'apple-iphone-15-pro-max',
      description: 'iPhone 15 Pro Max is forged in titanium and features the groundbreaking A17 Pro chip, a customizable Action button, and the most powerful iPhone camera system ever with 5x optical zoom.',
      shortDescription: 'Forged in titanium with A17 Pro chip and 48MP Pro camera system.',
      brand: 'Apple',
      price: 159900.0,
      discountPrice: 148900.0,
      discountPercentage: 7.0,
      rating: 4.9,
      numReviews: 128,
      isFeatured: true,
      isTrending: true,
      tags: JSON.stringify(['smartphone', 'apple', 'flagship', '5G', 'titanium']),
      specs: JSON.stringify({
        'Display': '6.7-inch Super Retina XDR with ProMotion 120Hz',
        'Chip': 'A17 Pro chip with 6-core GPU',
        'Camera': '48MP Main + 12MP Ultra Wide + 12MP 5x Telephoto',
        'Battery': 'Up to 29 hours video playback',
        'Material': 'Aerospace-grade titanium design',
      }),
      categoryId: catSmartphones.id,
      sellerId: seller1Profile.id,
    },
  });

  await prisma.productImage.createMany({
    data: [
      {
        productId: p1.id,
        url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80',
        altText: 'iPhone 15 Pro Max Front & Back',
        isPrimary: true,
        order: 1,
      },
      {
        productId: p1.id,
        url: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&auto=format&fit=crop&q=80',
        altText: 'iPhone 15 Pro Max In Hand',
        isPrimary: false,
        order: 2,
      },
    ],
  });

  const p1v1 = await prisma.productVariant.create({
    data: {
      productId: p1.id,
      sku: 'IPHONE15PM-256-NAT',
      title: 'Natural Titanium / 256 GB',
      price: 159900.0,
      discountPrice: 148900.0,
      stock: 35,
      attributes: JSON.stringify({ color: 'Natural Titanium', storage: '256 GB' }),
    },
  });

  const p1v2 = await prisma.productVariant.create({
    data: {
      productId: p1.id,
      sku: 'IPHONE15PM-512-BLK',
      title: 'Black Titanium / 512 GB',
      price: 179900.0,
      discountPrice: 169900.0,
      stock: 20,
      attributes: JSON.stringify({ color: 'Black Titanium', storage: '512 GB' }),
    },
  });

  await prisma.inventory.createMany({
    data: [
      { variantId: p1v1.id, quantity: 35 },
      { variantId: p1v2.id, quantity: 20 },
    ],
  });

  // Product 2: Sony WH-1000XM5 Wireless Headphones
  const p2 = await prisma.product.create({
    data: {
      title: 'Sony WH-1000XM5 Wireless Industry Leading Noise Canceling Headphones',
      slug: 'sony-wh-1000xm5-wireless-headphones',
      description: 'The Sony WH-1000XM5 headphones rewrite the rules for distraction-free listening with two processors controlling 8 microphones for unprecedented noise cancellation and crystal-clear hands-free calling.',
      shortDescription: 'Industry-leading noise cancellation with 30-hour battery life and LDAC Hi-Res Audio.',
      brand: 'Sony',
      price: 34990.0,
      discountPrice: 28990.0,
      discountPercentage: 17.0,
      rating: 4.8,
      numReviews: 245,
      isFeatured: true,
      isTrending: true,
      tags: JSON.stringify(['audio', 'sony', 'headphones', 'noise-canceling', 'bluetooth']),
      specs: JSON.stringify({
        'Driver Unit': '30mm Carbon Fiber Precision Driver',
        'Battery Life': 'Up to 30 hours with ANC on',
        'Connectivity': 'Bluetooth 5.2, Multipoint connection',
        'Weight': '250 grams',
        'Fast Charging': '3 min charge gives 3 hours playback',
      }),
      categoryId: catAudio.id,
      sellerId: seller1Profile.id,
    },
  });

  await prisma.productImage.createMany({
    data: [
      {
        productId: p2.id,
        url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
        altText: 'Sony WH-1000XM5 Black',
        isPrimary: true,
        order: 1,
      },
      {
        productId: p2.id,
        url: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&auto=format&fit=crop&q=80',
        altText: 'Sony WH-1000XM5 Silver Angle',
        isPrimary: false,
        order: 2,
      },
    ],
  });

  const p2v1 = await prisma.productVariant.create({
    data: {
      productId: p2.id,
      sku: 'SONY-XM5-BLK',
      title: 'Midnight Black',
      price: 34990.0,
      discountPrice: 28990.0,
      stock: 45,
      attributes: JSON.stringify({ color: 'Midnight Black' }),
    },
  });

  const p2v2 = await prisma.productVariant.create({
    data: {
      productId: p2.id,
      sku: 'SONY-XM5-SLV',
      title: 'Silver Platinum',
      price: 34990.0,
      discountPrice: 28990.0,
      stock: 25,
      attributes: JSON.stringify({ color: 'Silver Platinum' }),
    },
  });

  await prisma.inventory.createMany({
    data: [
      { variantId: p2v1.id, quantity: 45 },
      { variantId: p2v2.id, quantity: 25 },
    ],
  });

  // Product 3: Apple MacBook Pro 14" M3 Pro
  const p3 = await prisma.product.create({
    data: {
      title: 'Apple MacBook Pro 14-inch (M3 Pro, 18GB Unified Memory, 512GB SSD) - Space Black',
      slug: 'apple-macbook-pro-14-m3-pro',
      description: 'MacBook Pro with M3 Pro chip delivers staggering performance for demanding workflows like software compilation, 8K video editing, and machine learning models.',
      shortDescription: 'Liquid Retina XDR display, M3 Pro 11-core CPU, 14-core GPU, up to 18 hours battery.',
      brand: 'Apple',
      price: 199900.0,
      discountPrice: 184900.0,
      discountPercentage: 8.0,
      rating: 4.9,
      numReviews: 89,
      isFeatured: true,
      isTrending: false,
      tags: JSON.stringify(['macbook', 'apple', 'laptop', 'm3-pro', 'pro-workstation']),
      specs: JSON.stringify({
        'Processor': 'Apple M3 Pro (11-core CPU, 14-core GPU)',
        'RAM': '18GB Unified Memory',
        'Storage': '512GB High-speed NVMe SSD',
        'Display': '14.2-inch Liquid Retina XDR (3024x1964, 1600 nits peak)',
        'Ports': '3x Thunderbolt 4, HDMI, SDXC card slot, MagSafe 3',
      }),
      categoryId: catLaptops.id,
      sellerId: seller1Profile.id,
    },
  });

  await prisma.productImage.createMany({
    data: [
      {
        productId: p3.id,
        url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
        altText: 'MacBook Pro 14 M3',
        isPrimary: true,
        order: 1,
      },
    ],
  });

  const p3v1 = await prisma.productVariant.create({
    data: {
      productId: p3.id,
      sku: 'MBP14-M3PRO-512-BLK',
      title: 'Space Black / 18GB / 512GB',
      price: 199900.0,
      discountPrice: 184900.0,
      stock: 18,
      attributes: JSON.stringify({ color: 'Space Black', memory: '18GB', storage: '512GB' }),
    },
  });

  await prisma.inventory.create({
    data: { variantId: p3v1.id, quantity: 18 },
  });

  // Product 4: Nike Air Max 270 React Sneakers
  const p4 = await prisma.product.create({
    data: {
      title: 'Nike Air Max 270 React Premium Lifestyle Sneakers',
      slug: 'nike-air-max-270-react',
      description: 'Nike Air Max 270 combines the brand’s biggest heel Max Air unit yet with soft, springy Nike React foam for cushioning that doesn’t quit.',
      shortDescription: 'Legendary 270 Air unit comfort fused with modern streetwear aesthetics.',
      brand: 'Nike',
      price: 13995.0,
      discountPrice: 9995.0,
      discountPercentage: 29.0,
      rating: 4.7,
      numReviews: 182,
      isFeatured: true,
      isTrending: true,
      tags: JSON.stringify(['sneakers', 'nike', 'air-max', 'running', 'streetwear']),
      specs: JSON.stringify({
        'Upper Material': 'Engineered mesh with synthetic overlays',
        'Sole': 'Full rubber outsole with 270 Air bubble',
        'Closure': 'Lace-Up',
        'Ideal For': 'Men & Women (Unisex)',
      }),
      categoryId: catSneakers.id,
      sellerId: seller2Profile.id,
    },
  });

  await prisma.productImage.createMany({
    data: [
      {
        productId: p4.id,
        url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
        altText: 'Nike Air Max 270 Red/White',
        isPrimary: true,
        order: 1,
      },
      {
        productId: p4.id,
        url: 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=800&auto=format&fit=crop&q=80',
        altText: 'Nike Air Max Side View',
        isPrimary: false,
        order: 2,
      },
    ],
  });

  const p4v1 = await prisma.productVariant.create({
    data: {
      productId: p4.id,
      sku: 'NIKE-AM270-UK8',
      title: 'Crimson Red / UK 8',
      price: 13995.0,
      discountPrice: 9995.0,
      stock: 40,
      attributes: JSON.stringify({ color: 'Crimson Red', size: 'UK 8' }),
    },
  });

  const p4v2 = await prisma.productVariant.create({
    data: {
      productId: p4.id,
      sku: 'NIKE-AM270-UK9',
      title: 'Crimson Red / UK 9',
      price: 13995.0,
      discountPrice: 9995.0,
      stock: 30,
      attributes: JSON.stringify({ color: 'Crimson Red', size: 'UK 9' }),
    },
  });

  await prisma.inventory.createMany({
    data: [
      { variantId: p4v1.id, quantity: 40 },
      { variantId: p4v2.id, quantity: 30 },
    ],
  });

  // Product 5: Philips Smart Digital Air Fryer XXL
  const p5 = await prisma.product.create({
    data: {
      title: 'Philips Smart Digital Air Fryer XXL (7.2L, 2000W) with Rapid Air Tech',
      slug: 'philips-smart-digital-air-fryer-xxl',
      description: 'Philips Airfryer XXL uses hot air to fry your favorite foods with up to 90% less fat. Features 16-in-1 cooking functions, NutriU recipe app connectivity, and quick-clean basket.',
      shortDescription: 'Fry, bake, grill, roast with 90% less oil and Rapid Air Technology.',
      brand: 'Philips',
      price: 18995.0,
      discountPrice: 12499.0,
      discountPercentage: 34.0,
      rating: 4.6,
      numReviews: 95,
      isFeatured: false,
      isTrending: true,
      tags: JSON.stringify(['kitchen', 'appliances', 'air-fryer', 'philips', 'healthy']),
      specs: JSON.stringify({
        'Capacity': '7.2 Liters (XXL Family Size)',
        'Power': '2000 Watts',
        'Functions': '16-in-1 Presets with Digital Touch Display',
        'Warranty': '2 Years Manufacturer Warranty',
      }),
      categoryId: catHome.id,
      sellerId: seller1Profile.id,
    },
  });

  await prisma.productImage.create({
    data: {
      productId: p5.id,
      url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=800&auto=format&fit=crop&q=80',
      altText: 'Philips Digital Air Fryer',
      isPrimary: true,
      order: 1,
    },
  });

  const p5v1 = await prisma.productVariant.create({
    data: {
      productId: p5.id,
      sku: 'PHILIPS-AF-XXL-BLK',
      title: 'Matte Black / 7.2L',
      price: 18995.0,
      discountPrice: 12499.0,
      stock: 50,
      attributes: JSON.stringify({ color: 'Matte Black', capacity: '7.2L' }),
    },
  });

  await prisma.inventory.create({
    data: { variantId: p5v1.id, quantity: 50 },
  });

  console.log('✅ Created Realistic Catalog Products with Variants, Images & Inventories');

  // -------------------------------------------------------------
  // 6. CREATE REVIEWS
  // -------------------------------------------------------------
  await prisma.review.create({
    data: {
      productId: p1.id,
      userId: customer1.id,
      rating: 5,
      title: 'Stunning design and unbelievable battery life!',
      comment: 'Upgraded from iPhone 12 and the 120Hz display + 5x telephoto camera is phenomenal. Titanium build feels super light and premium.',
      isVerifiedPurchase: true,
      helpfulCount: 34,
      status: ReviewStatus.APPROVED,
    },
  });

  await prisma.review.create({
    data: {
      productId: p2.id,
      userId: customer1.id,
      rating: 5,
      title: 'The best noise canceling headphones on the market.',
      comment: 'I travel constantly on flights and these completely mute the cabin noise. LDAC audio is so crisp with Spotify and Apple Music Lossless.',
      isVerifiedPurchase: true,
      helpfulCount: 52,
      status: ReviewStatus.APPROVED,
    },
  });

  await prisma.review.create({
    data: {
      productId: p4.id,
      userId: customer2.id,
      rating: 4,
      title: 'Super comfortable for daily walking and workouts',
      comment: 'Very soft cushion and looks great with jeans or track pants. Sizing is true to size.',
      isVerifiedPurchase: true,
      helpfulCount: 19,
      status: ReviewStatus.APPROVED,
    },
  });

  console.log('✅ Created Verified Reviews');

  // -------------------------------------------------------------
  // 7. CREATE PROMO COUPONS
  // -------------------------------------------------------------
  const now = new Date();
  const nextYear = new Date();
  nextYear.setFullYear(now.getFullYear() + 1);

  await prisma.coupon.createMany({
    data: [
      {
        code: 'APEXFIRST',
        description: '15% instant discount on your first order across all categories',
        discountType: DiscountType.PERCENTAGE,
        discountValue: 15.0,
        minOrderValue: 499.0,
        maxDiscount: 1000.0,
        validFrom: now,
        validUntil: nextYear,
        usageLimit: 10000,
        isActive: true,
      },
      {
        code: 'MEGA500',
        description: 'Flat ₹500 discount on cart value above ₹2,999',
        discountType: DiscountType.FIXED,
        discountValue: 500.0,
        minOrderValue: 2999.0,
        maxDiscount: 500.0,
        validFrom: now,
        validUntil: nextYear,
        usageLimit: 5000,
        isActive: true,
      },
      {
        code: 'TECH20',
        description: '20% off on flagship laptops, smartphones & audio',
        discountType: DiscountType.PERCENTAGE,
        discountValue: 20.0,
        minOrderValue: 5000.0,
        maxDiscount: 2500.0,
        validFrom: now,
        validUntil: nextYear,
        usageLimit: 2000,
        isActive: true,
      },
    ],
  });

  console.log('✅ Created Promo Coupons (APEXFIRST, MEGA500, TECH20)');

  // -------------------------------------------------------------
  // 8. CREATE SAMPLE DEMO ORDER
  // -------------------------------------------------------------
  const sampleOrder = await prisma.order.create({
    data: {
      orderNumber: 'ORD-2026-884920',
      userId: customer1.id,
      sellerId: seller1Profile.id,
      status: OrderStatus.SHIPPED,
      subtotal: 28990.0,
      discount: 1000.0,
      shippingFee: 0.0,
      tax: 1399.5,
      totalAmount: 29389.5,
      currency: 'INR',
      shippingAddressId: customerAddress1.id,
      paymentMethod: PaymentMethod.CARD,
      paymentStatus: PaymentStatus.PAID,
      couponCode: 'APEXFIRST',
      trackingNumber: 'TRK-BLUEDART-8829104',
      carrier: 'BlueDart Express',
      estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.orderItem.create({
    data: {
      orderId: sampleOrder.id,
      productId: p2.id,
      variantId: p2v1.id,
      title: 'Sony WH-1000XM5 Wireless Headphones (Midnight Black)',
      sku: 'SONY-XM5-BLK',
      price: 28990.0,
      quantity: 1,
      total: 28990.0,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format&fit=crop&q=80',
    },
  });

  await prisma.orderStatusHistory.createMany({
    data: [
      {
        orderId: sampleOrder.id,
        status: OrderStatus.PENDING,
        comment: 'Order placed by customer via card payment.',
        createdBy: 'System',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
      {
        orderId: sampleOrder.id,
        status: OrderStatus.CONFIRMED,
        comment: 'Payment verified and order confirmed.',
        createdBy: 'System',
        createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000),
      },
      {
        orderId: sampleOrder.id,
        status: OrderStatus.PACKED,
        comment: 'Item packed securely at Apex Electronics Hub warehouse.',
        createdBy: 'Seller (Apex Electronics Hub)',
        createdAt: new Date(Date.now() - 10 * 60 * 60 * 1000),
      },
      {
        orderId: sampleOrder.id,
        status: OrderStatus.SHIPPED,
        comment: 'Handed over to BlueDart courier (AWB: TRK-BLUEDART-8829104).',
        createdBy: 'BlueDart Logistics',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      },
    ],
  });

  await prisma.payment.create({
    data: {
      orderId: sampleOrder.id,
      provider: PaymentProvider.STRIPE,
      transactionId: 'pi_3PqMockPaymentIntent12345',
      paymentIntentId: 'pi_3PqMockPaymentIntent12345',
      amount: 29389.5,
      currency: 'INR',
      status: PaymentStatus.PAID,
    },
  });

  await prisma.notification.create({
    data: {
      userId: customer1.id,
      title: 'Order Dispatched 🚚',
      message: 'Your order ORD-2026-884920 has been shipped via BlueDart. Track delivery in your dashboard.',
      type: NotificationType.ORDER,
      isRead: false,
      data: JSON.stringify({ orderId: sampleOrder.id, orderNumber: sampleOrder.orderNumber }),
    },
  });

  console.log('✅ Created Demo Shipped Order with Timeline Tracking & Live Notification');
  console.log('🎉 Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
