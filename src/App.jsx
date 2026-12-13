import React from 'react';
import MemberApp from './pages/MemberApp.jsx';
import AdminPage from './pages/AdminPage.jsx';
import { isSuperAdminPath } from './lib/access.js';

export default function App() {
  return isSuperAdminPath() ? <AdminPage /> : <MemberApp />;
}
