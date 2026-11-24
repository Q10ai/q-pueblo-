import {readFileSync} from "node:fs";
import {summarize} from "./aggregate.mjs";
if(process.argv.length!==3)throw Error("Usage: node scripts/civic-signals/run.mjs /secure/input.json");
const input=JSON.parse(readFileSync(process.argv[2],"utf8"));
console.log(JSON.stringify(summarize(input),null,2));
