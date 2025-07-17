import { React, useEffect  } from 'react';
const TailwindTest = () => {
  useEffect(() => {
    console.log('TailwindTest component mounted');
    
    // Check if Tailwind is working
    const checkTailwind = () => {
      // Check if Tailwind's base styles are applied
      const isBaseApplied = window.getComputedStyle(document.documentElement).fontFamily.includes('Inter');
      
      // Check if utility classes work
      const testElement = document.createElement('div');
      testElement.className = 'hidden';
      document.body.appendChild(testElement);
      const isUtilityWorking = window.getComputedStyle(testElement).display === 'none';
      document.body.removeChild(testElement);
      
      // Check if @apply works
      const testApply = document.createElement('div');
      testApply.className = 'test-apply';
      testApply.textContent = 'Tailwind @apply test';
      testApply.style.position = 'absolute';
      testApply.style.top = '0';
      testApply.style.left = '0';
      testApply.style.zIndex = '9999';
      document.body.appendChild(testApply);
      
      const isApplyWorking = window.getComputedStyle(testApply).fontWeight === '700';
      
      console.log('Tailwind Test Results:');
      console.log('- Base styles applied:', isBaseApplied);
      console.log('- Utility classes working:', isUtilityWorking);
      console.log('- @apply directive working:', isApplyWorking);
      
      // Remove the test element after a delay
      setTimeout(() => {
        document.body.removeChild(testApply);
      }, 3000);
    };
    
    checkTailwind();
  }, []);
  
  return (
    <div className="fixed bottom-4 right-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg z-50">
      <h2 className="text-lg font-bold mb-2">Tailwind CSS Test</h2>
      <div className="space-y-2">
        <div className="p-2 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100 rounded">
          This is a test of Tailwind CSS utility classes.
        </div>
        <div className="p-2 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100 rounded">
          If you see styled elements, Tailwind is working!
        </div>
        <div className="p-2 bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100 rounded">
          Check the console for detailed test results.
        </div>
      </div>
      <style jsx global>{`n        .test-apply {
          @apply font-bold text-red-500;
        }
      `}</style>
    </div>
  );
};

export default TailwindTest;
