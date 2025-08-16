import test from 'node:test';
import assert from 'node:assert/strict';

/** just for syntax highlighting */
const html = (str: TemplateStringsArray) => str.join('');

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
console.log(encodeDoc(singleInsert));

const renderQuill = (quillJson: DeepReadonly<QuillJson>): string => {
  return `<span>${quillJson.deltas['0']!.ops[0]!.insert.replace('\n', '')}</span>`;
}

test('quill-renderer', (t) => {
  t.test('should render simple document', () => {
    const want = html`<span>This is a simple document.</span>`
    const got = renderQuill(singleInsert)
    assert.strictEqual(got, want);
  });

})
