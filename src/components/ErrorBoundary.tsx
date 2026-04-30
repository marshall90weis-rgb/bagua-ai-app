import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const GOLD = '#C9A84C';
const BG = '#0A0A0F';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.root}>
          <Text style={styles.symbol}>☯</Text>
          <Text style={styles.title}>Something shifted</Text>
          <Text style={styles.body}>
            The oracle encountered an unexpected pattern. This happens when
            change is near.
          </Text>
          <TouchableOpacity style={styles.button} onPress={this.handleReset}>
            <Text style={styles.buttonText}>Begin Again</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: BG,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  symbol: {
    fontSize: 64,
    color: GOLD,
    marginBottom: 20,
    opacity: 0.4,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: GOLD,
    letterSpacing: 2,
    marginBottom: 12,
  },
  body: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
  button: {
    backgroundColor: 'rgba(201,168,76,0.15)',
    borderWidth: 1,
    borderColor: GOLD,
    paddingVertical: 12,
    paddingHorizontal: 36,
    borderRadius: 8,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '600',
    color: GOLD,
    letterSpacing: 2,
  },
});
