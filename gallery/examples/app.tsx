import {
  ArrowLink,
  Block,
  Brand,
  Button,
  Card,
  Cards,
  Cast,
  Checks,
  Clock,
  Command,
  Face,
  Faces,
  Facts,
  HandOver,
  Highlight,
  Hit,
  Icon,
  IconButton,
  Lead,
  LineChart,
  ListAndPage,
  LiveStatus,
  LookMenu,
  PageHead,
  Pill,
  Printed,
  ResultGroup,
  Row,
  RowGroup,
  Said,
  SearchBox,
  SearchField,
  Segments,
  Shell,
  Sidebar,
  SummaryCard,
  Tab,
  Tabs,
  View,
  Views,
  hueOf,
} from "@wk-j/helium";
import { useState } from "react";
import { checks, day, done, now, passed, projects, runs } from "./data.ts";

const brief = (what: string) => `Close what is left: ${what}. Fix the cause, run the checks again, and record what came of them.`;

/** A small app in the style: projects, one of them, and a run of it. */
export function ExampleApp({ address }: { address: string }) {
  const [path, search] = address.split("?");
  const [, , page = "", place, view] = path!.split("/");
  const [live, setLive] = useState(true);
  const [query, setQuery] = useState("");
  const common = {
    brand: <Brand to="#/example" name="ledger" icon={<Icon name="pass" size={20} />} />,
    status: (
      <LiveStatus state={live ? "live" : "paused"} onClick={() => setLive(!live)} title={live ? "Press to stop this page" : "Press to go on"}>
        {live ? "Live" : "Paused"}
      </LiveStatus>
    ),
    search: (
      <SearchBox value={query} onChange={setQuery}>
        <Found query={query} />
      </SearchBox>
    ),
    tools: <LookMenu />,
  };
  const names = [...checks, ...passed].map((c) => c.key);
  return (
    <Cast names={names}>
      {page === "" ? (
        <Shell {...common}>
          <Projects />
        </Shell>
      ) : page === "run" ? (
        <Shell
          {...common}
          title="Totals with several discounts, and how they are shown on the receipt"
          long
          up={
            <ArrowLink to="#/example/issues" back>
              Shop
            </ArrowLink>
          }
          sidebar={<Runs current="77" />}
          views={
            <Views label="Views of the run">
              <View to="#/example/run" current note={9}>
                Checks
              </View>
              <View to="#/example/run" note={24}>
                Activity
              </View>
              <View to="#/example/releases" note="too old" tone="quiet">
                Release
              </View>
              <View to="#/example/run" not="It was the first run of this build">
                Changes
              </View>
            </Views>
          }
          actions={
            <>
              <Button>Compare</Button>
              <Button icon="plus">Add check</Button>
            </>
          }
        >
          <Run chosen={new URLSearchParams(search).get("check") ?? undefined} />
        </Shell>
      ) : page === "tabs" ? (
        // The same for people who go from one project to another all day: these are in the bar, and there is no list at the side.
        <Shell
          {...common}
          tabs={
            <Tabs label="Projects" of={[{ to: "#/example/tabs", name: "All projects", current: !place }, ...[...projects, ...done].map(({ name }, i) => ({ to: `#/example/tabs/${name}`, name, hue: hueOf(i + 1), current: name === place }))]}>
              <IconButton icon="plus" label="New project" size={16} />
            </Tabs>
          }
          title={place && place !== "help" ? place : undefined}
          tools={
            <>
              <Tab to="#/example/tabs/help" name="Help" current={place === "help"} />
              <LookMenu />
            </>
          }
          views={
            place &&
            place !== "help" && (
              <Views label={`Views of ${place}`}>
                <View to={`#/example/tabs/${place}`} current={!view}>
                  Issues
                </View>
                <View to={`#/example/tabs/${place}/releases`} current={view === "releases"} note="blocked" tone="blocked">
                  Releases
                </View>
                <View to={`#/example/tabs/${place}/trends`} current={view === "trends"}>
                  Trends
                </View>
              </Views>
            )
          }
          actions={place && place !== "help" && <Button>People</Button>}
        >
          {place === "help" ? <PageHead title="Help" /> : !place ? <Projects /> : view === "releases" ? <Releases /> : view === "trends" ? <Trends /> : <Issues />}
        </Shell>
      ) : (
        <Shell
          {...common}
          title="All runs"
          sidebar={<Runs current="all" />}
          sidebarBelow
          views={
            <Views label="Views of the project">
              <View to="#/example/issues" current={page === "issues"}>
                Issues
              </View>
              <View to="#/example/releases" current={page === "releases"} note="blocked" tone="blocked">
                Releases
              </View>
              <View to="#/example/trends" current={page === "trends"}>
                Trends
              </View>
            </Views>
          }
        >
          {page === "releases" ? <Releases /> : page === "trends" ? <Trends /> : <Issues />}
        </Shell>
      )}
    </Cast>
  );
}

