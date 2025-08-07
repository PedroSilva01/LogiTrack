import type { Driver } from '@/contexts/DataContext.types';
import { X } from 'lucide-react';
import { Button } from '../ui/button';
import type { ReactNode } from 'react';

interface DriverDetailSheetProps {
  driver: Driver | null;
  onClose: () => void;
}

const DriverDetailSheet = ({ driver, onClose }: DriverDetailSheetProps) => {
  if (!driver) return null;

  // Helper function to safely format dates
  const formatDate = (dateInput: unknown): string => {
    if (!dateInput) return 'N/A';

    try {
      const date = dateInput instanceof Date ? dateInput : new Date(String(dateInput));
      return isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString();
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'N/A';
    }
  };

  // Helper to safely render content with fallback
  const renderField = (content: unknown, fallback: ReactNode = 'N/A'): ReactNode => {
    if (content === null || content === undefined) return fallback;
    if (typeof content === 'string' && content.trim() === '') return fallback;
    return content as ReactNode;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md">
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
          <h2 className="text-xl font-semibold">Driver Details</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </Button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <h3 className="text-lg font-medium">
              {renderField(driver.name, 'Unnamed Driver')}
            </h3>
            {driver.email && <p className="text-gray-600 dark:text-gray-400">{driver.email}</p>}
          </div>

          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Phone</p>
            <p className="text-gray-900 dark:text-white">
              {renderField(driver.phone, 'Not provided')}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">License Number</p>
            <p className="text-gray-900 dark:text-white">
              {renderField(driver.licenseNumber, 'Not provided')}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">License Expiry</p>
            <p className="text-gray-900 dark:text-white">
              {formatDate(driver.licenseExpiry)}
            </p>
          </div>
        </div>

        <div className="p-4 border-t dark:border-gray-700 flex justify-end space-x-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="default"
            onClick={() => {
              // Handle edit action
              console.log('Edit driver', driver.id);
            }}
          >
            Edit Driver
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DriverDetailSheet;
