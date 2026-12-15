import { Document, Page } from '@react-pdf/renderer';
import { catalogStyles as styles } from './catalogStyles';
import { CatalogModel } from './types';
import CatalogCoverPage from './CatalogCoverPage';
import CatalogTOC from './CatalogTOC';
import { CatalogHeader, CatalogFooter } from './CatalogHeaderFooter';
import { CatalogCardRow, CatalogGroupHeader } from './CatalogProductGroup';
import { paginateCatalog } from './catalogLayout';
import CatalogPromoBanner from './CatalogPromoBanner';
import CatalogPageWatermark from './CatalogWatermark';
import { registerCatalogFonts } from './catalogFonts';

registerCatalogFonts();

interface CatalogPDFProps {
  model: CatalogModel;
  imagesByProductId: Map<string, string>;
  bannerImagesById: Map<string, string>;
  categoryNameById: Map<string, string>;
  brandNameById: Map<string, string>;
  imageWatermarkLogoSrc?: string;
}

export default function CatalogPDF({
  model,
  imagesByProductId,
  bannerImagesById,
  categoryNameById,
  brandNameById,
  imageWatermarkLogoSrc,
}: CatalogPDFProps) {
  // Packed ahead of time: each Page is laid out once, never re-split.
  const pages = paginateCatalog(model, (id) => !!bannerImagesById.get(id));
  const companyName = model.cover.companyName || 'Royal Perfumes';
  const defaultWatermarkText = companyName.toUpperCase();
  const title = model.cover.title || 'Product Catalog';

  return (
    <Document title={title} author={companyName} creator={companyName}>
      <CatalogCoverPage
        cover={model.cover}
        groupBy={model.groupBy}
        totalProductCount={model.totalProductCount}
        groupCount={model.groups.length}
        watermarkLines={model.watermarkLines}
      />
      {model.groups.length > 1 && (
        <Page size="A4" style={styles.page}>
          <CatalogPageWatermark lines={model.watermarkLines} defaultText={defaultWatermarkText} />
          <CatalogHeader headerFooter={model.headerFooter} companyName={companyName} title={title} />
          <CatalogFooter headerFooter={model.headerFooter} />
          <CatalogTOC groups={model.groups} />
        </Page>
      )}
      {pages.map((items, pageIndex) => (
        <Page key={pageIndex} size="A4" style={styles.page} wrap={false}>
          <CatalogPageWatermark lines={model.watermarkLines} defaultText={defaultWatermarkText} />
          <CatalogHeader headerFooter={model.headerFooter} companyName={companyName} title={title} />
          <CatalogFooter headerFooter={model.headerFooter} />
          {items.map((item) =>
            item.kind === 'banner' ? (
              <CatalogPromoBanner
                key={`banner-${item.banner.id}`}
                banner={item.banner}
                imageSrc={bannerImagesById.get(item.banner.id)}
              />
            ) : item.kind === 'header' ? (
              <CatalogGroupHeader key={`group-${item.group.id}`} group={item.group} index={item.index} groupBy={model.groupBy} />
            ) : (
              <CatalogCardRow
                key={`row-${item.key}`}
                products={item.products}
                groupBy={model.groupBy}
                productsPerRow={model.productsPerRow}
                visibleFields={model.visibleFields}
                imagesByProductId={imagesByProductId}
                categoryNameById={categoryNameById}
                brandNameById={brandNameById}
                imageWatermark={model.imageWatermark}
                imageWatermarkLogoSrc={imageWatermarkLogoSrc}
                defaultWatermarkText={defaultWatermarkText}
              />
            )
          )}
        </Page>
      ))}
    </Document>
  );
}
