import { Actions, ArrowLink, CopyButton, IconButton } from "@wk-j/helium";

export const about = { group: "actions", title: "Links and icons", note: "A link that stands alone has an arrow. A button with only an icon has a label for those who cannot see it." };

export default function Demo() {
  return (
    <>
      <Actions>
        <ArrowLink to="#/actions" back>
          All runs
        </ArrowLink>
        <span className="demo-gap" />
        <ArrowLink to="#/actions">Open the check</ArrowLink>
      </Actions>
      <Actions>
        <IconButton icon="pause" label="Pause" size={16} />
        <IconButton icon="more" label="More" size={16} />
        <CopyButton text="60f871d6" label="Copy the build" />
        <CopyButton text="npm install">Copy</CopyButton>
      </Actions>
    </>
  );
}
