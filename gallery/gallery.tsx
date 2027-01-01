import { ArrowLink, Brand, Cards, Command, CopyButton, Face, hueOf, Lead, LookMenu, modes, Notice, Pill, Row, Shell, Sidebar, SummaryCard, Swatch, themes, type Tone } from "@wk-j/helium";
import type { ComponentType, ReactNode } from "react";

interface Demo {
  about: { group: string; title: string; note: string; wide?: boolean };
  default: ComponentType;
}
const modules = import.meta.glob<Demo>("./demos/*.tsx", { eager: true });
const sources = import.meta.glob<string>("./demos/*.tsx", { eager: true, query: "?raw", import: "default" });
const demos = Object.entries(modules).map(([file, demo]) => ({ ...demo.about, Shown: demo.default, code: sources[file]!.replace(/export const about = .*\n\n?/, "").trim() }));

const groups = [
  { key: "start", name: "Start", sub: "what it is, and how to use it", lead: "An app that looks like argon and attest, from ready parts" },
  { key: "colours", name: "Colours and themes", sub: "surfaces, outcomes, hues", lead: "Three surfaces, and one colour for each outcome" },
  { key: "actions", name: "Actions", sub: "buttons, links, icons", lead: "One main thing to do, and small things beside it" },
  { key: "words", name: "Words and numbers", sub: "what a page says first", lead: "A page says what it found, and each thing once" },
  { key: "surfaces", name: "Surfaces", sub: "cards, wells, notices", lead: "No boxes: what belongs together lies on the same surface" },
  { key: "forms", name: "Forms", sub: "fields, sliders, files", lead: "A field is a hollow in the surface it is on" },
  { key: "overlays", name: "Over the page", sub: "menus, dialogs, panels", lead: "What opens over a page, and closes by itself" },
  { key: "lists", name: "Lists", sub: "rows, and what they open", lead: "A row and what it opened are one shape" },
  { key: "creatures", name: "Creatures", sub: "who is who, and how they are", lead: "Found without reading, and then said in words" },
  { key: "lines", name: "Lines", sub: "steps, changes, threads", lead: "Every line and its length says something" },
  { key: "time", name: "Time", sub: "clock, chart, track", lead: "Since when, until when, and what is open now" },
  { key: "evidence", name: "Evidence", sub: "checks, diffs, metrics", lead: "What failed in full, what passed as a count" },
];

export function Gallery({ page }: { page: string }) {
  const group = groups.find((g) => g.key === page);
  return (
    <Shell
      brand={<Brand to="#/" name="helium" icon={<img src={new URL("./icon.svg", import.meta.url).href} alt="" width="20" height="20" />} />}
      title={group?.name ?? "Not found"}
      up={
        page !== "start" && (
          <ArrowLink to="#/" back>
            All components
          </ArrowLink>
        )
      }
      tools={<LookMenu />}
      sidebarBelow={page === "start"}
      sidebar={
        <Sidebar label="Components" title="Components">
          {groups.map(({ key, name, sub }) => (
            <Row key={key} to={key === "start" ? "#/" : `#/${key}`} current={key === page} name={name} sub={sub} />
          ))}
          <Row to="#/example" name="Example app" sub="all of it together" />
        </Sidebar>
      }
    >
      {!group ? (
        <Notice title="There is no such page">
          <ArrowLink to="#/" back>
            All components
          </ArrowLink>
        </Notice>
      ) : (
        <>
          <Lead title={group.lead} as="h2" />
          {page === "start" && <Start />}
          {page === "colours" && <Colours />}
          <div className="demos">
            {demos
              .filter((demo) => demo.group === page)
              .map(({ title, note, wide, Shown, code }) => (
                <section key={title} className="demo" data-wide={wide || undefined}>
                  <header>
                    <h3>{title}</h3>
                    <p>{note}</p>
                  </header>
                  <div>
                    <div className="demo-shown">
                      <Shown />
                    </div>
                    <details className="he-part demo-code">
                      <summary>Code</summary>
                      <div className="he-well he-command">
                        <pre>{code}</pre>
                        <CopyButton text={code} label="Copy the code" />
                      </div>
                    </details>
                  </div>
                </section>
              ))}
          </div>
        </>
      )}
    </Shell>
  );
}

