import * as React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';
import { cn } from '../../lib/utils';
export function MainLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar isOpen={isSidebarOpen} onOpenChange={setIsSidebarOpen} />
      
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        
        <main
          className={cn(
            'flex-1 overflow-y-auto p-4 md:p-6',
            'transition-[margin] duration-200 ease-in-out',
            isSidebarOpen ? 'md:ml-64' : 'md:ml-20'
          )}
        >
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
        
        <Footer />
      </div>
    </div>
  );
}
