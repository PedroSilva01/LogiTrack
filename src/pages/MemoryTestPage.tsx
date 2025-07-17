import React, { React, { useEffect } } from 'react';
;

export default function MemoryTestPage() {
  useEffect(() => {
    console.log('MemoryTestPage mounted');
    return () => console.log('MemoryTestPage unmounted');
  }, []);

  return (
    <div>
      <h1>Memory Test Page</h1>
      <p>This is a minimal page for memory leak testing</p>
    </div>
  );
}
