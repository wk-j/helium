import { Beads, Press, Thread, Threads, toRail } from "@wk-j/helium";

export const about = { group: "lines", title: "Threads", note: "For a page with lines of its own. Lines go over what they cross, and all that is open ends in the one large button." };

export default function Demo() {
  return (
    <div className="demo-threads">
      <Threads>
        <Thread d="M12 96V24" tone="running" />
        <Thread d={toRail(100, 24, 279, 200)} tone="fail" />
        <Thread d="M12 24H100" tone="running" />
        <Thread d={toRail(170, 64, 265, 200)} tone="blocked" halo />
        <Thread d="M12 96H170V64" tone="running" dotted />
        <Beads x={130} y={24} count={4} tone="fail" />
      </Threads>
      <Press icon="copy" label="Hand to the agent" />
    </div>
  );
}
