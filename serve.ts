import express from 'express';
import { renderQuillToString } from './quill-renderer.ts';
const app = express();

app.get('/', (req, res) => {
  const newLine = {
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
            "insert": "This is a heading 1\nanother line\n"
          },
          {
            "insert": "Line 1\n"
          },
          {
            "insert": "Line 2 -> "
          },
          {
            attributes: {
              bold: "true"
            },
            "insert": "end of "
          },
          {
            "insert": "line 2 \n"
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
  } as const;
  const html = renderQuillToString(newLine);
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
})

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
})
