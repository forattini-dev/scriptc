// Recker's sitemap analyzer stores `const urlMatches = content.matchAll(re)`
// (a RegExpStringIterator in TypeScript 5.6+) and iterates it later.
const sitemapContent = '<url><loc>https://a.test/</loc></url><url><loc>https://a.test/b</loc></url>';
const urlMatches = sitemapContent.matchAll(/<loc>([^<]+)<\/loc>/g);
const urls: string[] = [];
for (const match of urlMatches) {
  urls.push(match[1]);
}
console.log(urls.join(' '), urls.length);
const again = 'x1y22z333'.matchAll(/\d+/g);
console.log([...again].map((match) => `${match[0]}@${match.index}`).join(','));
// for-of over a stored MapIterator local (next type unknown) and next().
const scores = new Map<string, number>([['a', 1], ['b', 2]]);
const values = scores.values();
let total = 0;
for (const value of values) total += value;
const keys = scores.keys();
const first = keys.next();
console.log(total, first.value, first.done);
