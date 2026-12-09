import { describe, expect, it } from 'vitest';
import { inline, md } from '../src/ui/markdown';

describe('Markdown', () => {
  it('rendert Codeblöcke mit Hervorhebung und escaped den Inhalt', () => {
    const html = md('Vorher\n\n```\ntemplate <typename T>\nT x = a < b;\n```\n\nNachher');
    expect(html).toContain('<div class="code-figur md-code">');
    expect(html).toContain('tok-kw');
    expect(html).toContain('a &lt; b;');
    expect(html).not.toContain('<typename');
    expect(html).not.toContain('```');
    expect(html.match(/class="zeile"/g)).toHaveLength(2);
    expect(html).toContain('<p>Nachher</p>');
  });

  it('lässt Aufzählungen und Absätze unverändert', () => {
    expect(md('- a\n- b')).toBe('<ul><li>a</li><li>b</li></ul>');
    expect(md('**fett** und `code`')).toBe('<p><strong>fett</strong> und <code>code</code></p>');
  });

  it('macht **`code`** fett', () => {
    expect(inline('**`std::variant`**')).toBe('<strong><code>std::variant</code></strong>');
    expect(inline('Nimm **`virtual` oder `template`** dafür')).toBe(
      'Nimm <strong><code>virtual</code> oder <code>template</code></strong> dafür');
    expect(inline('*`constexpr`* ist kursiv')).toBe('<em><code>constexpr</code></em> ist kursiv');
  });

  it('wertet Sternchen innerhalb von Code nicht als Formatierung', () => {
    expect(inline('`int* p = *q;` und `a ** b`')).toBe('<code>int* p = *q;</code> und <code>a ** b</code>');
    expect(inline('`**kein fett**`')).toBe('<code>**kein fett**</code>');
  });

  it('escaped Code und Text weiterhin', () => {
    expect(inline('`a < b` & <b>')).toBe('<code>a &lt; b</code> &amp; &lt;b&gt;');
    expect(inline('ungerade ` Backtick')).toBe('ungerade ` Backtick');
  });
});
