import { AppProvider } from './context/AppContext';
import Layout from './components/common/Layout';
import HomePage from './pages/HomePage';
import MapPage from './pages/MapPage';
import ListingPage from './pages/ListingPage';
import { useAppContext } from './context/AppContext';

const AppContent = () => {
  const { currentView } = useAppContext();

  const renderCurrentView = () => {
    switch(currentView) {
      case 'home':
        return <HomePage />;
      case 'map':
        return <MapPage />;
      case 'list':
        return <ListingPage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <Layout>
      {renderCurrentView()}
    </Layout>
  );
};

const App = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>

  
  );
};

export default App;