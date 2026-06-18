import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const CONTENT_ROOT = path.join(process.cwd(), 'content');

// ─── GET: read one post file ──────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const cat  = searchParams.get('cat');
  const file = searchParams.get('file');

  if (!cat || !file) return NextResponse.json({ error: 'Missing params' }, { status: 400 });

  const filePath = path.join(CONTENT_ROOT, cat, file);
  if (!fs.existsSync(filePath)) return NextResponse.json({ error: 'File not found' }, { status: 404 });

  const content = fs.readFileSync(filePath, 'utf8');
  return NextResponse.json({ content });
}

// ─── POST: save (create or overwrite) a post file + update index.ts ──────────
export async function POST(req: NextRequest) {
  try {
    const { category, slug, tsContent } = await req.json();

    if (!category || !slug || !tsContent) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const catDir   = path.join(CONTENT_ROOT, category);
    const fileName = `${slug}.ts`;
    const filePath = path.join(catDir, fileName);

    if (!fs.existsSync(catDir)) fs.mkdirSync(catDir, { recursive: true });

    // Write the post file
    fs.writeFileSync(filePath, tsContent, 'utf8');

    // Update category index.ts
    updateIndex(catDir, category);

    return NextResponse.json({ ok: true, file: fileName });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// ─── DELETE: remove a post file + update index.ts ────────────────────────────
export async function DELETE(req: NextRequest) {
  try {
    const { category, slug } = await req.json();
    const filePath = path.join(CONTENT_ROOT, category, `${slug}.ts`);

    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

    updateIndex(path.join(CONTENT_ROOT, category), category);

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

// ─── Helper: regenerate index.ts from all .ts files in directory ──────────────
function updateIndex(catDir: string, category: string) {
  const files = fs.readdirSync(catDir)
    .filter(f => f.endsWith('.ts') && f !== 'index.ts' && !f.includes('TEMPLATE'))
    .sort();

  const imports   = files.map(f => {
    const name = f.replace('.ts', '').replace(/-/g, '_');
    return `import ${name} from './${f.replace('.ts', '')}';`;
  }).join('\n');

  const arrayItems = files.map(f => `  ${f.replace('.ts', '').replace(/-/g, '_')},`).join('\n');

  const indexContent = `/**
 * content/${category}/index.ts — Auto-generated. Do not edit manually.
 * Use the editor at /editor to add, edit, or delete posts.
 */
import type { Post } from '@/lib/types';

${imports}

const posts: Post[] = [
${arrayItems}
];

export default posts;
`;

  fs.writeFileSync(path.join(catDir, 'index.ts'), indexContent, 'utf8');
}
