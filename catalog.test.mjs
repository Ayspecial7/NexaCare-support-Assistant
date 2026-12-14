 import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SUPPORT_ARTICLES,
  SUPPORT_CATEGORIES,
  SUPPORT_TOOLS,
  SEARCH_SUPPORT,
  searchSupport
} from './catalog.mjs';

test('the support knowledge base contains eight articles', () => {
  assert.equal(SUPPORT_ARTICLES.length, 8);
});

test('the support search tool is registered correctly', () => {
  assert.equal(SUPPORT_TOOLS.length, 1);
  assert.equal(SUPPORT_TOOLS[0].name, SEARCH_SUPPORT);
  assert.equal(SEARCH_SUPPORT, 'search_support_knowledge');
});

test('a query about account login finds account assistance', () => {
  const result = searchSupport({ query: 'I cannot login to my account' });

  assert.ok('articles' in result);
  assert.ok(result.articles.some((article) => article.id === 'account'));
});

test('a payment query finds billing information', () => {
  const result = searchSupport({ query: 'payment transaction charge' });

  assert.ok(result.articles.some((article) => article.id === 'billing'));
});

test('a refund query finds refund information', () => {
  const result = searchSupport({ query: 'refund money back' });

  assert.ok(result.articles.some((article) => article.id === 'refunds'));
});

test('a category filters the search results', () => {
  const result = searchSupport({
    query: 'account password',
    category: 'account'
  });

  assert.ok(result.articles.length > 0);
  assert.ok(result.articles.every((article) => article.category === 'account'));
});

test('an empty query returns a clear error', () => {
  assert.deepEqual(searchSupport({ query: '   ' }), {
    error: 'Please provide a question or search term.'
  });
});

test('a missing query returns a clear error', () => {
  assert.deepEqual(searchSupport({}), {
    error: 'Please provide a question or search term.'
  });
});

test('an unsupported category returns an error', () => {
  assert.deepEqual(searchSupport({
    query: 'payment',
    category: 'unknown'
  }), {
    error: 'The requested support category is not available.'
  });
});

test('the supported categories are correctly defined', () => {
  assert.deepEqual(SUPPORT_CATEGORIES, [
    'account',
    'billing',
    'general',
    'subscriptions'
  ]);
});