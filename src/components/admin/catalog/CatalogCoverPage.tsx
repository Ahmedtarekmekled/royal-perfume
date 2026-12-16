import { Page, View, Text, Image } from '@react-pdf/renderer';
import { catalogStyles as styles } from './catalogStyles';
import { CatalogCoverConfig, CatalogGroupBy, CatalogWatermarkLine } from './types';
import CatalogPageWatermark from './CatalogWatermark';

interface CatalogCoverPageProps {
  cover: CatalogCoverConfig;
  groupBy: CatalogGroupBy;
  totalProductCount: number;
  groupCount: number;
  watermarkLines: CatalogWatermarkLine[];
}

export default function CatalogCoverPage({ cover, groupBy, totalProductCount, groupCount, watermarkLines }: CatalogCoverPageProps) {
  const generatedDate = new Date().toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
  const contactLine = [cover.phone, cover.email, cover.website].filter(Boolean).join('   ·   ');
  const eyebrow = cover.seasonName || `Collection ${new Date().getFullYear()}`;
  const groupLabel = groupBy === 'brand' ? (groupCount === 1 ? 'Brand' : 'Brands') : groupCount === 1 ? 'Category' : 'Categories';
  const hasPhoto = !!cover.coverImageUrl;

  return (
    // wrap={false}: the cover is always exactly one page. If a long
    // description ever overflowed, react-pdf used to spill it onto a second,
    // nearly empty page right after the cover.
    <Page size="A4" style={styles.coverPage} wrap={false}>
      <CatalogPageWatermark lines={watermarkLines} defaultText={cover.companyName || 'ROYAL PERFUMES'} />
      {/* The double frame only suits the text-only cover: under a full-bleed
          photo just its two side lines showed, as stray vertical rules. */}
      {!hasPhoto ? (
        <>
          <View style={styles.coverFrame} />
          <View style={styles.coverFrameInner} />
        </>
      ) : null}

      {/* Full-bleed photo across the top, as on the original cover. */}
      {hasPhoto ? (
        // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image is not an HTML img, no alt prop exists
        <Image src={cover.coverImageUrl} style={styles.coverImage} />
      ) : null}

      {/* With the photo taking the top third, the text block is tightened so
          everything (incl. subtitle + a 2-line description) clears the band. */}
      <View style={[styles.coverBody, hasPhoto ? { paddingTop: 22 } : {}]}>
        {cover.logoUrl ? (
          // eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image is not an HTML img, no alt prop exists
          <Image src={cover.logoUrl} style={[styles.coverLogo, hasPhoto ? { width: 70, height: 70 } : {}]} />
        ) : null}

        <Text style={[styles.coverEyebrow, hasPhoto ? { marginTop: 12 } : {}]}>{eyebrow}</Text>
        <Text style={[styles.coverTitle, hasPhoto ? { marginTop: 6, fontSize: 32 } : {}]}>{cover.title || 'Product Catalog'}</Text>
        <View style={[styles.coverRule, hasPhoto ? { marginTop: 11, marginBottom: 10 } : {}]} />
        {cover.subtitle ? <Text style={styles.coverSubtitle}>{cover.subtitle}</Text> : null}
        {cover.description ? (
          <Text
            style={[
              styles.coverDescription,
              hasPhoto ? { marginTop: 8, fontSize: 10 } : {},
              { maxLines: hasPhoto ? 2 : 6, textOverflow: 'ellipsis' },
            ]}
          >
            {cover.description}
          </Text>
        ) : null}

        <View style={[styles.coverStats, hasPhoto ? { marginTop: 16, marginBottom: 14 } : {}]}>
          <View style={styles.coverStat}>
            <Text style={styles.coverStatValue}>{totalProductCount.toLocaleString('en-US')}</Text>
            <Text style={styles.coverStatLabel}>{totalProductCount === 1 ? 'Fragrance' : 'Fragrances'}</Text>
          </View>
          <View style={styles.coverStatDivider} />
          <View style={styles.coverStat}>
            <Text style={styles.coverStatValue}>{groupCount}</Text>
            <Text style={styles.coverStatLabel}>{groupLabel}</Text>
          </View>
        </View>
      </View>

      <View style={styles.coverBand}>
        <Text style={styles.coverBandCompany}>{cover.companyName || 'Royal Perfumes'}</Text>
        {cover.address ? <Text style={styles.coverBandLine}>{cover.address}</Text> : null}
        {contactLine ? <Text style={styles.coverBandLine}>{contactLine}</Text> : null}
        {cover.social ? <Text style={styles.coverBandLine}>{cover.social}</Text> : null}
        <Text style={styles.coverBandDate}>{generatedDate}</Text>
      </View>
    </Page>
  );
}