function Found({ query }: { query: string }) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const has = (text: string) => words.every((word) => text.toLowerCase().includes(word));
  const foundChecks = [...checks.map((c) => ({ ...c, side: c.state })), ...passed.map((c) => ({ ...c, tone: "pass" as const, side: "passed" }))].filter((c) => has(`${c.name} ${c.key}`));
  const foundRuns = runs.filter((run) => has(`${run.name} ${run.sub}`));
  if (!foundChecks.length && !foundRuns.length) return <p>Nothing has “{query.trim()}” in it.</p>;
  return (
    <>
      {foundRuns.length > 0 && (
        <ResultGroup title="Runs" count={foundRuns.length}>
          {foundRuns.map((run) => (
            <Hit key={run.key} to="#/example/run" name={<Highlight text={run.name} query={query} />} sub={<Highlight text={run.sub} query={query} />} side={run.state ?? "passed"} tone={run.tone ?? "pass"} />
          ))}
        </ResultGroup>
      )}
      {foundChecks.length > 0 && (
        <ResultGroup title="Checks" count={foundChecks.length}>
          {foundChecks.map((c) => (
            <Hit key={c.key} to={`#/example/run?check=${c.key}`} face={<Face name={c.key} tone={c.tone} />} name={<Highlight text={c.name} query={query} />} sub={<Highlight text={c.key} query={query} />} side={c.side} tone={c.tone} />
          ))}
        </ResultGroup>
      )}
    </>
  );
}

const Projects = () => (
  <>
    <PageHead title="Projects">
      <Button icon="plus">New project</Button>
      <ArrowLink to="#/">About Helium</ArrowLink>
    </PageHead>
    <Lead title="Something waits in 4 of 7 projects" as="h2" />
    <div style={{ margin: "14px 0 26px" }}>
      <Cards label="Projects where something waits">
        {projects.map(({ name, left, ...rest }) => (
          <SummaryCard key={name} to="#/example/issues" name={name} {...rest} faces={<Faces of={left} most={rest.note ? 3 : 4} size={30} />} />
        ))}
      </Cards>
    </div>
    <Cards small label="Projects whose latest run passed">
      {done.map(({ name, latest, sub }) => (
        <SummaryCard key={name} to="#/example/issues" name={name} state={<Icon name="pass" size={16} />} tone="pass" latest={latest} sub={sub} />
      ))}
    </Cards>
  </>
);

const Runs = ({ current }: { current: string }) => (
  <Sidebar label="Runs" title="Shop" to="#/example/issues">
    <Row to="#/example/issues" current={current === "all"} name="All runs" sub="16 runs" side="5 left" tone="fail">
      <Faces of={runs.flatMap((run) => run.left)} most={3} />
    </Row>
    {runs.map((run) => (
      <Row key={run.key} to="#/example/run" current={current === run.key} title={run.name} name={run.name} sub={run.sub} side={run.state} tone={run.tone}>
        {run.left.length > 0 && <Faces of={run.left} most={3} />}
      </Row>
    ))}
  </Sidebar>
);

