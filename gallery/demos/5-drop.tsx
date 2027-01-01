import { Actions, type Attachment, Attachments, Button, DropZone, FileButton, TextArea } from "@wk-j/helium";
import { useState } from "react";

export const about = { group: "forms", title: "DropZone, FileButton and Attachments", note: "Files are dropped on it, or pasted in its field. The button is for who can do neither. With page, all of the window takes them." };

const sizeOf = (bytes: number) => (bytes < 1000 ? `${bytes} bytes` : `${Math.round(bytes / 1000)} kB`);

export default function Demo() {
  const [files, setFiles] = useState<Attachment[]>([
    { key: "receipt", name: "receipt.svg", src: new URL("../files/receipt.svg", import.meta.url).href, note: "860 bytes" },
    { key: "trace", name: "trace.zip", note: "Reading…", busy: true },
  ]);
  const add = (added: File[]) => setFiles([...files, ...added.map((file, i) => ({ key: `${files.length + i} ${file.name}`, name: file.name, note: sizeOf(file.size) }))]);
  return (
    <DropZone label="Drop to add files" onFiles={add}>
      <div className="demo-stack">
        <TextArea aria-label="Message" placeholder="What is it about?" />
        <Attachments of={files} onRemove={(key) => setFiles(files.filter((file) => file.key !== key))} />
        <Actions>
          <Button kind="main">Send</Button>
          <FileButton onFiles={add}>Add files</FileButton>
        </Actions>
      </div>
    </DropZone>
  );
}
