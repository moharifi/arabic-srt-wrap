import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {wrapLine, wrapSrt} from '../index.js';

const header = '1\n00:00:00,000 --> 00:00:01,250\n';
test('balances lines when the greedy break leaves a single word', () =>
  assert.deepEqual(wrapLine('aa bb cc dd',8), ['aa bb','cc dd']));
test('counts Arabic vowel marks and joined emoji with their base', () =>
  assert.deepEqual(wrapLine('رِيم 👩‍💻 نعم',5), ['رِيم 👩‍💻','نعم']));
test('prefers the fuller first line for equal costs', () =>
  assert.deepEqual(wrapLine('a b c',3), ['a b','c']));
test('preserves long words and nonbreaking spaces', () =>
  assert.deepEqual(wrapLine('hello 12\u00a0SAR',3),['hello','12\u00a0SAR']));
test('respects existing speaker lines', () => {
  const input = header + '- أهلًا\n- مرحبًا\n';
  assert.equal(wrapSrt(input),input);
});
test('preserves BOM, cue numbers, timing, CRLF and final newline', () => {
  const source = '\ufeff' + header + 'بيت ورد\n\n' + header.replace('1\n','2\n') + 'نور\n';
  const crlf = text => text.replaceAll('\n','\r\n');
  const result = wrapSrt(crlf(source),3);
  assert.equal(result,crlf(source.replace('بيت ورد','بيت\nورد')));
  assert.equal(wrapSrt(result,3),result);
});
test('rejects reversed times, malformed headers and unsupported markup', () => {
  for (const s of ['',header,header+'<i>نص</i>',header+'{\\an8}نص',header+'a\n2\n'+header+'b',
    header.replace('00,000','02,000')+'نص',header.replace('01,250','65,250')+'نص',
    header+'a\r\n']) assert.throws(()=>wrapSrt(s),SyntaxError);
});
test('enforces integer width bounds', () => {
  for (const n of [0,2.5,201,NaN]) assert.throws(()=>wrapLine('abc',n),RangeError);
});
test('CLI returns UTF-8 text or exits with no partial output', () => {
  const run = arg => spawnSync(process.execPath,['cli.js','example.srt',arg],
    {cwd:new URL('../',import.meta.url),encoding:'utf8'});
  assert.equal(run('18').status,0);
  assert.match(run('18').stdout,/الرياض/);
  assert.equal(run('0').status,2);
  assert.equal(run('0').stdout,'');
});
