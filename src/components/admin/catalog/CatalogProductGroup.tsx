import { View, Text } from '@react-pdf/renderer';
import type { Product } from '@/types';
import { catalogStyles as styles } from './catalogStyles';
import {
  CatalogImageWatermarkConfig,
  CatalogModelGroup,
  CatalogVisibleFields,
  CatalogGroupBy,
  CatalogProductsPerRow,
  groupAnchorId,
} from './types';
import CatalogProductCard from './CatalogProductCard';

// Building blocks of a product page. Pages are packed ahead of time by
// paginateCatalog(), so each block has a fixed height and never splits.

export function CatalogGroupHeader({
  group,
  index,
  groupBy,
}: {
  group: CatalogModelGroup;
  index: number;
  groupBy: CatalogGroupBy;
}) {
  return (
    <View id={groupAnchorId(group.id)} style={styles.groupHeader}>
      <View style={{ flexShrink: 1, paddingRight: 12 }}>
        <Text style={styles.groupEyebrow}>
          {String(index + 1).padStart(2, '0')} · {groupBy === 'brand' ? 'Brand' : 'Collection'}
        </Text>
        <Text style={[styles.groupHeading, { maxLines: 1, textOverflow: 'ellipsis' }]}>{group.name}</Text>
      </View>
      <Text style={styles.groupCount}>
        {group.products.length} {group.products.length === 1 ? 'item' : 'items'}
      </Text>
    </View>
  );
}

export interface CatalogCardRowProps {
  products: Product[];
  groupBy: CatalogGroupBy;
  productsPerRow: CatalogProductsPerRow;
  visibleFields: CatalogVisibleFields;
  imagesByProductId: Map<string, string>;
  categoryNameById: Map<string, string>;
  brandNameById: Map<string, string>;
  imageWatermark: CatalogImageWatermarkConfig;
  imageWatermarkLogoSrc?: string;
  defaultWatermarkText: string;
}

export function CatalogCardRow({
  products,
  groupBy,
  productsPerRow,
  visibleFields,
  imagesByProductId,
  categoryNameById,
  brandNameById,
  imageWatermark,
  imageWatermarkLogoSrc,
  defaultWatermarkText,
}: CatalogCardRowProps) {
  return (
    <View style={styles.row}>
      {products.map((product) => {
        // Show the *other* dimension as a tag — brand when grouped by
        // category, category when grouped by brand.
        const label =
          groupBy === 'category'
            ? (product.brand_id && brandNameById.get(product.brand_id)) || undefined
            : (product.category_id && categoryNameById.get(product.category_id)) || undefined;
        return (
          <CatalogProductCard
            key={product.id}
            product={product}
            imageSrc={imagesByProductId.get(product.id) || ''}
            groupLabel={label}
            perRow={productsPerRow}
            visibleFields={visibleFields}
            imageWatermark={imageWatermark}
            imageWatermarkLogoSrc={imageWatermarkLogoSrc}
            defaultWatermarkText={defaultWatermarkText}
          />
        );
      })}
    </View>
  );
}
