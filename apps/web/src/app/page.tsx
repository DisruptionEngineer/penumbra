import { Globe } from "../components/Globe";
import { loadGlobeData } from "../lib/globe-data";
import results from "../../data/results.json";

export default function Page() {
  return <Globe data={loadGlobeData()} results={results} />;
}
