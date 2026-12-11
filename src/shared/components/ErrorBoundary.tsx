import { Component, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { getLocales } from 'expo-localization';
import { detectLocale, translate } from '@/shared/i18n';
import { space } from '@/shared/theme/tokens';
import { Text } from './Text';

type State = { failed: boolean };

/** Last line of defence: a plain message instead of a blank screen. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const locale = detectLocale(getLocales()[0]?.languageCode);
    return (
      <View style={styles.root}>
        <Text>{translate(locale, 'app.crashed')}</Text>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', padding: space[6] },
});
