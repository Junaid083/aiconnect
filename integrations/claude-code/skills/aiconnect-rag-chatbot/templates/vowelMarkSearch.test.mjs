// The search index of the RAG chatbot skill keeps the vowel marks of the scripts of South and Southeast Asia.
// Removing every combining mark turned "फूल" (flower) into "फल" (fruit) and dropped "दो" (two), while an accent
// ("café") and a Hebrew or Arabic short vowel are still removed, so a visitor finds a page without typing them.

import assert from 'node:assert/strict';
import test from 'node:test';
import { buildIndex, searchIndex, tokenize } from './siteIndex.mjs';

const PAGES = [
  { url: '/fruit', title: 'फल', text: 'ताज़े फल रोज़ आते हैं।' },
  { url: '/flowers', title: 'फूल', text: 'हम गुलाब के फूल बेचते हैं।' },
  { url: '/hours', title: 'समय', text: 'दुकान सुबह नौ बजे खुलती है।' },
];

// The urls a search for `query` returns over PAGES.
function search(query) {
  return searchIndex(buildIndex(PAGES, '2026-01-01T00:00:00.000Z'), query).map((hit) => hit.url);
}

test('two Hindi words that differ by a vowel mark stay apart', () => {
  assert.deepEqual(search('फूल'), ['/flowers']);
  assert.deepEqual(search('फल'), ['/fruit']);
});

test('a word keeps its vowel marks in Hindi, Bengali, Tamil and Thai', () => {
  for (const word of ['फूल', 'मूल', 'मेल', 'दिन', 'ফুল', 'பூ', 'ดี']) {
    assert.deepEqual(tokenize(word), [word], word);
  }
});

test('a short Hindi word written with a vowel mark is kept', () => {
  assert.deepEqual(tokenize('दो'), ['दो']);
});

test('a Hindi word with a nukta finds its page however it is composed', () => {
  assert.deepEqual(search('ताज़े'), ['/fruit']);
  assert.deepEqual(search('ताज़े'.normalize('NFD')), ['/fruit']);
});

test('a word written two common ways in Hindi, Punjabi, Marathi, Bengali or Gujarati finds the other', () => {
  const pairs = [
    ['फ़ोन', 'फोन'], ['बाज़ार', 'बाजार'], ['ਫ਼ੋਨ', 'ਫੋਨ'], ['पाँच', 'पांच'], ['कहाँ', 'कहां'], ['कॉलेज', 'कालेज'],
    ['ऑफिस', 'आफिस'], ['दुःख', 'दुख'], ['बॅंक', 'बँक'], ['চাঁদ', 'চাদ'], ['કૉલેજ', 'કોલેજ'],
  ];
  for (const [one, other] of pairs) {
    assert.deepEqual(tokenize(one), tokenize(other), `${one} and ${other}`);
  }
});

test('a Korean word of one syllable is kept', () => {
  for (const word of ['책', '옷', '약']) {
    assert.equal(tokenize(word).length, 1, word);
  }
});

test('accents and Hebrew and Arabic short vowels are still removed', () => {
  assert.deepEqual(tokenize('Café Crème'), ['cafe', 'creme']);
  assert.deepEqual(tokenize('סֵפֶר'), ['ספר']);
  assert.deepEqual(tokenize('مَرْحَبًا'), ['مرحبا']);
});
