import test from 'node:test';
import assert from 'node:assert/strict';
import { domObjToString, renderQuillToDomObj, renderQuillToString, type DeepReadonly, type DomObj, type QuillJson } from './quill-renderer.ts';

/** just for syntax highlighting */
const html = (str: TemplateStringsArray, ...args: string[]) => {
  return str.reduce((result, part, i) => {
    return result + part + (args[i] ?? '');
  }, '');
}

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

test('single insert to domobj', () => {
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
  const want = [{
    tag: "article",
    children: [
      {
        tag: "p",
        children: [
          {
            tag: "span",
            children: "This is a simple document."
          }
        ]
      }
    ]
  }] as const satisfies DomObj;
  const got = renderQuillToDomObj(singleInsert);
  assert.deepEqual(got, want);
})
test('single insert DomObj to string', () => {
  const want = html`<article><p><span>This is a simple document.</span></p></article>`;
  const singleInsertDomObj: DomObj = [
    {
      tag: "p",
      children: [
        {
          tag: "span",
          children: "This is a simple document."
        }
      ]
    }
  ];
  const got = domObjToString([
    {
      tag: "article",
      children: singleInsertDomObj
    }
  ]);
  assert.strictEqual(got, want);
})

test('single insert', () => {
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
  const want = html`<article><p><span>This is a simple document.</span></p></article>`
  const got = renderQuillToString(singleInsert)
  assert.strictEqual(got, want);
});
test('bold text domobj to string', () => {
  let domObj: DomObj = [
    {
      tag: "article",
      children: [
        {
          tag: "p",
          children: [
            {
              tag: "span",
              children: "Each business owner and business representative must have a valid United States Passport/Passport Card, United States Driver License, State ID, "
            },
            {
              tag: "strong",
              id: "strong-1",
              children: "or",
            },
            {
              tag: "span",
              children: " Permanent Resident Card."
            }
          ]
        }
      ]
    }
  ];
  const want = html`<article><p><span>Each business owner and business representative must have a valid United States Passport/Passport Card, United States Driver License, State ID, </span><strong id="strong-1">or</strong><span> Permanent Resident Card.</span></p></article>`;
  const got = domObjToString(domObj);
  assert.strictEqual(got, want);
})

test('bold text', () => {
  let boldQuillJson = {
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
              "bold": "true",
              "id": "strong-1",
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
  const want = html`<article><p><span>Each business owner and business representative must have a valid United States Passport/Passport Card, United States Driver License, State ID, </span><strong id="strong-1">or</strong><span> Permanent Resident Card.</span></p></article>`;
  const got = renderQuillToString(boldQuillJson);
  assert.strictEqual(got, want);
})

test('new line', () => {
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

  const want = html`<article><p><span>Line 1</span></p><p><span>Line 2</span><span>end of line 2 </span></p><p><strong>Line 3</strong></p><p><strong>Line 4</strong></p><p></p><p><span>Line 5</span></p></article>`;
  const got = renderQuillToString(newLine);
  assert.strictEqual(got, want);
})

test('heading', (t) => {
  t.test("h1", () => {
    const h1QuillJson = {
      "version": 2,
      "deltas": {
        "0": {
          "zoneId": "0",
          "zoneType": "Z",
          "ops": [
            {
              "attributes": {
                "heading": "h1",
                "id": "heading-1",
                "lmkr": "1",
              },
              "insert": "*",
            },
            {
              "insert": "This is a heading 1\nanother line"
            }
          ]
        }
      }
    } as const satisfies QuillJson;
    const want: DomObj = [
      {
        tag: "article",
        children: [
          {
            tag: "p",
            children: [
              {
                tag: "h1",
                id: "heading-1",
                children: [
                  {
                    tag: "span",
                    children: "This is a heading 1",
                  }
                ]
              }
            ]
          },
          {
            tag: "p",
            children: [
              {
                tag: "span",
                children: "another line"
              }
            ]
          }
        ]
      }
    ];
    const got = renderQuillToDomObj(h1QuillJson);
    assert.deepEqual(got, want);
  })
})
