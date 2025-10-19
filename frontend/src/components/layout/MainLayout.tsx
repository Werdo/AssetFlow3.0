import { Outlet } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import Navbar from './Navbar';

const MainLayout = () => {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Navbar />
      <Container fluid className="flex-grow-1 py-4">
        <Outlet />
      </Container>
      <footer className="bg-light text-center py-3 mt-auto border-top">
        <p className="text-muted mb-0">
          &copy; {new Date().getFullYear()} AssetFlow 3.0 - Asset Management System for Postal Offices
        </p>
      </footer>
    </div>
  );
};

export default MainLayout;
