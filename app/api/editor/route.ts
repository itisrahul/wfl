import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const CONTENT_ROOT = path.join(process.cwd(), 'content');
const CATS = ['health', 'finance', 'nutrition', 'lifestyle'];

export async function GET() {
  try {
    const posts: Record<string, { slug: string; title: string; file: string }[]> = {};

    for (const cat of CATS) {
      const dir = path.join(CONTENT_ROOT, cat);
      if (!fs.existsSync(dir)) { posts[cat] = []; continue; }

      const files = fs.readdirSync(dir)
        .filter(f => f.endsWith('.ts') && f !== 'index.ts' && !f.includes('TEMPLATE'));

      posts[cat] = files.map(file => {
        const content = fs.readFileSync(path.join(dir, file), 'utf8');
        const titleMatch = content.match(/title:\s*['"`]([^'"`]+)['"`]/);
        const slugMatch  = content.match(/slug:\s*['"`]([^'"`]+)['"`]/);
        return {
          slug:  slugMatch?.[1]  ?? file.replace('.ts', ''),
          title: titleMatch?.[1] ?? file.replace('.ts', ''),
          file,
        };
      });
    }

    return NextResponse.json({ posts });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
