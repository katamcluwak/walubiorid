import test from 'node:test';
import assert from 'node:assert/strict';
import { formatArticleParagraphs, autoOrganizeParagraphs } from '../src/utils/formatArticleContent.js';

test('formatArticleParagraphs splits double-newline plain text into separate paragraphs', () => {
  const input = 'Paragraf pertama tentang kegiatan WALUBI.\n\nParagraf kedua mengenai bakti sosial.\n\nParagraf ketiga penutup.';
  const result = formatArticleParagraphs(input);
  assert.equal(
    result,
    '<p>Paragraf pertama tentang kegiatan WALUBI.</p><p>Paragraf kedua mengenai bakti sosial.</p><p>Paragraf ketiga penutup.</p>'
  );
});

test('formatArticleParagraphs splits single-newline plain text lines into distinct paragraphs', () => {
  const input = 'Baris paragraf pertama.\nBaris paragraf kedua.\nBaris paragraf ketiga.';
  const result = formatArticleParagraphs(input);
  assert.equal(
    result,
    '<p>Baris paragraf pertama.</p><p>Baris paragraf kedua.</p><p>Baris paragraf ketiga.</p>'
  );
});

test('formatArticleParagraphs splits mixed single and double newlines into distinct paragraphs', () => {
  const input = 'Paragraf satu.\nParagraf dua.\n\nParagraf tiga.';
  const result = formatArticleParagraphs(input);
  assert.equal(result, '<p>Paragraf satu.</p><p>Paragraf dua.</p><p>Paragraf tiga.</p>');
});

test('formatArticleParagraphs splits literal newlines inside existing <p> tags into separate <p> elements', () => {
  const input = '<p>Paragraf satu.\nParagraf dua.\n\nParagraf tiga.</p>';
  const result = formatArticleParagraphs(input);
  assert.equal(result, '<p>Paragraf satu.</p><p>Paragraf dua.</p><p>Paragraf tiga.</p>');
});

test('formatArticleParagraphs escapes plain text angle brackets without mangling text', () => {
  const input = 'Jumlah peserta > 500 & < 1000 umat.';
  const result = formatArticleParagraphs(input);
  assert.equal(result, '<p>Jumlah peserta &gt; 500 &amp; &lt; 1000 umat.</p>');
});

test('formatArticleParagraphs splits double <br> inside existing HTML <p> into separate <p> tags', () => {
  const input = '<p>Paragraf satu.<br><br>Paragraf dua.<br /><br />Paragraf tiga.</p>';
  const result = formatArticleParagraphs(input);
  assert.equal(result, '<p>Paragraf satu.</p><p>Paragraf dua.</p><p>Paragraf tiga.</p>');
});

test('formatArticleParagraphs falls back to excerpt when content is empty', () => {
  const result = formatArticleParagraphs('', 'Ringkasan berita WALUBI.');
  assert.equal(result, '<p>Ringkasan berita WALUBI.</p>');
});

test('autoOrganizeParagraphs splits dense unbroken wall-of-text into multiple balanced paragraphs without breaking domains or abbreviations', () => {
  const longWall =
    'DPP WALUBI yang dipimpin Dr. (H.C.) Dra. S. Hartati Murdaya kembali menyalurkan bantuan kemanusiaan di wilayah Jawa Tengah bersama para relawan medis. Kegiatan ini disambut antusias oleh masyarakat setempat dari berbagai kalangan lintas agama dan budaya. Baca terjemahan lengkap di SuttaCentral.net. Atau pelajari rujukan lainnya di DhammaTalks.org atau SC-Voice.net setiap hari. Melalui kerja sama seluruh majelis dan DPD WALUBI, pelayanan umat dapat terus berjalan konsisten dan memberikan manfaat nyata bagi bangsa Indonesia. Semangat gotong royong ini menjadi landasan utama seluruh program sosial keumatan.';
  const result = autoOrganizeParagraphs(`<p>${longWall}</p>`);
  const matches = result.match(/<p>/g) || [];
  assert.ok(matches.length >= 2, `Expected at least 2 paragraphs, got ${matches.length}`);
  assert.ok(result.includes('Dr. (H.C.) Dra. S. Hartati Murdaya'));
  assert.ok(result.includes('SuttaCentral.net.'));
  assert.ok(result.includes('DhammaTalks.org'));
});
