import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';

interface PageWrapperProps {
  title: string;
  description: string;
  children: ReactNode;
  actions?: ReactNode;
  gridLayout?: boolean;
}

const PageWrapper: React.FC<PageWrapperProps> = ({ 
  title, 
  description, 
  children, 
  actions,
  gridLayout = false 
}) => {
  return (
    <>
      <Helmet>
        <title>{`${title} | LogiTrack`}</title>
        <meta name="description" content={description} />
      </Helmet>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
      >
        {gridLayout ? (
          <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8">
              {children}
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{title}</h1>
                {description && 
                  <p className="text-muted-foreground mt-1">{description}</p>}
              </div>
              {actions && <div className="flex items-center gap-2">{actions}</div>}
            </div>
            {children}
          </div>
        )}
      </motion.div>
    </>
  );
};

export default PageWrapper;
