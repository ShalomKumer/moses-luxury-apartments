// Every photo that says which side its frames keep (`keep:`) is checked in the browser by `watermark-frames.spec.ts`, which
// knows where each mark sits (C3): a new marked photo cannot slip past it.
import { describe, expect, it } from 'vitest';
import { listFiles, projectPath, readText } from './helpers/source-files';

describe('the photos with a watermark near an edge', () => {
  it('each has its mark written down in the browser test', () => {
    const spec = readText(listFiles('tests/e2e', ['.ts']).find((file) => file.endsWith('watermark-frames.spec.ts'))!);
    const checked = [...spec.matchAll(/photo: '([a-z0-9/-]+)'/g)].map((match) => match[1]).sort();
    const marked = listFiles('src/content/cabins', ['.md'])
      .flatMap((file) => {
        const slug = projectPath(file).split('/').pop()!.replace('.md', '');
        const entries = readText(file)
          .replace(/\r/g, '')
          .split(/(?=^ {2}- src: )/m);
        return entries
          .filter((entry) => /^ {4}keep: /m.test(entry))
          .map((entry) => `${slug}/${/\/([a-z0-9-]+?)-\d+\.webp/.exec(entry)![1]}`);
      })
      .sort();
    expect(marked.length).toBeGreaterThan(0);
    expect(checked).toEqual(marked);
  });
});
