import { Route } from "wouter";
import { Layout } from "./components/Layout";
import { OrderBookPage } from "./pages/OrderBookPage";
import { ArchitecturePage } from "./pages/ArchitecturePage";
import { ConfigPage } from "./pages/ConfigPage";

function App() {
  return (
    <Layout>
      <Route path="/" component={OrderBookPage} />
      <Route path="/architecture" component={ArchitecturePage} />
      <Route path="/config" component={ConfigPage} />
    </Layout>
  );
}

export default App;
