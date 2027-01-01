import { ArrowLink, Notice, Problem } from "@wk-j/helium";

export const about = { group: "surfaces", title: "Notice and Problem", note: "In the place of a page that has nothing to show yet. A problem is what the page itself could not do, and is read out." };

export default function Demo() {
  return (
    <>
      <Notice title="No runs yet">
        <p>A run appears here when the first check of this project is recorded.</p>
        <ArrowLink to="#/surfaces">Install the command</ArrowLink>
      </Notice>
      <Problem>Could not save: the server does not answer.</Problem>
    </>
  );
}
