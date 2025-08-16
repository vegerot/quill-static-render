import assert from "node:assert";

/** just for syntax highlighting */
const html = (str: TemplateStringsArray, ...args: string[]) => {
  return str.reduce((result, part, i) => {
    return result + part + (args[i] ?? '');
  }, '');
}
export type DeepReadonly<T> = {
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

type HtmlTag = "article" | "p" | "span" | "strong" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
export type DomObj = {
  [tag in HtmlTag]?: {
    children?: Array<DomObj>;
  } | string;
}




export const renderQuillToString = (quillJson: DeepReadonly<QuillJson>): string => {
  const domObj = renderQuillToDomObj(quillJson);
  return domObjToString(domObj);
}

export function renderQuillToDomObj(quillJson: DeepReadonly<QuillJson>): DomObj {
  let domObj: DomObj = {
    article: {
      children: [
        {
          "p": {
            children: []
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
            children: []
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

export function domObjToString(domObj: DomObj): string {
  const convert = (obj: DomObj): string => {
    let result = '';
    for (const [tag, content] of Object.entries(obj)) {
      if (typeof content !== "string" && Array.isArray(content.children)) {
        const childrenStr = content.children.map(child => convert(child)).join('');
        result += html`<${tag}>${childrenStr}</${tag}>`;
      } else if (typeof content === 'string') {
        result += html`<${tag}>${content}</${tag}>`;
      } else {
        throw new Error(`Unexpected content type for tag ${tag}: ${typeof content}`);
      }
    }
    return result;
  };
  return convert(domObj);
}
