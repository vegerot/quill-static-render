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
console.log(encodeDoc(bold));

const renderQuill = (quillJson: DeepReadonly<QuillJson>): string => {
  const ops = quillJson.deltas["0"]!.ops;
  let lines: string[] = [];
  for (let i = 0; i < ops.length; ++i) {
    let op = ops[i]!;
    if (op.attributes?.bold === "true") {
      lines.push(html`<strong>${op.insert}</strong>`);
    } else {
      lines.push(html`<span>${op.insert}</span>`)
    }
  }
  return lines.join('');
}

test('quill-renderer', (t) => {
  t.test('single insert', () => {
    const want = html`<span>This is a simple document.</span>`
    const got = renderQuill(singleInsert)
    assert.strictEqual(got, want);
  });
  t.test('bold text', () => {
    const want = html`<span>Each business owner and business representative must have a valid United States Passport/Passport Card, United States Driver License, State ID, </span><strong>or</strong><span> Permanent Resident Card.</span>`;
    const got = renderQuill(bold);
    assert.strictEqual(got, want);
  })

})
