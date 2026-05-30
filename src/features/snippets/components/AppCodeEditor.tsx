import CodeEditor, {
  CodeEditorSyntaxStyles,
} from '@rivascva/react-native-code-editor';
import { Platform, StyleSheet, View } from 'react-native';

type SupportedLanguage =
  | 'typescript'
  | 'javascript'
  | 'dart'
  | 'python'
  | 'java'
  | 'kotlin'
  | 'sql'
  | 'json'
  | 'css'
  | 'xml'
  | 'c'
  | 'cpp'
  | 'swift'
  | 'go'
  | 'rust';

export const LANGUAGE_MAP: Record<string, SupportedLanguage> = {
  TypeScript: 'typescript',
  JavaScript: 'javascript',
  React: 'javascript',
  'React Native': 'javascript',
  Flutter: 'dart',
  Dart: 'dart',
  Python: 'python',
  Java: 'java',
  Kotlin: 'kotlin',
  SQL: 'sql',
  HTML: 'xml',
  CSS: 'css',
  JSON: 'json',
  C: 'c',
  'C++': 'cpp',
  Swift: 'swift',
  Go: 'go',
  Rust: 'rust',
};

interface AppCodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: string;
  readOnly?: boolean;
  minHeight?: number;
  placeholder?: string;
}

export default function AppCodeEditor({
  value,
  onChange,
  language = 'typescript',
  readOnly = false,
  minHeight = 250,
  placeholder,
}: AppCodeEditorProps) {
  const editorLanguage = LANGUAGE_MAP[language] ?? 'typescript';
  return (
    <View
      style={[
        styles.container,
        {
          minHeight,
        },
      ]}
    >
      <CodeEditor
        language={editorLanguage}
        syntaxStyle={CodeEditorSyntaxStyles.atomOneDark}
        showLineNumbers
        readOnly={readOnly}
        onChange={onChange}
        initialValue={value}
        style={{
          height: minHeight,
          fontSize: 14,
          fontFamily:
            Platform.OS === 'ios'
              ? 'Menlo-Regular'
              : 'monospace',
          inputColor: '#FFFFFF00',
          inputLineHeight: 20,
          highlighterLineHeight: 20,
          padding: 8,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
});