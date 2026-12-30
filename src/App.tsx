import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { Navbar } from './components/layout/Navbar';
import { SearchModal } from './components/layout/SearchModal';
import { Footer } from './components/layout/Footer';
import { AxiomConsoleModal } from './components/axiom/AxiomConsoleModal';
import { HomePage } from './components/home/HomePage';
import { EngineeringPage } from './components/pages/EngineeringPage';
import { ProjectsPage } from './components/pages/ProjectsPage';
import { SimulationsPage } from './components/pages/SimulationsPage';
import { SciencePage } from './components/pages/SciencePage';
import { TechnologyPage } from './components/pages/TechnologyPage';
import { ResearchPage } from './components/pages/ResearchPage';
import { DiscoverPage } from './components/pages/DiscoverPage';

const AppRouter: React.FC = () => {
  const { route } = useNavigation();

  const renderPage = () => {
    switch (route.base) {
      case '/engineering':
        return <EngineeringPage />;
      case '/projects':
        return <ProjectsPage />;
      case '/simulations':
        return <SimulationsPage />;
      case '/science':
        return <SciencePage />;
      case '/technology':
        return <TechnologyPage />;
      case '/research':
        return <ResearchPage />;
      case '/discover':
        return <DiscoverPage />;
      case '/':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-svh flex flex-col bg-[#080B0C] text-[#E8EEEC]">
      <Navbar />
      <SearchModal />
      <AxiomConsoleModal />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={route.full}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
};

export function App() {
  return (
    <NavigationProvider>
      <AppRouter />
    </NavigationProvider>
  );
}

export default App;
