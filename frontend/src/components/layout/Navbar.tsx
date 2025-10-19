import { Link, useNavigate } from 'react-router-dom';
import { Navbar as BsNavbar, Nav, NavDropdown, Container } from 'react-bootstrap';
import { useAuthStore } from '@store/authStore';

const Navbar = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <BsNavbar bg="dark" variant="dark" expand="lg" className="shadow">
      <Container fluid>
        <BsNavbar.Brand as={Link} to="/dashboard">
          AssetFlow 3.0
        </BsNavbar.Brand>
        <BsNavbar.Toggle aria-controls="navbar-nav" />
        <BsNavbar.Collapse id="navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/dashboard">
              Dashboard
            </Nav.Link>

            <NavDropdown title="Inventory" id="inventory-dropdown">
              <NavDropdown.Item as={Link} to="/articles">
                Articles
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/families">
                Families
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/stock">
                Stock
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/lots">
                Lots
              </NavDropdown.Item>
            </NavDropdown>

            <NavDropdown title="Operations" id="operations-dropdown">
              <NavDropdown.Item as={Link} to="/delivery-notes">
                Delivery Notes
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/invoices">
                Invoices
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/deposits">
                Deposits
              </NavDropdown.Item>
            </NavDropdown>

            <NavDropdown title="Management" id="management-dropdown">
              <NavDropdown.Item as={Link} to="/clients">
                Clients
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/warehouses">
                Warehouses
              </NavDropdown.Item>
              <NavDropdown.Item as={Link} to="/locations">
                Locations
              </NavDropdown.Item>
            </NavDropdown>

            {user?.role === 'admin' && (
              <NavDropdown title="Admin" id="admin-dropdown">
                <NavDropdown.Item as={Link} to="/users">
                  Users
                </NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/settings">
                  Settings
                </NavDropdown.Item>
              </NavDropdown>
            )}
          </Nav>

          <Nav>
            <NavDropdown
              title={`${user?.name || 'User'} (${user?.role || 'user'})`}
              id="user-dropdown"
              align="end"
            >
              <NavDropdown.Item as={Link} to="/profile">
                Profile
              </NavDropdown.Item>
              <NavDropdown.Divider />
              <NavDropdown.Item onClick={handleLogout}>
                Logout
              </NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </BsNavbar.Collapse>
      </Container>
    </BsNavbar>
  );
};

export default Navbar;
