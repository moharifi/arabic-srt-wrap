#!/usr/bin/env node
import {readFileSync} from 'node:fs';
import {wrapSrt} from './index.js';

const args = process.argv.slice(2);
const usage = 'Usage: arabic-srt-wrap file.srt [width]';
try {
  if (args[0] === '--help') {
    console.log(usage);
  } else {
    if (args.length < 1 || args.length > 2 || (args.length === 2 && !/^\d+$/.test(args[1]))) {
      throw new Error(usage);
    }
    const decoder = new TextDecoder('utf-8', {fatal:true, ignoreBOM:true});
    const source = decoder.decode(readFileSync(args[0]));
    process.stdout.write(wrapSrt(source, args.length === 2 ? Number(args[1]) : 36));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
