import React from 'react';

interface GoalsTrackerProps {
  // Add required props here
  [key: string]: any;
}

const GoalsTracker: React.FC<GoalsTrackerProps> = (props) => {
  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h3 className="text-lg font-semibold mb-2">Goals Tracker</h3>
      <p className="text-gray-600">Track your goals and progress here.</p>
    </div>
  );
};

export default GoalsTracker;
