import React, { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  productData?: {
    name: string;
    description: string;
    image: string;
    price: number;
    currency?: string;
    brand: string;
    rating?: number;
    reviewCount?: number;
    inStock: boolean;
  };
}

export function SEO({
  title = 'ApexMart — Premium Next-Gen E-Commerce',
  description = 'Shop flagship electronics, fashion, and home goods with same-day express delivery, genuine warranties, and verified checkout.',
  image = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&auto=format&fit=crop&q=80',
  url = window.location.href,
  productData,
}: SEOProps) {
  useEffect(() => {
    // Update Page Title
    document.title = title.includes('ApexMart') ? title : `${title} | ApexMart`;

    // Update Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    // Schema.org JSON-LD Structured Data for Products
    if (productData) {
      const scriptId = 'product-json-ld';
      let jsonLdScript = document.getElementById(scriptId);
      if (!jsonLdScript) {
        jsonLdScript = document.createElement('script');
        jsonLdScript.id = scriptId;
        jsonLdScript.setAttribute('type', 'application/ld+json');
        document.head.appendChild(jsonLdScript);
      }

      const schema = {
        '@context': 'https://schema.org/',
        '@type': 'Product',
        name: productData.name,
        image: productData.image,
        description: productData.description,
        brand: {
          '@type': 'Brand',
          name: productData.brand,
        },
        offers: {
          '@type': 'Offer',
          url,
          priceCurrency: productData.currency || 'INR',
          price: productData.price,
          availability: productData.inStock
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
        aggregateRating: productData.rating
          ? {
              '@type': 'AggregateRating',
              ratingValue: productData.rating,
              reviewCount: productData.reviewCount || 1,
            }
          : undefined,
      };

      jsonLdScript.textContent = JSON.stringify(schema);
    }
  }, [title, description, image, url, productData]);

  return null;
}
