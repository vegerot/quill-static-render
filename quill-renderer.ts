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
export type DomObj = Array<{
  tag: HtmlTag;
  id?: string;
  children?: DomObj | string;
}>

export const renderQuillToString = (quillJson: DeepReadonly<QuillJson>): string => {
  const domObj = renderQuillToDomObj(quillJson);
  return domObjToString(domObj);
}

export function renderQuillToDomObj(quillJson: DeepReadonly<QuillJson>): DomObj {
  let domObj: DomObj = [
    {
      tag: "article",
      children: [
        {
          tag: "p",
          children: []
        }
      ]
    }
  ];
  const ctx = {
    isInHeading: false,
  }
  const ops = quillJson.deltas["0"]!.ops;
  for (let i = 0; i < ops.length; ++i) {
    let op = ops[i]!;
    const lineParts = op.insert.split('\n');
    for (let j = 0; j < lineParts.length; ++j) {
        assert(domObj && domObj.length > 0 && domObj[0] && Array.isArray(domObj[0].children));
      if (j > 0) { // New paragraph
        (domObj[0].children).push({
          tag: "p",
          children: []
        });
        ctx.isInHeading = false;
      }
      if (lineParts[j] === '') {
        continue; // Skip empty parts
      }
      const part = lineParts[j]!;
      const articleChildren = domObj[0].children;
      const lastParagraph = articleChildren[articleChildren.length - 1];
      assert(lastParagraph && lastParagraph.tag === "p" && Array.isArray(lastParagraph.children), "Invalid paragraph structure");
      let insertAt: any = lastParagraph;
      if (ctx.isInHeading && Array.isArray(lastParagraph.children) && lastParagraph.children.length > 0) {
        const lastHeading = lastParagraph.children[lastParagraph.children.length - 1]!;
        if (lastHeading.tag && lastHeading.tag.startsWith("h")) {
          insertAt = lastHeading;
        }
      }
      let nextElement: DomObj[number] = { tag: "span" };
      if (op.attributes?.heading) {
        assert(part === op.insert && op.insert === "*", "Heading insert must be asterisk");
        assert(!ctx.isInHeading, "Cannot have nested headings");
        ctx.isInHeading = true;
        const headingTag = op.attributes.heading;
        nextElement.tag = headingTag;
        nextElement.children = [];
        if (op.attributes.id) {
          nextElement.id = op.attributes.id;
        }
      } else if (op.attributes?.bold === "true") {
        nextElement.tag = "strong";
        nextElement.children = part;
        if (op.attributes.id) {
          nextElement.id = op.attributes.id;
        }
      } else {
        nextElement.children = part;
      }
      insertAt.children.push(nextElement)
    }
  }
  return domObj;
}

export function domObjToString(domObj: DomObj): string {
  const convert = (objs: DomObj): string => {
    let result = '';
    for (const obj of objs) {
      const { tag, children } = obj;
      if (Array.isArray(children)) {
        const childrenStr = convert(children);
        const attrs = obj.id ? ` id="${obj.id}"` : '';
        result += html`<${tag}${attrs}>${childrenStr}</${tag}>`;
      } else if (typeof children === 'string') {
        const attrs = obj.id ? ` id="${obj.id}"` : '';
        result += html`<${tag}${attrs}>${children}</${tag}>`;
      } else {
        throw new Error(`Unexpected content type for tag ${tag}: ${typeof children}`);
      }
    }
    return result;
  };
  return convert(domObj);
}