const Say = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="demo">
    <header>
      <h3>{title}</h3>
    </header>
    <div className="demo-shown">{children}</div>
  </section>
);

const Start = () => (
  <div className="demos">
    <Say title="Put it around an app">
      <Command title="main.tsx">{`import { Helium } from "@wk-j/helium";
import "@wk-j/helium/fonts.css";
import "@wk-j/helium/styles.css";

createRoot(document.getElementById("root")!).render(
  <Helium>
    <App />
  </Helium>,
);`}</Command>
      <Command title="index.html, so that the chosen theme is there before the page is painted">{`<script src="/look.js" data-key="my-app"></script>`}</Command>
    </Say>
    <Say title="What makes the style">
      <ul className="rules">
        <li>
          <strong>Three surfaces, no boxes.</strong> The desk, a sheet, and what was opened on it. Each is lighter than the one below, so nothing needs a border.
        </li>
        <li>
          <strong>A chosen row runs into what it opened.</strong> Both have one colour and one outline, so they are read as one.
        </li>
        <li>
          <strong>A colour is an outcome.</strong> Nothing is coloured to be pretty, and a word or an icon always says the same. Six hues that look like no outcome tell things apart, such as projects.
        </li>
        <li>
          <strong>Lines mean something.</strong> How long one is says how long it took; where it is dotted, nothing held.
        </li>
        <li>
          <strong>One large button.</strong> It is the main thing to do on the page, and what is open leads to it.
        </li>
        <li>
          <strong>A page says each thing once.</strong> It begins with what it found, and lists only tell what is out of the ordinary.
        </li>
      </ul>
    </Say>
    <Say title="See it together">
      <Cards small label="Examples">
        <SummaryCard to="#/example" name="Projects" latest="Cards, and who is left" />
        <SummaryCard to="#/example/issues" name="Issues" latest="A dense clock with beads" />
        <SummaryCard to="#/example/releases" name="Releases" latest="A clock with cards" />
        <SummaryCard to="#/example/run" name="A run" latest="A list and its page" />
        <SummaryCard to="#/example/tabs/Shop" name="Tabs" latest="Projects in the bar at the top" />
      </Cards>
    </Say>
  </div>
);

const outcomes: [Tone, string, string][] = [
  ["pass", "Passed", "It held."],
  ["fail", "Failed", "It did not."],
  ["blocked", "Blocked", "It could not be tried."],
  ["quiet", "Too old", "It gave no answer, or one that no longer counts."],
  ["running", "Running", "It is under way. Also what is chosen, and where one can go."],
  ["soft", "Pending", "It has no outcome yet."],
];

const Colours = () => (
  <div className="demos">
    <Say title="Surfaces">
      <div className="levels">
        desk
        <div>
          sheet
          <div>
            opened
            <div>well</div>
          </div>
        </div>
      </div>
    </Say>
    <Say title="Outcomes">
      <ul className="outcomes">
        {outcomes.map(([tone, word, says]) => (
          <li key={tone} data-tone={tone}>
            <Pill tone={tone}>{word}</Pill>
            <i />
            <code>{tone}</code>
            <span>{says}</span>
          </li>
        ))}
      </ul>
    </Say>
    <Say title="Hues">
      <p>These only tell things apart, such as projects. They stand before a name, or in a chart.</p>
      <div className="hues">
        {["Shop", "Mail", "Stock", "Search", "Reports", "Coupons"].map((name, i) => (
          <span key={name}>
            <Swatch hue={hueOf(i + 1)} /> {name} <code>{i + 1}</code>
          </span>
        ))}
      </div>
    </Say>
    <section className="demo" data-wide>
      <header>
        <h3>Themes</h3>
        <p>Choose one with the button at the top right. A theme changes colours and nothing else, and what passed or failed keeps its own.</p>
      </header>
      <div className="themes">
        {themes.flatMap((theme) =>
          modes.slice(1).map((mode) => (
            <div key={theme + mode} className="theme" data-theme={theme} data-mode={mode}>
              <span>
                {theme}, {mode}
              </span>
              <div>
                <Face name={theme} tone="fail" size={30} ringed />
                <strong>2 failed</strong>
                <div>
                  <code>exit 1</code>
                  <a href="#/colours">a link</a>
                </div>
              </div>
            </div>
          )),
        )}
      </div>
    </section>
  </div>
);
