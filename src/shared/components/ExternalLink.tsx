import { Linking, Pressable, StyleSheet } from 'react-native';
import { touchTarget } from '@/shared/theme/tokens';
import { Text } from './Text';

/** A website link, opened in the browser by the user's tap; 48dp tall (DESIGN.md §5). */
export function ExternalLink({ url }: { url: string }) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => void Linking.openURL(url)}
      style={styles.link}
    >
      <Text variant="caption" style={styles.text}>
        {url.replace('https://', '')}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { alignSelf: 'flex-start', justifyContent: 'center', minHeight: touchTarget },
  text: { textDecorationLine: 'underline' },
});
