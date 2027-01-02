import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const sql = await readFile(new URL('../supabase/migrations/20270102103704_spike_posts_feed_foundation.sql', import.meta.url), 'utf8');

test('Feed posts migration defines the exact queried public.posts relation and required columns', () => {
  assert.match(sql, /create table if not exists public\.posts/i);
  for (const column of ['id uuid primary key', 'author_id uuid not null', 'body text', 'visibility text not null', 'comments_enabled boolean not null', 'status text not null', 'created_at timestamptz not null']) {
    assert.ok(sql.toLowerCase().includes(column), `missing ${column}`);
  }
});

test('Feed posts migration enforces owner-only writes and row-level security', () => {
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /with check \(author_id = \(select auth\.uid\(\)\)\)/i);
  assert.match(sql, /using \(author_id = \(select auth\.uid\(\)\)\)\s+with check/i);
  assert.match(sql, /for delete[\s\S]*using \(author_id = \(select auth\.uid\(\)\)\)/i);
});

test('Feed posts migration constrains visibility and adds chronological Feed indexes', () => {
  assert.match(sql, /visibility in \('public','followers','private'\)/i);
  assert.match(sql, /posts_public_feed_created_idx/i);
  assert.match(sql, /posts_author_created_idx/i);
});
