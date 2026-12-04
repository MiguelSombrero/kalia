import { BeerDetailsScreen } from "@/features/catalog";
import { BeerCellarAction } from "@/features/cellar";

// The one route that composes two features: the catalog owns the page and the cellar owns what is held and the add, so neither imports the other.
const BeerRoute = () => <BeerDetailsScreen cellarAction={(beer) => <BeerCellarAction beer={beer} />} />;

export default BeerRoute;
