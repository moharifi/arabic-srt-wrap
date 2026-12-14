# Arabic SRT Wrap

قسّم أسطر الترجمة الطويلة عند حدود الكلمات، مع مراعاة التشكيل العربي والرموز المركّبة. تبقى أرقام المقاطع وتوقيتها وفواصل المتحدثين كما هي. تعرض الأداة الناتج في الطرفية دون تعديل الملف الأصلي.

Balance plain UTF-8 SubRip captions by grapheme count. Uses dynamic programming to minimize the number of lines, then balance their lengths. Built with Node.js 20+ and Intl.Segmenter. No dependencies.

## Quick start · تجربة

```sh
git clone https://github.com/moharifi/arabic-srt-wrap.git
cd arabic-srt-wrap
node --test
node cli.js example.srt 18
```

The optional width defaults to 36 graphemes (range 1–200). Output goes to stdout. Errors go to stderr with exit code 2. Use a separate output path when redirecting, since a shell can truncate the input if both paths are identical.

```js
import {wrapLine, wrapSrt} from './index.js';
wrapLine('بيت ورد', 3); // ['بيت', 'ورد']
const output = wrapSrt('1\n00:00:00,000 --> 00:00:01,500\nبيت ورد', 3);
```

## Scope

- Existing lines are independent. Wrapping only adds line breaks. Runs of ordinary spaces or tabs on overlong lines are normalized to one space. An unbreakable word can exceed the target.
- Preserves UTF-8 BOM, LF or CRLF, original cue numbering, blank separators and timestamp lines. Expects numbered plain-text SRT with comma milliseconds and increasing start and end within each cue.
- Mixed line endings, cue positioning, HTML tags and ASS-style overrides are unsupported. Graphemes approximate length, not screen pixels. Check the result in the target player. The tool does not retime cues or limit them to two lines.

للحفظ استخدم ملفًا جديدًا بترميز UTF-8. راجع عدد الأسطر في مشغّل الفيديو، فقد يطول المقطع عن سطرين. لا تدعم الأداة الوسوم أو تنسيق الألوان.

Contributions in Arabic or English are welcome. Include a short, synthetic SRT example and the expected line breaks. [MIT](LICENSE).