const Issues = () => (
  <>
    <Lead title="3 of 5 issues still have something left" as="h2">
      5 checks: <Said tone="fail">3 failed</Said> <Said tone="blocked">2 blocked</Said>
    </Lead>
    <Clock
      label="Issues"
      dense
      now={now}
      rows={runs.map((run, i) => {
        const tone = run.tone ?? "pass";
        const tries = [[15, 13], [12], [9, 8, 6], [5, 4], [3]][i]!.toReversed();
        return {
          key: run.key,
          name: `#${run.key}`,
          note: run.name,
          to: "#/example/run",
          face: false,
          tone,
          spans: run.left.length ? [{ from: day(tries[0]!), to: now, tone }] : tries.length > 1 ? [{ from: day(tries[0]!), to: day(tries.at(-1)!), tone }] : [],
          beads: tries.map((d, n) => ({ at: day(d), tone: n === tries.length - 1 ? tone : ("fail" as const), label: 9 - n, title: `Run on ${d} Jan: ${9 - n} checks`, to: "#/example/run" })),
          beside: <Faces of={run.left} most={3} size={28} />,
          state: run.state ?? "nothing left",
          stateNote: run.left.length ? (tries.at(-1) === 15 ? "today" : `${15 - tries.at(-1)!} days`) : undefined,
          open: run.left.length > 0,
        };
      })}
      foot={
        <>
          <Facts>A number is a run, and how many checks it had.</Facts>
          <HandOver text={brief("issues #77, #75 and #71 of Shop")} note="5 left, with proof" />
        </>
      }
    />
  </>
);

const Releases = () => (
  <>
    <Lead title="Build 60f871d6 cannot be released" as="h2">
      Its gate asks for two proofs on production. One is missing, and one is too old.
    </Lead>
    <Clock
      label="What the gate asks for"
      now={now}
      marks={[{ at: day(10, 16), label: "new build 60f871d6" }]}
      rows={[
        {
          key: "live-smoke",
          name: "live-smoke",
          note: "4 cases",
          tone: "blocked",
          spans: [
            { from: day(5), to: day(8), tone: "pass", label: "b7379b5c" },
            { from: day(10, 16), to: now, tone: "blocked", open: true, label: "never proven for this build" },
          ],
          beads: [{ at: day(5), tone: "pass", title: "Passed on 5 Jan" }],
          state: "missing",
          stateNote: "4 of 4 cases",
          open: true,
        },
        {
          key: "security-scan",
          name: "security-scan",
          note: "3 cases",
          tone: "quiet",
          spans: [
            { from: day(5), to: day(8), tone: "pass", label: "b7379b5c" },
            { from: day(10, 16), to: day(13, 16), tone: "pass", label: "good for 72 h, until 13 Jan" },
            { from: day(13, 16), to: now, tone: "quiet", open: true },
          ],
          beads: [
            { at: day(5), tone: "pass", title: "Passed on 5 Jan" },
            { at: day(10, 16), tone: "pass", title: "Passed on 10 Jan" },
          ],
          state: "2 days too old",
          stateNote: "3 of 3 cases",
          open: true,
        },
      ]}
      foot={
        <>
          <ArrowLink to="#/example/releases">All builds</ArrowLink>
          <HandOver text={brief("two proofs for build 60f871d6")} note="2 commands to run again" />
        </>
      }
    >
      <div className="proofs">
        {[
          { key: "live-smoke", title: "The deployed shop takes an order", asks: "every case must pass", cases: ["health.ok", "cart.add", "order.paid", "mail.sent"], tone: "blocked" as const },
          { key: "security-scan", title: "No known vulnerability in what is shipped", asks: "0 critical, 0 high", cases: ["packages", "image", "secrets"], tone: "quiet" as const },
        ].map(({ key, title, asks, cases, tone }) => (
          <Card key={key}>
            <h2>{title}</h2>
            <Facts>
              <span>{asks}</span>
              <span>at most 72 h old</span>
            </Facts>
            <ul>
              {cases.map((name) => (
                <li key={name}>
                  <Said tone={tone}>
                    <Icon name={tone} />
                  </Said>
                  <code>{name}</code>
                </li>
              ))}
            </ul>
            <Command language="sh">{`ledger release run ${key} --build 60f871d6`}</Command>
          </Card>
        ))}
      </div>
    </Clock>
  </>
);

