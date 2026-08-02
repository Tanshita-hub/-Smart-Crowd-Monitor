import React from 'react';

const Layout = ({ children }) => {
  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>Smart Crowd Monitor</h1>
          <p>Realtime city intelligence and crowd management</p>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
};

export default Layout;