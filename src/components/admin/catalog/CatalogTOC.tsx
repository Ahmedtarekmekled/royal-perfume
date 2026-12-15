import { View, Text, Link } from '@react-pdf/renderer';
import { catalogStyles as styles } from './catalogStyles';
import { CatalogModelGroup, groupAnchorId } from './types';

interface CatalogTOCProps {
  groups: CatalogModelGroup[];
}

// Rendered at the top of the first product page rather than on a page of
// its own: a short list (a few categories) used to leave a near-empty page
// right after the cover; a long one (grouped by brand) simply flows on.
// Real internal PDF links to each group's heading — not page-numbered, since
// react-pdf can't know a link target's future page during a single pass.
export default function CatalogTOC({ groups }: CatalogTOCProps) {
  return (
    <View style={{ marginBottom: 26 }}>
      <View wrap={false}>
        <Text style={styles.tocEyebrow}>Inside this catalog</Text>
        <Text style={styles.tocTitle}>Contents</Text>
        <View style={styles.tocRule} />
      </View>

      {groups.map((group, i) => (
        <Link key={group.id} src={`#${groupAnchorId(group.id)}`} style={styles.tocRow} wrap={false}>
          <Text style={styles.tocIndex}>{String(i + 1).padStart(2, '0')}</Text>
          <Text style={styles.tocName}>{group.name}</Text>
          <Text style={styles.tocCount}>
            {group.products.length} {group.products.length === 1 ? 'item' : 'items'}
          </Text>
        </Link>
      ))}
    </View>
  );
}