const Trends = () => (
  <>
    <Lead title="The last 3 runs all left something open" as="h2">
      <span>
        Latest <strong>60%,</strong> the lowest since 3 Jan
      </span>
      <span>
        Average of 9 runs <strong>82.4%</strong>
      </span>
    </Lead>
    <div className="trends">
      <LineChart
        label="How much of each run passed"
        points={[50, 100, 75, 91.7, 100, 100, 81.8, 83.3, 60].map((value, i) => ({
          key: String(i),
          value,
          tone: value === 100 ? "pass" : i === 0 ? "soft" : value > 90 ? "blocked" : "fail",
          label: `#${[45, 49, 51, 60, 61, 65, 71, 75, 77][i]}`,
          note: `${[1, 2, 2, 3, 3, 5, 9, 12, 15][i]} Jan`,
          to: "#/example/run",
          below: value < 100 && i > 5 && <Faces of={runs[8 - i]!.left} most={3} />,
        }))}
      />
    </div>
  </>
);

function Run({ chosen }: { chosen?: string }) {
  const [shown, setShown] = useState<"all" | "left" | "passed">("all");
  const [filter, setFilter] = useState("");
  const open = chosen ?? checks[0]!.key;
  const check = checks.find((c) => c.key === open);
  const held = passed.find((c) => c.key === open);
  const fits = ({ name, key }: { name: string; key: string }) => `${name} ${key}`.toLowerCase().includes(filter.toLowerCase());
  const [left, others] = [shown === "passed" ? [] : checks.filter(fits), shown === "left" ? [] : passed.filter(fits)];
  return (
    <ListAndPage
      label="Checks"
      picked={chosen !== undefined}
      back={
        <ArrowLink to="#/example/run" back>
          All checks
        </ArrowLink>
      }
      tools={
        <>
          <Segments
            label="Show"
            value={shown}
            onChange={setShown}
            choices={[
              { value: "all", label: "All" },
              { value: "left", label: "Left", count: checks.length },
              { value: "passed", label: "Passed", count: passed.length },
            ]}
          />
          <SearchField label="Filter checks" value={filter} onChange={setFilter} />
        </>
      }
      list={
        <>
          {left.length > 0 && (
            <RowGroup title="Stops the gate">
              {left.map(({ key, name, state, tone }) => (
                <Row key={key} to={`#/example/run?check=${key}`} current={key === open} face={<Face name={key} tone={tone} />} name={name} sub={key} side={state} tone={tone} />
              ))}
            </RowGroup>
          )}
          {others.length > 0 && (
            <RowGroup title="Passed" note="128 tests, 0 failed, 0 skipped">
              {others.map(({ key, name, time }) => (
                <Row key={key} to={`#/example/run?check=${key}`} current={key === open} face={<Face name={key} size={22} />} name={name} side={time} />
              ))}
            </RowGroup>
          )}
          {left.length + others.length === 0 && <li className="example-none">No check has “{filter}” in it.</li>}
        </>
      }
      foot={<HandOver text={brief("3 checks of run #77")} note="3 left, with proof" />}
    >
      <header>
        <h2>{check?.name ?? held?.name ?? "There is no such check"}</h2>
        <Facts>
          <Pill tone={check?.tone ?? "pass"}>{check?.state ?? "passed"}</Pill>
          <code>{open}</code>
          <span>blocker, stops the gate</span>
        </Facts>
      </header>
      {check ? <p>{check.about}</p> : <p>It took {held?.time}.</p>}
      {check && check.facts.length > 0 && (
        <Block>
          <Checks checks={check.facts} />
          <Printed title="Printed">{check.printed}</Printed>
        </Block>
      )}
      <Command title="Command" language="sh">{`npm test -- ${open}`}</Command>
      <Facts>
        <span>62 ms</span>
        <span>15 Jan 09:12</span>
        <code>ai-agent</code>
        <code>02dda646</code>
      </Facts>
    </ListAndPage>
  );
}
