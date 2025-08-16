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
          heading?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
          id?: string;
          lmkr?: string; // Link marker
        }
      }>;
      zoneId: "0";
      zoneType: "Z";
    }
  }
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

type HtmlTag = "article" | "p" | "span" | "strong" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
type DomObj = {
  [tag in HtmlTag]?: {
    children?: Array<DomObj>;
  } | string;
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
  const want = {
    "article": {
      children: [
        {
          "p": {
            children: [
              {
                "span": "This is a simple document."
              }
            ]
          }
        }
      ]
    }
  }
  const got = renderQuillToDomObj(singleInsert);
  assert.deepEqual(got, want);
})
test('single insert DomObj to string', () => {
  const want = html`<article><p><span>This is a simple document.</span></p></article>`;
  const singleInsertDomObj = {
    "p": {
      children: [
        {
          "span": "This is a simple document."
        }
      ]
    }
  };
  const got = domObjToString({ "article": { children: [singleInsertDomObj] } });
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
  let domObj = {
    "article": {
      "children": [
        {
          "p": {
            "children": [
              {
                "span": "Each business owner and business representative must have a valid United States Passport/Passport Card, United States Driver License, State ID, "
              },
              {
                "strong": "or"
              },
              {
                "span": " Permanent Resident Card."
              }
            ]
          }
        }
      ]
    }
  }
  const want = html`<article><p><span>Each business owner and business representative must have a valid United States Passport/Passport Card, United States Driver License, State ID, </span><strong>or</strong><span> Permanent Resident Card.</span></p></article>`;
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
  const want = html`<article><p><span>Each business owner and business representative must have a valid United States Passport/Passport Card, United States Driver License, State ID, </span><strong>or</strong><span> Permanent Resident Card.</span></p></article>`;
  const got = renderQuillToString(boldQuillJson);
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
    const want: DomObj = {
      "article": {
        "children": [
          {
            "p": {
              "children": [
                { "h1": { children: [{ span: "This is a heading 1" }] } },
              ],
            }
          },
          {
            "p": {
              "children": [
                { "span": "another line" }
              ]
            }
          }
        ]
      }
    }
    const got = renderQuillToDomObj(h1QuillJson);
    assert.deepEqual(got, want);
  })
})

const renderQuillToString = (quillJson: DeepReadonly<QuillJson>): string => {
  const domObj = renderQuillToDomObj(quillJson);
  return domObjToString(domObj);
}

function renderQuillToDomObj(quillJson: DeepReadonly<QuillJson>): DomObj {
  let domObj: DomObj = {
    article: {
      "children": [
        {
          "p": {
            "children": []
          }
        }
      ]
    }
  }
  assert(domObj.article && typeof domObj.article !== "string" && Array.isArray(domObj.article.children), "Invalid initial domObj structure");
  const ctx = {
    isInHeading: false,
  }
  const ops = quillJson.deltas["0"]!.ops;
  for (let i = 0; i < ops.length; ++i) {
    let op = ops[i]!;
    const lineParts = op.insert.split('\n');
    for (let j = 0; j < lineParts.length; ++j) {
      if (j > 0) { // New paragraph
        domObj.article!.children!.push({
          "p": {
            "children": []
          }
        })
        ctx.isInHeading = false;
      }
      if (lineParts[j] === '') {
        continue; // Skip empty parts
      }
      const part = lineParts[j]!;
      const lastParagraph = domObj.article.children[domObj.article.children.length - 1]!.p!;
      assert(lastParagraph && typeof lastParagraph !== "string" && Array.isArray(lastParagraph.children), "Invalid paragraph structure");
      const insertAt = !ctx.isInHeading ? lastParagraph : lastParagraph.children[lastParagraph.children.length - 1]!.h1!;
      assert(insertAt && typeof insertAt !== "string", "Invalid insertAt structure");
      if (op.attributes?.heading) {
        assert(part === op.insert && op.insert === "*", "Heading insert must be asterisk");
        assert(!ctx.isInHeading, "Cannot have nested headings");
        ctx.isInHeading = true;
        const headingTag = op.attributes.heading;
        insertAt.children!.push({
          [headingTag]: { children: [] }
        })
      } else if (op.attributes?.bold === "true") {
        insertAt.children!.push(
          { "strong": part }
        )
      } else {
        insertAt.children!.push(
          { "span": part }
        );
      }
    }
  }
  return domObj;
}

function domObjToString(domObj: DomObj): string {
  const convert = (obj: DomObj): string => {
    let result = '';
    for (const [tag, content] of Object.entries(obj)) {
      if (typeof content !== "string" && Array.isArray(content.children)) {
        const childrenStr = content.children.map(child => convert(child)).join('');
        result += `<${tag}>${childrenStr}</${tag}>`;
      } else if (typeof content === 'string') {
        result += `<${tag}>${content}</${tag}>`;
      } else {
        throw new Error(`Unexpected content type for tag ${tag}: ${typeof content}`);
      }
    }
    return result;
  };
  return convert(domObj);
}
