import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { theme } from '../theme';
import { ShortQ } from '../types';
import { Button } from './Button';

interface ShortAnswerItemProps {
  item: ShortQ;
  testID?: string;
}

export function ShortAnswerItem({ item, testID }: ShortAnswerItemProps) {
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [matches, setMatches] = useState<string[]>([]);

  const handleCheck = () => {
    if (!item.expectedKeywords || item.expectedKeywords.length === 0) {
      setChecked(true);
      return;
    }

    const answerLower = answer.toLowerCase();
    const foundMatches = item.expectedKeywords.filter(keyword =>
      answerLower.includes(keyword.toLowerCase())
    );

    setMatches(foundMatches);
    setChecked(true);
  };

  const highlightKeywords = (text: string) => {
    if (!checked || !item.expectedKeywords || matches.length === 0) {
      return text;
    }

    let highlightedText = text;
    matches.forEach(keyword => {
      const regex = new RegExp(`(${keyword})`, 'gi');
      highlightedText = highlightedText.replace(regex, `**$1**`);
    });

    return highlightedText;
  };

  const renderHighlightedText = (text: string) => {
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return (
          <Text key={index} style={styles.highlightedText}>
            {part}
          </Text>
        );
      }
      return part;
    });
  };

  const getResultMessage = () => {
    if (!checked || !item.expectedKeywords) return null;

    if (matches.length === 0) {
      return "No expected keywords found. Try including key terms.";
    }

    if (matches.length === item.expectedKeywords.length) {
      return "Great! All expected keywords found.";
    }

    return `Good! Found ${matches.length} of ${item.expectedKeywords.length} expected keywords.`;
  };

  return (
    <View style={styles.container} testID={testID}>
      <Text style={styles.prompt}>{item.prompt}</Text>
      
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={answer}
          onChangeText={setAnswer}
          placeholder="Type your answer here..."
          placeholderTextColor={theme.colors.muted}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          accessibilityLabel={`Answer input for: ${item.prompt}`}
        />
        
        <Button
          title="Check"
          onPress={handleCheck}
          variant="secondary"
          disabled={!answer.trim()}
          style={styles.checkButton}
        />
      </View>

      {checked && (
        <View style={styles.result}>
          {item.expectedKeywords && (
            <View style={styles.answerDisplay}>
              <Text style={styles.answerLabel}>Your answer:</Text>
              <Text style={styles.answerText}>
                {renderHighlightedText(highlightKeywords(answer))}
              </Text>
            </View>
          )}
          
          {getResultMessage() && (
            <View style={styles.feedback}>
              <Text
                style={[
                  styles.feedbackText,
                  matches.length === item.expectedKeywords?.length
                    ? styles.successText
                    : matches.length > 0
                    ? styles.partialText
                    : styles.warningText,
                ]}
              >
                {getResultMessage()}
              </Text>
            </View>
          )}

          {item.expectedKeywords && item.expectedKeywords.length > 0 && (
            <View style={styles.keywordsSection}>
              <Text style={styles.keywordsLabel}>Expected keywords:</Text>
              <View style={styles.keywords}>
                {item.expectedKeywords.map((keyword, index) => (
                  <View
                    key={index}
                    style={[
                      styles.keyword,
                      matches.includes(keyword) && styles.matchedKeyword,
                    ]}
                  >
                    <Text
                      style={[
                        styles.keywordText,
                        matches.includes(keyword) && styles.matchedKeywordText,
                      ]}
                    >
                      {keyword}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.bg,
    borderRadius: theme.radii.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: theme.spacing.md,
  },
  prompt: {
    fontSize: theme.textSizes.md,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
    lineHeight: 22,
  },
  inputContainer: {
    gap: theme.spacing.sm,
  },
  textInput: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radii.md,
    padding: theme.spacing.md,
    fontSize: theme.textSizes.md,
    color: theme.colors.text,
    minHeight: 100,
    backgroundColor: theme.colors.light,
  },
  checkButton: {
    alignSelf: 'flex-start',
  },
  result: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  answerDisplay: {
    backgroundColor: theme.colors.light,
    borderRadius: theme.radii.md,
    padding: theme.spacing.md,
  },
  answerLabel: {
    fontSize: theme.textSizes.sm,
    fontWeight: '600',
    color: theme.colors.muted,
    marginBottom: theme.spacing.xs,
  },
  answerText: {
    fontSize: theme.textSizes.md,
    color: theme.colors.text,
    lineHeight: 20,
  },
  highlightedText: {
    backgroundColor: theme.colors.accent,
    color: theme.colors.bg,
    fontWeight: '600',
    paddingHorizontal: 2,
    borderRadius: 2,
  },
  feedback: {
    padding: theme.spacing.sm,
    borderRadius: theme.radii.md,
    backgroundColor: theme.colors.light,
  },
  feedbackText: {
    fontSize: theme.textSizes.sm,
    fontWeight: '500',
    textAlign: 'center',
  },
  successText: {
    color: theme.colors.success,
  },
  partialText: {
    color: theme.colors.accent,
  },
  warningText: {
    color: theme.colors.muted,
  },
  keywordsSection: {
    marginTop: theme.spacing.sm,
  },
  keywordsLabel: {
    fontSize: theme.textSizes.sm,
    fontWeight: '600',
    color: theme.colors.muted,
    marginBottom: theme.spacing.xs,
  },
  keywords: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
  },
  keyword: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    backgroundColor: theme.colors.border,
    borderRadius: theme.radii.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  matchedKeyword: {
    backgroundColor: theme.colors.success,
    borderColor: theme.colors.success,
  },
  keywordText: {
    fontSize: theme.textSizes.xs,
    color: theme.colors.muted,
    fontWeight: '500',
  },
  matchedKeywordText: {
    color: theme.colors.bg,
  },
});
