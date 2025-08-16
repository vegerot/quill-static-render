import test from 'node:test';
import assert from 'node:assert/strict';

/** just for syntax highlighting */
const html = (str: TemplateStringsArray, ...args: string[]) => {
  return str.reduce((result, part, i) => {
    return result + part + (args[i] ?? '');
  }, '');
}

type DeepReadonly<T> = {
  readonly [K in keyof T]: T[K] extends object
  ? DeepReadonly<T[K]>
  : T[K];
};
export type QuillJson = {
  version: 2;
  deltas: {
    [key: string]: {
      ops: Array<{
        insert: string;
        attributes?: {
          bold?: "true" | "false";
        }
      }>;
      zoneId: "0";
      zoneType: "Z";
    }
  }
}

const singleInsert = {
  "version": 2,
  "deltas": {
    "0": {
      "ops": [
        {
          "insert": "This is a simple document."
        }
      ],
      "zoneId": "0",
      "zoneType": "Z"
    }
  }
} as const;

const bold = {
  "version": 2,
  "deltas": {
    "0": {
      "zoneId": "0",
      "zoneType": "Z",
      "ops": [
        {
          "insert": "Each business owner and business representative must have a valid United States Passport/Passport Card, United States Driver License, State ID, "
        },
        {
          "attributes": {
            "bold": "true"
          },
          "insert": "or"
        },
        {
          "insert": " Permanent Resident Card."
        },
      ]
    }
  }
} as const satisfies QuillJson;


const encodeDoc = (quillJson: DeepReadonly<QuillJson>) => {
  return JSON.stringify({
    "code": 0,
    "message": "success",
    "data": {
      "knowledge_detail": {
        "knowledge_id": 6837894379964161,
        "knowledge_name": "How to register as an Individual",
        "knowledge_content": JSON.stringify(quillJson, null, 2),
      }
    }

  }, null, 2);
}
const newLine = {
  "version": 2,
  "deltas": {
    "0": {
      "zoneId": "0",
      "zoneType": "Z",
      "ops": [
        {
          "insert": "Line 1\n"
        },
        {
          "insert": "Line 2"
        },
        {
          "insert": "end of line 2 \n"
        },
        {
          "insert": "Line 3\nLine 4",
          "attributes": {
            "bold": "true"
          }
        },
        {
          "insert": "\n\nLine 5"
        }
      ]
    }
  }
} as const satisfies QuillJson;
console.log(encodeDoc(newLine));

const renderQuill = (quillJson: DeepReadonly<QuillJson>): string => {
  const ops = quillJson.deltas["0"]!.ops;
  let lines: string[][] = [[]];
  for (let i = 0; i < ops.length; ++i) {
    let op = ops[i]!;
    const lineParts = op.insert.split('\n');
    for (let j = 0; j < lineParts.length; ++j) {
      if (j > 0) {
        lines.push([]); // New line
      }
      if (lineParts[j] === '') {
        continue; // Skip empty parts
      }
      const part = lineParts[j]!;
      if (op.attributes?.bold === "true") {
        lines[lines.length - 1]!.push(`<strong>${part}</strong>`);
      } else {
        lines[lines.length - 1]!.push(`<span>${part}</span>`);
      }
    }
  }
  console.log({ lines })
  return lines
    .map(line => line.join(''))
    .map(line => `<p>${line}</p>`)
    .join('');
}

test('quill-renderer', (t) => {
  t.test('single insert', () => {
    const want = html`<p><span>This is a simple document.</span></p>`
    const got = renderQuill(singleInsert)
    assert.strictEqual(got, want);
  });
  t.test('bold text', () => {
    const want = html`<p><span>Each business owner and business representative must have a valid United States Passport/Passport Card, United States Driver License, State ID, </span><strong>or</strong><span> Permanent Resident Card.</span></p>`;
    const got = renderQuill(bold);
    assert.strictEqual(got, want);
  })
  t.test('new line', () => {
    const want = html`<p><span>Line 1</span></p><p><span>Line 2</span><span>end of line 2 </span></p><p><strong>Line 3</strong></p><p><strong>Line 4</strong></p><p></p><p><span>Line 5</span></p>`;
    const got = renderQuill(newLine);
    assert.strictEqual(got, want);
  });

})
