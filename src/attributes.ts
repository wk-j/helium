/**
 * What every component that draws an element also takes: an id, and data-* for tests or for styles of the app. They go to its
 * outermost element; of a Row, a SummaryCard and a Menu to what one presses. What a component sets itself, such as data-tone, wins.
 */
export interface Attributes {
  id?: string;
  [data: `data-${string}`]: string | number | boolean | undefined;
}
