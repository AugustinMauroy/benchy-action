import { styleText } from "node:util";
import { table } from "table";
import { Effect, Option } from "effect";
import type { MetricPoint, TableData } from "./body-schema.ts";

type TableRow = [
  key: string,
  change: string,
  current: string,
  diff: string,
  sparkline: string,
];

export const build = (data: readonly TableData[]) =>
  Effect.gen(function* () {
    const stringifyMetric = getStringifyMetric();
    const tableData: TableRow[] = [
      ["", bold("change"), bold("current"), bold("diff"), ""],
    ];
    for (const tableItem of data) {
      const color = Option.match(tableItem.trend, {
        onNone: () => reset,
        onSome: (trend) => (trend.good ? green : red),
      });
      tableData.push([
        color(tableItem.key),
        color(stringifyMetric(tableItem.currentValue)),
        Option.match(tableItem.storedValue, {
          onNone: () => "",
          onSome: (storedValue) => color(stringifyMetric(storedValue)),
        }),
        Option.match(tableItem.diff, {
          onNone: () => "",
          onSome: (diff) => color(stringifyMetric(diff)),
        }),
        color(tableItem.sparkline),
      ]);
    }

    return table(tableData);
  });

const bold = (text: string) => styleText("bold", text);

const green = (text: string) => styleText("green", text);

const red = (text: string) => styleText("red", text);

const reset = (text: string) => styleText([], text);

const dim = (text: string) => styleText("dim", text);

const getStringifyMetric = () => (point: MetricPoint) => {
  const units = Option.match(point.units, {
    onNone: () => "",
    onSome: (units) => dim(units),
  });
  const upToThree = Math.round(point.value * 1000) / 1000;
  return `${upToThree}${units}`;
};
